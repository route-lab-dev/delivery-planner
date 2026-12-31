import { Worker } from "bullmq";
import pg from "pg";
import { normalizeError } from "./documentError.ts";
import { generateDocumentHtml, type DocumentData } from "./generateDocumentHtml.ts";
import { uploadDocument } from "./s3.ts";

const pool = new pg.Pool();

interface GenerateDocPayload {
    documentId: string;
}

// проверка на запущенные дубликаты + можно ли начинать с учетом текущих статусов и количества попыток у документа
async function startAttempt(documentId: string, attempt: number): Promise<boolean> {
    try {
        const update = await pool.query(
            `UPDATE documents
             SET status = 'processing', started_at = NOW(), attempts = $2
             WHERE id = $1 AND (
                 status IN ('new', 'queued')
                 OR (status = 'processing' AND attempts < $2)
             )`,
            [documentId, attempt],
        );
        if (update.rowCount === 1) return true;
        const found = await pool.query("SELECT 1 FROM documents WHERE id = $1", [documentId]);
        if (found.rowCount) return false;
    } catch (error) {
        // До перехода в processing запись может принадлежать другой попытке.
        const failure = normalizeError(error);
        throw new Error(`${failure.code}: ${failure.message}`, { cause: error });
    }
    throw new Error("Документ не найден");
}

const worker = new Worker<GenerateDocPayload, "ready" | "skipped">(
    "documents",
    async (job) => {
        // передали ли нам id?
        const { documentId } = job.data;
        if (typeof documentId !== "string" || documentId.trim() === "") {
            throw new Error("Не указан ID документа");
        }

        const attempt = job.attemptsMade + 1; // текущая попытка
        const isLastAttempt = attempt >= (job.opts.attempts ?? 1); // макс количество попыток producer
        if (!(await startAttempt(documentId, attempt))) return "skipped";

        try {
            const result = await pool.query<DocumentData>(
                `SELECT d.id, m.address, m.slot_from, m.slot_to,
                        c.last_name, c.first_name, c.middle_name, c.phone
                 FROM documents AS d
                 JOIN meetings AS m ON m.id = d.delivery_uuid
                 LEFT JOIN clients AS c ON c.id = m.client_uuid
                 WHERE d.id = $1`,
                [documentId],
            );
            const document = result.rows[0];
            if (!document) throw new Error("Документ не найден");

            const documentHtml = generateDocumentHtml(document);
            const fileKey = document.id;
            await uploadDocument(fileKey, documentHtml);

            const finishUpdate = await pool.query(
                `UPDATE documents
                 SET status = 'ready', file_key = $3, last_error = NULL
                 WHERE id = $1 AND status = 'processing' AND attempts = $2`,
                [documentId, attempt, fileKey],
            );
            return finishUpdate.rowCount === 1 ? "ready" : "skipped";
        } catch (error) {
            const failure = normalizeError(error);
            try {
                await pool.query(
                    `UPDATE documents
                     SET last_error = $3,
                         status = CASE WHEN $4 THEN 'error' ELSE status END
                     WHERE id = $1 AND status = 'processing' AND attempts = $2`,
                    [documentId, attempt, JSON.stringify(failure), isLastAttempt],
                );
            } catch (saveError) {
                // Сбой записи в PostgreSQL не должен скрыть исходную ошибку от BullMQ.
                console.error("Не удалось сохранить last_error", {
                    documentId,
                    attempt,
                    failure,
                    saveError: normalizeError(saveError),
                });
            }
            throw new Error(`${failure.code}: ${failure.message}`, { cause: error });
        }
    },
    {
        connection: {
            host: "127.0.0.1",
            port: 6379,
        },
    },
);

worker.on("completed", (job, result) => {
    console.log(`Документ ${job.data.documentId} ${result === "ready" ? "готов" : "пропущен"}`);
});

worker.on("failed", (job, error) => {
    console.error("Ошибка генерации", {
        jobId: job?.id,
        attempt: job?.attemptsMade,
        message: error.message,
    });
});

worker.on("ready", () => {
    console.log("Worker подключился и готов принимать задания");
});

worker.on("error", (error) => {
    console.error("Ошибка Worker:", error.message);
});

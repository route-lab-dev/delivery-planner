// node server/worker.ts
// node server/producer.ts

import { Worker } from "bullmq";

interface GenerateDocPayload {
    documentId: string;
}

const worker = new Worker<GenerateDocPayload>(
    "documents",
    async (job) => {
        const doc = job.data.documentId;

        console.log(`Начинаю генерацию ${doc}`);

        await new Promise<void>((res, rej) => {
            setTimeout(() => {
                if (doc === "doc2" && job.attemptsMade === 0) {
                    rej(new Error(`Не удалось сгенерировать ${doc}`));
                    return;
                }
                res();
            }, 2000);
        });
    },
    {
        connection: {
            host: "127.0.0.1",
            port: 6379,
        },
    },
);

worker.on("completed", (job) => {
    console.log(`Документ ${job.data.documentId} готов`);
});

worker.on("failed", (job, error) => {
    console.log(`Ошибка генерации ${job?.data.documentId}`);
    console.log(error.message);
});

worker.on("ready", () => {
    console.log("Worker подключился и готов принимать задания");
});

worker.on("error", (error) => {
    console.error("Ошибка Worker:", error.message);
});

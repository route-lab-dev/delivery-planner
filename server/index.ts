import express from "express";
import pg, { DatabaseError } from "pg";

type MissCallPhase = "before" | "during" | "after";

type MeetingSlot = {
    start: string;
    end: string;
};

const app = express();
const pool = new pg.Pool();

app.use(express.json());

const meetingTimeFormat = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Moscow",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
});

function getMissCallPhase(now: Date, slotFrom: string, slotTo: string): MissCallPhase {
    const time = meetingTimeFormat.format(now);

    if (time < slotFrom) return "before";
    if (time < slotTo) return "during";
    return "after";
}

app.get("/health", (_request, response) => {
    response.json({ status: "ok" });
});

app.get("/api/meetings", async (_request, response) => {
    try {
        const { rows } = await pool.query(
            `SELECT
                m.id::text AS uuid,
                m.address,
                m.metro,
                c.phone,
                c.last_name AS "lastName",
                c.first_name AS "firstName",
                c.middle_name AS "middleName",
                TO_CHAR(slot_from, 'HH24:MI') AS "slotFrom",
                TO_CHAR(slot_to, 'HH24:MI') AS "slotTo",
                m.urgency,
                m.status,
                d.id AS "documentId"
            FROM meetings AS m
            LEFT JOIN documents AS d ON m.id = d.delivery_uuid
            LEFT JOIN clients AS c ON m.client_uuid = c.id
            ORDER BY slot_from, slot_to, m.id`,
        );

        // некоторые поля могут быть null, на fronte не все поля обязательные
        const meetings = rows.map((row) =>
            Object.fromEntries(Object.entries(row).filter(([, value]) => value !== null)),
        );

        return response.status(200).json(meetings);
    } catch (error) {
        if (error instanceof Error && "code" in error && error.code === "ECONNREFUSED") {
            return response.status(503).json({
                message: "Сервис временно недоступен: нет связи с базой данных",
            });
        }
        console.error(error);
        response.status(500).json({ message: "Не удалось прочитать данные" });
    }
});

// Пустой объект 400
// Запрос без тела 400
// Некорректный UUID 400
// Несуществующая встреча 404
// Первая отметка 201
// Повторная отметка 409

app.post("/api/miss-calls", async (req, res) => {
    const deliveryUuid = req.body?.deliveryUuid;

    if (typeof deliveryUuid !== "string" || deliveryUuid.trim() === "") {
        return res.status(400).json({ message: "Укажите UUID встречи" });
    }

    try {
        const slot = await pool.query<MeetingSlot>(
            `SELECT TO_CHAR(slot_from, 'HH24:MI') AS "start",
            TO_CHAR(slot_to, 'HH24:MI') AS "end" FROM meetings WHERE "id" = $1`,
            [deliveryUuid],
        );

        if (slot.rows[0] === undefined) {
            return res.status(404).json({ message: "Встреча не найдена" });
        }

        const { start, end } = slot.rows[0];

        const now = new Date();
        const phase = getMissCallPhase(now, start, end);

        await pool.query(
            "INSERT INTO miss_calls (delivery_uuid, called_at, phase) VALUES ($1, $2, $3)",
            [deliveryUuid, now, phase],
        );

        res.status(201).end();
    } catch (error) {
        if (error instanceof DatabaseError) {
            if (error.code === "22P02") {
                return res.status(400).json({ message: "Формат uuid не корректен" });
            }

            if (error.constraint === "fk_miss_calls_meeting" && error.code === "23503") {
                return res.status(404).json({ message: "Встреча не найдена" });
            }

            if (error.constraint === "unique_uuid_phase" && error.code === "23505") {
                return res
                    .status(409)
                    .json({ message: "В этой фазе уже есть отметка о недозвоне" });
            }
        }
        console.error(error);
        res.status(500).json({ message: "Проблемы с сервером" });
    }
});

app.get("/api/miss-calls", async (_request, response) => {
    try {
        const { rows } = await pool.query(
            `SELECT
                id::text AS id,
                delivery_uuid AS "deliveryUuid",
                called_at AS "calledAt"
            FROM miss_calls
            ORDER BY called_at, delivery_uuid DESC, miss_calls.id`,
        );

        return response.status(200).json(rows);
    } catch (error) {
        if (error instanceof Error && "code" in error && error.code === "ECONNREFUSED") {
            return response.status(503).json({
                message: "Сервис временно недоступен: нет связи с базой данных",
            });
        }
        console.error(error);
        response.status(500).json({ message: "Не удалось прочитать отметки" });
    }
});

app.get("/api/miss-calls/:deliveryUuid", async (request, response) => {
    const { deliveryUuid } = request.params;

    try {
        const { rows } = await pool.query(
            `SELECT id::text AS id,
                    delivery_uuid AS "deliveryUuid",
                    called_at AS "calledAt"
             FROM miss_calls
             WHERE delivery_uuid = $1
             ORDER BY called_at, miss_calls.id`,
            [deliveryUuid],
        );

        response.json(rows);
    } catch (error) {
        console.error(error);
        response.status(500).json({ message: "Не удалось прочитать отметки" });
    }
});

app.listen(3001, "127.0.0.1").on("listening", () => {
    console.log("Express запущен на http://127.0.0.1:3001");
});

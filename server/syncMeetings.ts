import pg from "pg";
import { meetings } from "../src/entities/delivery/model/meetings.ts";

const client = new pg.Client();
await client.connect();

try {
    await client.query("BEGIN");
    let changed = 0;

    for (const { uuid, slotFrom, slotTo, address, metro, urgency, status } of meetings) {
        const { rowCount } = await client.query(
            `INSERT INTO meetings (id, slot_from, slot_to, address, metro, urgency, status)
             VALUES ($1, $2, $3, $4, $5, $6, $7)
             ON CONFLICT (id) DO UPDATE
             SET slot_from = EXCLUDED.slot_from,
                 slot_to = EXCLUDED.slot_to,
                 address = EXCLUDED.address,
                 metro = EXCLUDED.metro,
                 urgency = EXCLUDED.urgency,
                 status = EXCLUDED.status
             WHERE (meetings.slot_from, meetings.slot_to, meetings.address, meetings.metro, meetings.urgency, meetings.status)
                IS DISTINCT FROM (EXCLUDED.slot_from, EXCLUDED.slot_to, EXCLUDED.address, EXCLUDED.metro, EXCLUDED.urgency, EXCLUDED.status)`,
            [uuid, slotFrom, slotTo, address, metro, urgency, status],
        );
        changed += rowCount ?? 0;
    }

    await client.query("COMMIT");
    console.log(`Проверено встреч: ${meetings.length}. Добавлено или обновлено: ${changed}.`);
} catch (error) {
    await client.query("ROLLBACK");
    throw error;
} finally {
    await client.end();
}

import pg from "pg";
import { meetings } from "../src/entities/delivery/model/meetings.ts";

const client = new pg.Client();
await client.connect();

try {
    await client.query("BEGIN");
    let changed = 0;

    for (const { uuid, slotFrom, slotTo } of meetings) {
        const { rowCount } = await client.query(
            `INSERT INTO meetings (id, slot_from, slot_to)
             VALUES ($1, $2, $3)
             ON CONFLICT (id) DO UPDATE
             SET slot_from = EXCLUDED.slot_from, slot_to = EXCLUDED.slot_to
             WHERE (meetings.slot_from, meetings.slot_to)
                IS DISTINCT FROM (EXCLUDED.slot_from, EXCLUDED.slot_to)`,
            [uuid, slotFrom, slotTo],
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

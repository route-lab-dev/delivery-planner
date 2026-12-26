-- Запускать целиком после миграции 002 (или schema.sql) и sync:meetings.
-- Каждой из восьми встреч из meetings.ts назначен отдельный тестовый клиент.
BEGIN;

CREATE TEMP TABLE fixture_meeting_clients (
    meeting_id UUID PRIMARY KEY,
    client_id UUID NOT NULL,
    last_name TEXT,
    first_name TEXT,
    middle_name TEXT,
    phone TEXT NOT NULL
) ON COMMIT DROP;

INSERT INTO pg_temp.fixture_meeting_clients (meeting_id, client_id, last_name, first_name, middle_name, phone)
VALUES
    ('db0ee2ef-37a2-4cf1-8371-bf9f45ee0e61', '26aed002-f672-4453-b5f9-5f8f55c490d8', 'Иванов (u)', 'Иван', 'Иванович', '+79991234567'),
    ('2a25422c-cd1d-4989-9696-9c0c576dfb34', 'b020e0f8-f0b8-46be-98d8-da871b32ad50', 'Смирнова', NULL, 'Сергеевна', '+79991231234'),
    ('c5b0ba53-dd32-4eb7-8a5d-e259d68e9b58', '5d87ca0c-fa2c-4eeb-89e8-be91d64434b6', NULL, NULL, NULL, '+79991231235'),
    ('9338e838-fa55-4d55-962e-a9e5d1f3e73d', '076f79ae-9451-41e9-9b41-4dcc06f3eda8', 'Попова', 'Елена', 'Викторовна', '+79991231236'),
    ('6f9233b6-9863-418e-b1c6-8912efa0af61', '97dacb5e-86b3-4eb6-9f30-a69bbb23197a', 'Соколов (з)', 'Артём', 'Андреевич', '+79991231237'),
    ('692b4cc7-14ab-4f1b-a0e7-23b631998524', '3f07065a-650b-42ca-9e23-bbaf2c74f34c', 'Морозова (u)', 'Ольга', 'Павловна', '+79991231238'),
    ('dae73f06-f5e7-4112-ade6-55bc5ca5844d', 'd3aa3d1d-8baa-49f4-8303-9354d3a954f7', 'Волков', 'Никита', 'Игоревич', '+79991231239'),
    ('a6081ead-6fdb-4546-86df-96dce91b4580', 'f43cbda4-dea0-4aeb-a3d2-ab0a2e20314e', 'Лебедева', 'Мария', 'Александровна', '+79991231240');

-- Добавляем клиентов только для существующих встреч без связи.
INSERT INTO clients (id, last_name, first_name, middle_name, phone)
SELECT d.client_id, d.last_name, d.first_name, d.middle_name, d.phone
FROM pg_temp.fixture_meeting_clients AS d
JOIN meetings AS m ON m.id = d.meeting_id
WHERE m.client_uuid IS NULL
ON CONFLICT (id) DO NOTHING;

UPDATE meetings AS m
SET client_uuid = v.client_id
FROM pg_temp.fixture_meeting_clients AS v
WHERE m.id = v.meeting_id
  AND m.client_uuid IS NULL
RETURNING m.id, m.client_uuid;

COMMIT;

BEGIN;

ALTER TABLE meetings
ADD COLUMN urgency BOOLEAN DEFAULT FALSE NOT NULL,
ADD COLUMN status TEXT CHECK (status IN ('active', 'completed')) DEFAULT 'active' NOT NULL,
ADD COLUMN address TEXT,
ADD COLUMN metro TEXT;

-- Снимок восьми встреч из meetings.ts и две локальные учебные встречи.
UPDATE meetings AS m
SET address = v.address,
    metro = v.metro,
    urgency = v.urgency,
    status = v.status
FROM (VALUES
    ('db0ee2ef-37a2-4cf1-8371-bf9f45ee0e61'::uuid, 'г. Москва, ул. Осенняя, д. 12, кв. 45', 'Крылатское', true, 'active'),
    ('2a25422c-cd1d-4989-9696-9c0c576dfb34'::uuid, 'г. Москва, Рублёвское ш., д. 28, кв. 7', 'Молодёжная', false, 'active'),
    ('c5b0ba53-dd32-4eb7-8a5d-e259d68e9b58'::uuid, 'г. Москва, ул. Ярцевская, д. 19, кв. 112', 'Молодёжная', false, 'completed'),
    ('9338e838-fa55-4d55-962e-a9e5d1f3e73d'::uuid, 'г. Москва, Кутузовский пр-т, д. 30, кв. 18', 'Кутузовская', false, 'active'),
    ('6f9233b6-9863-418e-b1c6-8912efa0af61'::uuid, 'г. Москва, ул. Маршала Тимошенко, д. 4, кв. 61', 'Кунцевская', false, 'completed'),
    ('692b4cc7-14ab-4f1b-a0e7-23b631998524'::uuid, 'г. Москва, ул. Минская, д. 1Г, кв. 203', 'Минская', true, 'active'),
    ('dae73f06-f5e7-4112-ade6-55bc5ca5844d'::uuid, 'г. Москва, Мичуринский пр-т, д. 9, кв. 34', 'Раменки', false, 'active'),
    ('a6081ead-6fdb-4546-86df-96dce91b4580'::uuid, 'г. Москва, ул. Василисы Кожиной, д. 14, кв. 9', 'Багратионовская', false, 'active'),
    ('db0ee2ef-37a2-4cf1-8371-bf9f45ee0e17'::uuid, 'Учебный адрес 1', 'Тестовая', false, 'active'),
    ('a8242767-6a08-4c62-ad36-35e7c9dcb3e6'::uuid, 'Учебный адрес 2', 'Тестовая', false, 'active')
) AS v(id, address, metro, urgency, status)
WHERE m.id = v.id;

-- Если есть другие UUID без адреса, транзакция откатится.
ALTER TABLE meetings
ALTER COLUMN address SET NOT NULL,
ALTER COLUMN metro SET NOT NULL;

CREATE TABLE documents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    delivery_uuid UUID NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT fk_documents_delivery FOREIGN KEY (delivery_uuid) REFERENCES meetings(id),
    CONSTRAINT unique_uuid_delivery UNIQUE (delivery_uuid)
);

COMMIT;

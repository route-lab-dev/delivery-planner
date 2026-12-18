CREATE TABLE meetings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slot_from TIME NOT NULL,
    slot_to TIME NOT NULL
);

CREATE TABLE miss_calls (
    id SERIAL PRIMARY KEY,
    delivery_uuid UUID NOT NULL,
    called_at TIMESTAMPTZ NOT NULL,
    phase TEXT NOT NULL,
    CONSTRAINT fk_miss_calls_meeting FOREIGN KEY (delivery_uuid) REFERENCES meetings(id),
    CONSTRAINT unique_uuid_phase UNIQUE (delivery_uuid, phase),
    CONSTRAINT valid_miss_call_phase CHECK (phase IN ('before', 'during', 'after'))
);

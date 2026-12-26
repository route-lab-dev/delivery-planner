CREATE TABLE clients (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  last_name TEXT,
  first_name TEXT,
  middle_name TEXT,
  phone TEXT NOT NULL CHECK (phone ~ '^\+7[0-9]{10}$')
);

CREATE TABLE meetings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    client_uuid UUID,
    slot_from TIME NOT NULL,
    slot_to TIME NOT NULL,
    urgency BOOLEAN DEFAULT FALSE NOT NULL,
    status TEXT CHECK (status IN ('active', 'completed')) DEFAULT 'active' NOT NULL,
    address TEXT NOT NULL,
    metro TEXT NOT NULL,
    CONSTRAINT fk_meetings_client FOREIGN KEY (client_uuid) REFERENCES clients(id)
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

CREATE TYPE document_status AS ENUM (
    'error',
    'new',
    'processing',
    'queued',
    'ready',
    'deleted'
);

CREATE TABLE documents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    delivery_uuid UUID NOT NULL,
    file_key TEXT,
    status document_status NOT NULL DEFAULT 'new',
    started_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    attempts SMALLINT NOT NULL DEFAULT 0,
    last_error TEXT, -- может JSONB?
    CONSTRAINT chk_documents_attempts CHECK (attempts >= 0 AND attempts <= 3),
    CONSTRAINT fk_documents_delivery FOREIGN KEY (delivery_uuid) REFERENCES meetings(id),
    CONSTRAINT unique_uuid_delivery UNIQUE (delivery_uuid)
);

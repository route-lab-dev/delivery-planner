BEGIN;

CREATE TYPE document_status AS ENUM (
    'error',
    'new',
    'processing',
    'queued',
    'ready',
    'deleted'
);

-- В схеме 003 явный NULL обходил DEFAULT. Для таких строк берём время миграции.
UPDATE documents SET created_at = NOW() WHERE created_at IS NULL;

ALTER TABLE documents
    ALTER COLUMN created_at SET NOT NULL,
    ADD COLUMN file_key TEXT,
    ADD COLUMN status document_status NOT NULL DEFAULT 'new',
    ADD COLUMN started_at TIMESTAMPTZ,
    ADD COLUMN attempts SMALLINT NOT NULL DEFAULT 0,
    ADD COLUMN last_error TEXT,
    ADD CONSTRAINT chk_documents_attempts CHECK (attempts >= 0 AND attempts <= 3);

COMMIT;

BEGIN;

CREATE TABLE clients (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  last_name TEXT,
  first_name TEXT,
  middle_name TEXT,
  phone TEXT NOT NULL CHECK (phone ~ '^\+7[0-9]{10}$')
);

ALTER TABLE meetings
ADD COLUMN client_uuid UUID;

ALTER TABLE meetings
ADD CONSTRAINT fk_meetings_client FOREIGN KEY (client_uuid) REFERENCES clients(id);

COMMIT;
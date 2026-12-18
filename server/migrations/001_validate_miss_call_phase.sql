-- Для существующей таблицы после проверки и исправления старых фаз.
-- Откат: ALTER TABLE miss_calls DROP CONSTRAINT valid_miss_call_phase;
ALTER TABLE miss_calls
    ADD CONSTRAINT valid_miss_call_phase
    CHECK (phase IN ('before', 'during', 'after'));
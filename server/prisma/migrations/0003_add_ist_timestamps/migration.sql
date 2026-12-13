-- Add human-readable IST timestamp columns for Supabase Table Editor clarity.
-- Note: 0001_init stores TIMESTAMP(3) in UTC (Supabase default session timezone = UTC).
-- A BEFORE INSERT trigger derives "createdAtIst" from NEW."createdAt" so explicit historical imports also align.

CREATE OR REPLACE FUNCTION "set_created_at_ist"()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW."createdAtIst" IS NULL THEN
    NEW."createdAtIst" := to_char(((COALESCE(NEW."createdAt", now() AT TIME ZONE 'UTC') AT TIME ZONE 'UTC') AT TIME ZONE 'Asia/Kolkata'), 'DD-Mon-YYYY HH12:MI:SS AM "IST"');
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

ALTER TABLE "appointments"
  ALTER COLUMN "createdAt" SET DEFAULT (now() AT TIME ZONE 'UTC'),
  ADD COLUMN "createdAtIst" TEXT;

UPDATE "appointments"
SET "createdAtIst" = to_char((("createdAt" AT TIME ZONE 'UTC') AT TIME ZONE 'Asia/Kolkata'), 'DD-Mon-YYYY HH12:MI:SS AM "IST"');

CREATE TRIGGER "appointments_set_created_at_ist"
BEFORE INSERT ON "appointments"
FOR EACH ROW
EXECUTE FUNCTION "set_created_at_ist"();

ALTER TABLE "audit_logs"
  ALTER COLUMN "createdAt" SET DEFAULT (now() AT TIME ZONE 'UTC'),
  ADD COLUMN "createdAtIst" TEXT;

UPDATE "audit_logs"
SET "createdAtIst" = to_char((("createdAt" AT TIME ZONE 'UTC') AT TIME ZONE 'Asia/Kolkata'), 'DD-Mon-YYYY HH12:MI:SS AM "IST"');

CREATE TRIGGER "audit_logs_set_created_at_ist"
BEFORE INSERT ON "audit_logs"
FOR EACH ROW
EXECUTE FUNCTION "set_created_at_ist"();

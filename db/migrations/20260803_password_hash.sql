-- db/migrations/20260803_password_hash.sql
--
-- Idempotent migration for volumes created BEFORE the `password_hash` column
-- existed. Fresh installs get the right shape straight from 01_schema.sql;
-- existing databases need this applied once (e.g. via
-- `docker compose exec -T postgres psql -U root -d saas_db -f - < this-file`).
--
-- Old rows stored credentials as "hash:<bcrypt>" inside firebase_uid; move
-- them to the dedicated column, then make firebase_uid optional (it is only
-- meaningful for real Firebase identities, which v1 does not use).

ALTER TABLE users ADD COLUMN IF NOT EXISTS password_hash TEXT;

-- Backfill legacy rows (strip the "hash:" prefix, keep the bcrypt hash).
UPDATE users
   SET password_hash = substring(firebase_uid from 6)
 WHERE firebase_uid LIKE 'hash:%'
   AND (password_hash IS NULL OR password_hash = '');

-- firebase_uid is no longer required for local password accounts.
ALTER TABLE users ALTER COLUMN firebase_uid DROP NOT NULL;

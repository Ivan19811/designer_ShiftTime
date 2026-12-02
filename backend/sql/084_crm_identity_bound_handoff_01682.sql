BEGIN;
ALTER TABLE platform_sso_codes_01581 ADD COLUMN IF NOT EXISTS store_id text;
CREATE TABLE IF NOT EXISTS platform_crm_activated_01682 (
 user_id text NOT NULL REFERENCES platform_users(id) ON DELETE CASCADE,
 store_id text NOT NULL REFERENCES platform_stores(id) ON DELETE CASCADE,
 activated_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY(user_id,store_id)
);
COMMIT;

BEGIN;
CREATE TABLE IF NOT EXISTS platform_crm_delivery_settings_01693b (
 store_id text PRIMARY KEY REFERENCES platform_stores(id) ON DELETE CASCADE,
 revision integer NOT NULL CHECK (revision > 0),
 settings jsonb NOT NULL CHECK (jsonb_typeof(settings)='object'),
 updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS platform_crm_np_schedule_01693b (
 store_id text NOT NULL REFERENCES platform_stores(id) ON DELETE CASCADE,
 sheet_id text NOT NULL,
 last_attempt timestamptz,
 last_success timestamptz,
 result jsonb NOT NULL DEFAULT '{}'::jsonb,
 cursor_group text NOT NULL DEFAULT '',
 PRIMARY KEY(store_id,sheet_id)
);
COMMIT;

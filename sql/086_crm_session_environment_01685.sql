BEGIN;
CREATE TABLE IF NOT EXISTS platform_crm_session_environment_01685 (
 session_id text PRIMARY KEY REFERENCES api_sessions(id) ON DELETE CASCADE,
 store_id text NOT NULL REFERENCES platform_stores(id) ON DELETE CASCADE,
 target text NOT NULL CHECK(target IN ('test','production')),
 created_at timestamptz NOT NULL DEFAULT now()
);
COMMIT;

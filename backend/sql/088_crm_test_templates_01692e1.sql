BEGIN;
CREATE TABLE IF NOT EXISTS platform_crm_test_templates_01692e1 (
 store_id text PRIMARY KEY REFERENCES platform_stores(id) ON DELETE CASCADE,
 revision integer NOT NULL CHECK (revision > 0),
 templates jsonb NOT NULL CHECK (jsonb_typeof(templates) = 'array')
);
COMMIT;

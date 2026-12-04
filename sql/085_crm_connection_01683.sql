BEGIN;
CREATE TABLE IF NOT EXISTS platform_crm_connection_01683 (
 id smallint PRIMARY KEY CHECK(id=1), store_id text NOT NULL REFERENCES platform_stores(id),
 test_url text NOT NULL, production_url text NOT NULL DEFAULT '', updated_at timestamptz NOT NULL DEFAULT now()
);
COMMIT;

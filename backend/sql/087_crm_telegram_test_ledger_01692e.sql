BEGIN;
CREATE TABLE IF NOT EXISTS platform_crm_telegram_test_ledger_01692e (
 store_id text NOT NULL REFERENCES platform_stores(id) ON DELETE CASCADE,
 user_id text NOT NULL,
 request_id uuid NOT NULL,
 order_group text NOT NULL,
 payload_sha256 text NOT NULL,
 state text NOT NULL DEFAULT 'pending' CHECK (state IN ('pending','sent')),
 message_id text,
 created_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY (store_id,user_id,request_id)
);
COMMIT;

-- Preserve the immutable customer order and its original quoted delivery.
-- Only the optional CRM operational shipment adjustments are stored here.
BEGIN;
ALTER TABLE shifttime_production_orders_01566 ADD COLUMN IF NOT EXISTS crm_shipment_overrides jsonb NOT NULL DEFAULT '{}'::jsonb CHECK(jsonb_typeof(crm_shipment_overrides)='object');
COMMIT;

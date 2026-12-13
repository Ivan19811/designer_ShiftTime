BEGIN;
ALTER TABLE shifttime_production_orders_01566
 ADD COLUMN IF NOT EXISTS crm_sheet_group_01695a2 text,
 ADD COLUMN IF NOT EXISTS crm_sheet_error_01695a2 text,
 ADD COLUMN IF NOT EXISTS crm_sheet_retry_at_01695a2 timestamptz;
COMMIT;

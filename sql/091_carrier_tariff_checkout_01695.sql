-- Explicit unknown tariff; historical estimates retain their constraints.
BEGIN;
ALTER TABLE shifttime_production_orders_01566
 DROP CONSTRAINT IF EXISTS shifttime_production_orders_01566_total_weight_grams_check,
 DROP CONSTRAINT IF EXISTS shifttime_production_orders_01566_delivery_cents_check,
 DROP CONSTRAINT IF EXISTS shifttime_production_orders_01566_delivery_price_kind_check,
 DROP CONSTRAINT IF EXISTS shifttime_production_orders_01566_check,
 ALTER COLUMN delivery_cents DROP NOT NULL;
ALTER TABLE shifttime_production_orders_01566 ADD CONSTRAINT production_order_delivery_basis_01695 CHECK (
 (delivery_price_kind='store_offer_based_on_carrier_estimate' AND delivery_cents IS NOT NULL AND delivery_cents>0 AND total_weight_grams>0 AND total_cents=subtotal_cents+delivery_cents)
 OR (delivery_price_kind='carrier_tariff_pending' AND placement_channel='direct_checkout' AND delivery_cents IS NULL AND total_weight_grams>=0 AND total_cents=subtotal_cents)
);
COMMIT;

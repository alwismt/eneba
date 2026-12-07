ALTER TABLE product_offer_keys
  DROP CONSTRAINT chk_key_reservation;

ALTER TABLE product_offer_keys
  ADD CONSTRAINT chk_key_reservation CHECK (
    (status = 'available' AND reserved_at IS NULL
      AND reserved_until IS NULL AND sold_at IS NULL AND order_item_id IS NULL)
    OR
    (status = 'reserved' AND reserved_at IS NOT NULL
      AND reserved_until IS NOT NULL AND sold_at IS NULL)
    OR
    (status = 'sold' AND sold_at IS NOT NULL AND order_item_id IS NOT NULL)
  );

CREATE INDEX idx_product_offer_keys_order_item
  ON product_offer_keys(order_item_id)
  WHERE order_item_id IS NOT NULL;

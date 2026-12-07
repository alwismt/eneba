CREATE TABLE product_offer_keys (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_offer_id UUID NOT NULL
      REFERENCES product_offers(id) ON DELETE RESTRICT,

    encrypted_key   BYTEA NOT NULL,
    key_fingerprint BYTEA NOT NULL UNIQUE,

    status          VARCHAR(20) NOT NULL DEFAULT 'available'
      CHECK (status IN ('available', 'reserved', 'sold')),

    reserved_at     TIMESTAMPTZ,
    reserved_until  TIMESTAMPTZ,
    sold_at         TIMESTAMPTZ,

    order_item_id   UUID REFERENCES order_items(id) ON DELETE RESTRICT,

    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT chk_key_reservation CHECK (
      (status = 'available' AND reserved_at IS NULL
        AND reserved_until IS NULL
        AND sold_at IS NULL
        AND order_item_id IS NULL)
        OR
      (status = 'reserved' AND reserved_at IS NOT NULL
        AND reserved_until IS NOT NULL
        AND sold_at IS NULL
        AND order_item_id IS NULL)
        OR
      (status = 'sold' AND sold_at IS NOT NULL
        AND order_item_id IS NOT NULL)
      )
);

GRANT INSERT, SELECT, UPDATE, DELETE ON product_offer_keys TO eneba_rw;
GRANT ALL PRIVILEGES ON TABLE product_offer_keys TO eneba_owner;

CREATE INDEX idx_product_offer_keys_available
  ON product_offer_keys(product_offer_id, created_at)
  WHERE status = 'available';

CREATE INDEX idx_product_offer_key_available
  ON product_offer_keys (product_offer_id)
  WHERE status = 'available';

CREATE INDEX idx_product_offer_keys_reserved
  ON product_offer_keys(reserved_until)
  WHERE status = 'reserved';

CREATE TRIGGER trg_product_offer_keys_updated_at
  BEFORE UPDATE ON product_offer_keys
  FOR EACH ROW
EXECUTE FUNCTION set_updated_at();

CREATE TABLE orders (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id         UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,

    status          VARCHAR(20) NOT NULL DEFAULT 'pending'
      CHECK (status IN (
                        'pending',
                        'processing',
                        'completed',
                        'cancelled',
                        'partially_refunded',
                        'refunded'
        )),

    payment_status  VARCHAR(20) NOT NULL DEFAULT 'pending'
      CHECK (payment_status IN (
                                'pending',
                                'paid',
                                'failed',
                                'partially_refunded',
                                'refunded'
        )),

    currency        VARCHAR(3) NOT NULL,

    subtotal        NUMERIC(12, 2) NOT NULL CHECK (subtotal >= 0),
    discount        NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (discount >= 0),
    total           NUMERIC(12, 2) NOT NULL CHECK (total >= 0),

    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

GRANT INSERT, SELECT, UPDATE, DELETE ON orders TO eneba_rw;
GRANT SELECT ON orders TO eneba_ro;
GRANT ALL PRIVILEGES ON TABLE orders TO eneba_owner;

CREATE INDEX idx_orders_user_created
  ON orders(user_id, created_at DESC);

CREATE INDEX idx_orders_status
  ON orders(status);

CREATE TRIGGER trg_orders_updated_at
  BEFORE UPDATE ON orders
  FOR EACH ROW
EXECUTE FUNCTION set_updated_at();


CREATE TABLE order_items (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id            UUID NOT NULL REFERENCES orders(id) ON DELETE RESTRICT,

    product_offer_id    UUID NOT NULL REFERENCES product_offers(id) ON DELETE RESTRICT,
    product_id          UUID NOT NULL REFERENCES product(id) ON DELETE RESTRICT,

    product_name        VARCHAR(255) NOT NULL,
    platform_name       VARCHAR(100) NOT NULL,
    region_name         VARCHAR(100) NOT NULL,

    unit_price          NUMERIC(12, 2) NOT NULL CHECK (unit_price >= 0),
    quantity            INTEGER NOT NULL CHECK (quantity > 0),
    total_price         NUMERIC(12, 2) NOT NULL CHECK (total_price >= 0),

    fulfillment_status  VARCHAR(20) NOT NULL DEFAULT 'pending'
     CHECK (fulfillment_status IN (
                                   'pending',
                                   'processing',
                                   'fulfilled',
                                   'failed',
                                   'refunded'
       )),

    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

GRANT INSERT, SELECT, UPDATE, DELETE ON order_items TO eneba_rw;
GRANT SELECT ON order_items TO eneba_ro;
GRANT ALL PRIVILEGES ON TABLE order_items TO eneba_owner;

CREATE INDEX idx_order_items_order
  ON order_items(order_id);

CREATE INDEX idx_order_items_offer
  ON order_items(product_offer_id);

CREATE TRIGGER trg_order_items_updated_at
  BEFORE UPDATE ON order_items
  FOR EACH ROW
EXECUTE FUNCTION set_updated_at();

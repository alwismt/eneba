CREATE TABLE orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,

    status VARCHAR(30) NOT NULL DEFAULT 'pending'
      CHECK (status IN (
                        'pending',
                        'paid',
                        'failed',
                        'cancelled',
                        'expired',
                        'refunded'
        )),

    subtotal NUMERIC(12, 2) NOT NULL CHECK (subtotal >= 0),
    total_amount NUMERIC(12, 2) NOT NULL CHECK (total_amount >= 0),
    currency VARCHAR(3) NOT NULL,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_orders_user_id ON orders(user_id);
CREATE INDEX idx_orders_status ON orders(status);

CREATE TABLE order_items (
     id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
     order_id UUID NOT NULL REFERENCES orders(id) ON DELETE RESTRICT,

     offer_id UUID REFERENCES product_offers(id) ON DELETE RESTRICT,

     product_name VARCHAR(255) NOT NULL,
     vendor_name VARCHAR(255) NOT NULL,
     platform_name VARCHAR(100) NOT NULL,
     region_name VARCHAR(100) NOT NULL,

     quantity INTEGER NOT NULL CHECK (quantity > 0),

     unit_price NUMERIC(12, 2) NOT NULL CHECK (unit_price >= 0),
     currency VARCHAR(3) NOT NULL,
     total_price NUMERIC(12, 2) NOT NULL CHECK (total_price >= 0),

     created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_order_items_order_id ON order_items(order_id);
CREATE INDEX idx_order_items_offer_id ON order_items(offer_id);

GRANT ALL PRIVILEGES ON TABLE orders TO eneba_owner;
GRANT ALL PRIVILEGES ON TABLE order_items TO eneba_owner;

GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE orders TO eneba_rw;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE order_items TO eneba_rw;

GRANT SELECT ON TABLE orders TO eneba_ro;
GRANT SELECT ON TABLE order_items TO eneba_ro;

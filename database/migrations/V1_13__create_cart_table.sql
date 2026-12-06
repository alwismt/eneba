CREATE TABLE carts (
   id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
   user_id UUID UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
   created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
   updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE cart_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    cart_id UUID NOT NULL REFERENCES carts(id) ON DELETE CASCADE,
    offer_id UUID NOT NULL REFERENCES product_offers(id) ON DELETE RESTRICT,
    quantity INTEGER NOT NULL DEFAULT 1 CHECK (quantity > 0),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT uq_cart_items_cart_offer UNIQUE (cart_id, offer_id)
);

CREATE INDEX idx_cart_items_cart_id ON cart_items(cart_id);


GRANT ALL PRIVILEGES ON TABLE carts TO eneba_owner;
GRANT ALL PRIVILEGES ON TABLE cart_items TO eneba_owner;

GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE carts TO eneba_rw;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE cart_items TO eneba_rw;

GRANT SELECT ON TABLE carts TO eneba_ro;
GRANT SELECT ON TABLE cart_items TO eneba_ro;

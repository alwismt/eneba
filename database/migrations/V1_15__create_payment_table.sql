CREATE TABLE payments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID NOT NULL REFERENCES orders(id) ON DELETE RESTRICT,

    provider VARCHAR(30) NOT NULL DEFAULT 'stripe',
    provider_payment_id VARCHAR(255) UNIQUE,

    amount NUMERIC(12, 2) NOT NULL CHECK (amount >= 0),
    currency VARCHAR(3) NOT NULL,

    status VARCHAR(30) NOT NULL DEFAULT 'pending'
      CHECK (status IN (
                        'pending',
                        'processing',
                        'succeeded',
                        'failed',
                        'cancelled',
                        'refunded'
        )),

    failure_reason TEXT,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_payments_order_id ON payments(order_id);
CREATE INDEX idx_payments_status ON payments(status);


GRANT ALL PRIVILEGES ON TABLE payments TO eneba_owner;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE payments TO eneba_rw;
GRANT SELECT ON TABLE payments TO eneba_ro;

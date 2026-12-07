CREATE TABLE stripe_webhook_events (
    event_id        VARCHAR(255) PRIMARY KEY,
    event_type      VARCHAR(100) NOT NULL,
    event_created_at TIMESTAMPTZ NOT NULL,
    payment_id      UUID REFERENCES payments(id) ON DELETE RESTRICT,
    processed_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_stripe_webhook_events_payment_id
  ON stripe_webhook_events(payment_id);

GRANT ALL PRIVILEGES ON TABLE stripe_webhook_events TO eneba_owner;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE stripe_webhook_events TO eneba_rw;
GRANT SELECT ON TABLE stripe_webhook_events TO eneba_ro;

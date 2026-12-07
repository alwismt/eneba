CREATE TABLE product_search_logs (
     id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
     search_query VARCHAR(255) NOT NULL,
     normalized_query VARCHAR(255) NOT NULL,
     user_id UUID REFERENCES users(id),
     created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_product_search_logs_created_at
  ON product_search_logs(created_at);

CREATE INDEX idx_product_search_logs_normalized_query
  ON product_search_logs(normalized_query);

GRANT ALL PRIVILEGES ON TABLE product_search_logs TO eneba_owner;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE product_search_logs TO eneba_rw;
GRANT SELECT ON TABLE product_search_logs TO eneba_ro;

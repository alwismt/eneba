CREATE EXTENSION IF NOT EXISTS pg_trgm;

CREATE INDEX idx_product_active_name_trgm
  ON product USING GIN (name gin_trgm_ops)
  WHERE status = 'active' AND deleted_at IS NULL;

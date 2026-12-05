CREATE TABLE product (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name            VARCHAR(255) NOT NULL,
    description     TEXT,
    slug            VARCHAR(255) NOT NULL UNIQUE,

    product_type    VARCHAR NOT NULL,
    category_id     UUID NOT NULL REFERENCES category(id),
    thumbnail       TEXT,
    release_date    DATE,
    status          VARCHAR(20) NOT NULL DEFAULT 'draft'
      CHECK (status IN ('draft', 'active', 'inactive')),

    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at      TIMESTAMPTZ
);

CREATE INDEX idx_products_name_search
    ON product USING GIN (to_tsvector('simple', name));

CREATE INDEX idx_product_category_id
  ON product (category_id);

CREATE INDEX idx_product_status
  ON product (status);

CREATE INDEX idx_product_category_status
  ON product (category_id, status);

-- Active products
CREATE INDEX idx_product_active
  ON product (created_at DESC)
  WHERE status = 'active' AND deleted_at IS NULL;

CREATE TRIGGER trg_product_updated_at
  BEFORE UPDATE ON product
  FOR EACH ROW
EXECUTE FUNCTION set_updated_at();

GRANT INSERT, SELECT, UPDATE, DELETE ON product TO eneba_rw;
GRANT SELECT ON product TO eneba_ro;
GRANT ALL ON TABLE product TO eneba_owner;

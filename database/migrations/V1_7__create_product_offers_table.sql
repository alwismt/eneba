CREATE TABLE product_offers (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id      UUID NOT NULL REFERENCES product(id) ON DELETE CASCADE,
    vendor_id       UUID NOT NULL REFERENCES vendor_profile(id) ON DELETE CASCADE,
    platform_id     UUID NOT NULL REFERENCES platform(id),
    region_id       UUID NOT NULL REFERENCES region(id),
    price           NUMERIC(10, 2) NOT NULL CHECK (price >= 0),
    currency        VARCHAR(3) NOT NULL,
    status          VARCHAR(20) NOT NULL DEFAULT 'active'
      CHECK (status IN ('active', 'inactive', 'suspended')),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),


    CONSTRAINT uq_product_offer_vendor_product_platform_region
      UNIQUE (vendor_id, product_id, platform_id, region_id)
);

GRANT INSERT, SELECT, UPDATE, DELETE ON product_offers TO eneba_rw;
GRANT SELECT ON product_offers TO eneba_ro;
GRANT ALL PRIVILEGES ON TABLE product_offers TO eneba_owner;

CREATE INDEX idx_product_offers_product
  ON product_offers(product_id);


CREATE INDEX idx_product_offers_vendors
  ON product_offers(vendor_id);

CREATE INDEX idx_product_offers_platform_region
  ON product_offers(platform_id, region_id);

CREATE INDEX idx_product_offers_active
  ON product_offers(product_id, created_at DESC)
  WHERE status = 'active';

CREATE TRIGGER trg_product_offers_updated_at
  BEFORE UPDATE ON product_offers
  FOR EACH ROW
EXECUTE FUNCTION set_updated_at();

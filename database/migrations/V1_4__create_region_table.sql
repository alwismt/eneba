CREATE TABLE region (
    id  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    code VARCHAR(255) NOT NULL UNIQUE
);

GRANT INSERT, SELECT, UPDATE, DELETE ON region TO eneba_rw;
GRANT SELECT ON region TO eneba_ro;
GRANT ALL ON TABLE region TO eneba_owner;

CREATE TABLE product_region (
    product_id UUID NOT NULL REFERENCES product(id) ON DELETE CASCADE,
    region_id  UUID NOT NULL REFERENCES region(id) ON DELETE CASCADE,
    PRIMARY KEY (product_id, region_id)
);

GRANT INSERT, SELECT, UPDATE, DELETE ON product_region TO eneba_rw;
GRANT SELECT ON product_region TO eneba_ro;
GRANT ALL ON TABLE product_region TO eneba_owner;

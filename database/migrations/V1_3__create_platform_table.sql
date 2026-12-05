CREATE TABLE platform (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL UNIQUE
);

GRANT INSERT, SELECT, UPDATE, DELETE ON platform TO eneba_rw;
GRANT SELECT ON platform TO eneba_ro;
GRANT ALL ON TABLE platform TO eneba_owner;

CREATE TABLE product_platforms (
     product_id UUID NOT NULL REFERENCES product(id) ON DELETE CASCADE,
     platform_id UUID NOT NULL REFERENCES platform(id) ON DELETE CASCADE,
     PRIMARY KEY (product_id, platform_id)
);

GRANT INSERT, SELECT, UPDATE, DELETE ON product_platforms TO eneba_rw;
GRANT SELECT ON product_platforms TO eneba_ro;
GRANT ALL ON TABLE product_platforms TO eneba_owner;

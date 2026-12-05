CREATE TABLE category (
       id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
       parent_id       UUID REFERENCES category(id) ON DELETE RESTRICT,
       name            VARCHAR(150) NOT NULL,
       slug            VARCHAR(255) NOT NULL UNIQUE,
       description     TEXT,
       sort_order      INT NOT NULL DEFAULT 0,
       status          VARCHAR(20) NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive')),

       created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
       updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),

      CONSTRAINT chk_category_not_own_parent
        CHECK (id <> parent_id)
);

CREATE INDEX idx_category_parent_id
  ON category (parent_id);

CREATE INDEX idx_category_status
  ON category (status);

CREATE OR REPLACE FUNCTION set_updated_at()
  RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;


CREATE TRIGGER trg_category_updated_at
  BEFORE UPDATE ON category
  FOR EACH ROW
EXECUTE FUNCTION set_updated_at();

GRANT INSERT, SELECT, UPDATE, DELETE ON category TO eneba_rw;
GRANT SELECT ON category TO eneba_ro;
GRANT ALL ON TABLE category TO eneba_owner;

GRANT EXECUTE ON FUNCTION set_updated_at() TO eneba_rw;
GRANT EXECUTE ON FUNCTION set_updated_at() TO eneba_ro;

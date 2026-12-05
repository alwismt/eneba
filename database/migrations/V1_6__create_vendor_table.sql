CREATE TABLE vendor_profile (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id         UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE RESTRICT,

    vendor_name    VARCHAR(150) NOT NULL,
    slug            VARCHAR(180) NOT NULL UNIQUE,

    vendor_type     VARCHAR(20) NOT NULL DEFAULT 'individual'
      CHECK (vendor_type IN ('individual', 'business')),

    country_code    VARCHAR(2) NOT NULL,

    status          VARCHAR(20) NOT NULL DEFAULT 'pending'
      CHECK (status IN ('pending', 'active', 'suspended', 'rejected')),

    verification_status          VARCHAR(20) NOT NULL DEFAULT 'pending'
      CHECK (verification_status IN ('pending', 'verified', 'rejected')),

    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

GRANT INSERT, SELECT, UPDATE, DELETE ON vendor_profile TO eneba_rw;
GRANT SELECT ON vendor_profile TO eneba_ro;
GRANT ALL PRIVILEGES ON TABLE vendor_profile TO eneba_owner;

CREATE TRIGGER trg_vendor_profile_updated_at
  BEFORE UPDATE ON vendor_profile
  FOR EACH ROW
EXECUTE FUNCTION set_updated_at();

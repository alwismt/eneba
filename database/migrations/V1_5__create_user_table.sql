CREATE TABLE users (
    id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email             VARCHAR(255) NOT NULL UNIQUE,
    password_hash     TEXT NOT NULL,

    status            VARCHAR(20) NOT NULL DEFAULT 'active'
      CHECK (status IN ('active', 'suspended', 'disabled')),

    email_verified    BOOLEAN NOT NULL DEFAULT FALSE,
    last_login_at     TIMESTAMPTZ,

    created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at        TIMESTAMPTZ
);

GRANT INSERT, SELECT, UPDATE, DELETE ON users TO eneba_rw;
GRANT SELECT ON users TO eneba_ro;
GRANT ALL PRIVILEGES ON TABLE users TO eneba_owner;

CREATE TRIGGER trg_users_updated_at
  BEFORE UPDATE ON users
  FOR EACH ROW
EXECUTE FUNCTION set_updated_at();

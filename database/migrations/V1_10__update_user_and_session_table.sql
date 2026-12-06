ALTER TABLE users
  ADD COLUMN IF NOT EXISTS first_name VARCHAR(100) NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS last_name VARCHAR(100) NOT NULL DEFAULT '';

CREATE TABLE user_sessions (
   id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

   user_id UUID NOT NULL
     REFERENCES users(id) ON DELETE CASCADE,

   token_hash BYTEA NOT NULL UNIQUE,

   user_agent TEXT,
   ip_address INET,

   expires_at TIMESTAMPTZ NOT NULL,
   revoked_at TIMESTAMPTZ,

   created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_user_sessions_user_id
  ON user_sessions(user_id);

CREATE INDEX idx_user_sessions_expires_at
  ON user_sessions(expires_at);

GRANT ALL PRIVILEGES ON TABLE user_sessions TO eneba_owner;
GRANT INSERT, SELECT, UPDATE, DELETE ON TABLE user_sessions TO eneba_rw;
GRANT SELECT ON TABLE user_sessions TO eneba_ro;

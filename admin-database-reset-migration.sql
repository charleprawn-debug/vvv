-- Winzy database reset confirmation challenge table
-- Run against the existing PostgreSQL database. Safe to run more than once.

BEGIN;

CREATE TABLE IF NOT EXISTS admin_reset_challenges (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL UNIQUE,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  expires_at TIMESTAMP NOT NULL
);

CREATE INDEX IF NOT EXISTS admin_reset_challenges_user_id_idx
  ON admin_reset_challenges(user_id);
CREATE INDEX IF NOT EXISTS admin_reset_challenges_expires_at_idx
  ON admin_reset_challenges(expires_at);

COMMIT;

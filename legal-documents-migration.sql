-- Winzy legal documents, version history, and signup consent migration
-- Run this against the existing PostgreSQL database after backing it up.
-- The script is additive and safe to run more than once.

BEGIN;

DO $$
BEGIN
  CREATE TYPE legal_document_key AS ENUM ('privacy', 'terms');
EXCEPTION WHEN duplicate_object THEN
  NULL;
END $$;

CREATE TABLE IF NOT EXISTS legal_documents (
  id SERIAL PRIMARY KEY,
  key legal_document_key NOT NULL UNIQUE,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  version INTEGER NOT NULL DEFAULT 1,
  updated_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS legal_document_versions (
  id SERIAL PRIMARY KEY,
  document_key legal_document_key NOT NULL,
  version INTEGER NOT NULL,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  updated_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS legal_document_versions_key_version_idx
  ON legal_document_versions(document_key, version);
CREATE INDEX IF NOT EXISTS legal_document_versions_created_at_idx
  ON legal_document_versions(created_at);

CREATE TABLE IF NOT EXISTS user_legal_consents (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  privacy_version INTEGER NOT NULL,
  terms_version INTEGER NOT NULL,
  accepted_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS user_legal_consents_user_versions_idx
  ON user_legal_consents(user_id, privacy_version, terms_version);
CREATE INDEX IF NOT EXISTS user_legal_consents_accepted_at_idx
  ON user_legal_consents(accepted_at);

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

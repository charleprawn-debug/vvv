-- ============================================================
-- Gaming Rewards Platform — Database Migration
-- Run this SQL against your Supabase database to create all tables.
-- You can also use: npm run db:push (with DATABASE_URL set)
-- ============================================================

-- Enums
CREATE TYPE IF NOT EXISTS user_status AS ENUM ('active', 'disabled', 'unverified');
CREATE TYPE IF NOT EXISTS admin_role AS ENUM ('admin', 'super_admin');
CREATE TYPE IF NOT EXISTS transaction_type AS ENUM ('earning', 'withdrawal', 'adjustment', 'refund');
CREATE TYPE IF NOT EXISTS transaction_status AS ENUM ('completed', 'pending', 'failed');
CREATE TYPE IF NOT EXISTS withdrawal_network AS ENUM ('BEP20', 'TRC20');
CREATE TYPE IF NOT EXISTS withdrawal_status AS ENUM ('pending', 'approved', 'rejected', 'paid');
CREATE TYPE IF NOT EXISTS platform_placement AS ENUM ('homepage', 'sidebar', 'dedicated');

-- Users table
CREATE TABLE IF NOT EXISTS users (
  id         SERIAL PRIMARY KEY,
  email      TEXT NOT NULL UNIQUE,
  username   TEXT NOT NULL UNIQUE,
  password_hash TEXT,
  status     user_status NOT NULL DEFAULT 'unverified',
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Balances table
CREATE TABLE IF NOT EXISTS balances (
  id              SERIAL PRIMARY KEY,
  user_id         INTEGER NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  balance         NUMERIC(20, 8) NOT NULL DEFAULT 0,
  total_earned    NUMERIC(20, 8) NOT NULL DEFAULT 0,
  total_withdrawn NUMERIC(20, 8) NOT NULL DEFAULT 0,
  updated_at      TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Transactions table
CREATE TABLE IF NOT EXISTS transactions (
  id             SERIAL PRIMARY KEY,
  user_id        INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type           transaction_type NOT NULL,
  amount         NUMERIC(20, 8) NOT NULL,
  balance_before NUMERIC(20, 8) NOT NULL,
  balance_after  NUMERIC(20, 8) NOT NULL,
  description    TEXT NOT NULL,
  status         transaction_status NOT NULL DEFAULT 'completed',
  created_at     TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Withdrawals table
CREATE TABLE IF NOT EXISTS withdrawals (
  id             SERIAL PRIMARY KEY,
  user_id        INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  amount         NUMERIC(20, 8) NOT NULL,
  network        withdrawal_network NOT NULL,
  wallet_address TEXT NOT NULL,
  status         withdrawal_status NOT NULL DEFAULT 'pending',
  admin_note     TEXT,
  tx_hash        TEXT,
  created_at     TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at     TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Platforms (offerwalls) table
CREATE TABLE IF NOT EXISTS platforms (
  id           SERIAL PRIMARY KEY,
  name         TEXT NOT NULL,
  description  TEXT,
  logo_url     TEXT,
  api_key      TEXT,
  api_endpoint TEXT,
  secret_key   TEXT,
  postback_method TEXT NOT NULL DEFAULT 'get',
  placement    platform_placement NOT NULL DEFAULT 'dedicated',
  is_enabled   BOOLEAN NOT NULL DEFAULT TRUE,
  created_at   TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at   TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Admins table
CREATE TABLE IF NOT EXISTS admins (
  id          SERIAL PRIMARY KEY,
  user_id     INTEGER NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  role        admin_role NOT NULL DEFAULT 'admin',
  permissions TEXT[] NOT NULL DEFAULT '{}',
  is_active   BOOLEAN NOT NULL DEFAULT TRUE,
  created_at  TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Email verifications table
CREATE TABLE IF NOT EXISTS email_verifications (
  id         SERIAL PRIMARY KEY,
  email      TEXT NOT NULL,
  username   TEXT NOT NULL,
  code       TEXT NOT NULL,
  expires_at TIMESTAMP NOT NULL,
  used       BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Password resets table
CREATE TABLE IF NOT EXISTS password_resets (
  id         SERIAL PRIMARY KEY,
  user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token      TEXT NOT NULL UNIQUE,
  expires_at TIMESTAMP NOT NULL,
  used       BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_transactions_user_id ON transactions(user_id);
CREATE INDEX IF NOT EXISTS idx_transactions_created_at ON transactions(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_withdrawals_user_id ON withdrawals(user_id);
CREATE INDEX IF NOT EXISTS idx_withdrawals_status ON withdrawals(status);
CREATE INDEX IF NOT EXISTS idx_email_verifications_email ON email_verifications(email);
CREATE INDEX IF NOT EXISTS idx_password_resets_token ON password_resets(token);

-- ============================================================
-- Postback param customization — safe additive migration
-- ============================================================
ALTER TABLE platforms ADD COLUMN IF NOT EXISTS param_user_id TEXT;
ALTER TABLE platforms ADD COLUMN IF NOT EXISTS param_amount   TEXT;
ALTER TABLE platforms ADD COLUMN IF NOT EXISTS param_txid     TEXT;
ALTER TABLE platforms ADD COLUMN IF NOT EXISTS param_status   TEXT;
ALTER TABLE platforms ADD COLUMN IF NOT EXISTS postback_method TEXT NOT NULL DEFAULT 'get';
ALTER TABLE platforms ADD COLUMN IF NOT EXISTS param_signature TEXT;

-- Legal documents and immutable registration consent records
DO $$ BEGIN
  CREATE TYPE legal_document_key AS ENUM ('privacy', 'terms');
EXCEPTION WHEN duplicate_object THEN NULL;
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

-- User reward share percentages (default 90%, optional per-platform override)
ALTER TABLE platforms ADD COLUMN IF NOT EXISTS reward_share_percent NUMERIC(5,2);
ALTER TABLE transactions ADD COLUMN IF NOT EXISTS gross_amount NUMERIC(20,8);
ALTER TABLE transactions ADD COLUMN IF NOT EXISTS reward_share_percent NUMERIC(5,2);

CREATE TABLE IF NOT EXISTS reward_settings (
  id INTEGER PRIMARY KEY DEFAULT 1,
  default_reward_share_percent NUMERIC(5,2) NOT NULL DEFAULT 90.00,
  updated_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

INSERT INTO reward_settings (id, default_reward_share_percent)
VALUES (1, 90.00)
ON CONFLICT (id) DO NOTHING;

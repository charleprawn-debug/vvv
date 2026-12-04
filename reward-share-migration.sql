-- Winzy offer reward share settings migration
-- Safe to run repeatedly against the existing PostgreSQL database.
-- Default user share is 90%; per-platform NULL means inherit this default.

BEGIN;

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

COMMIT;

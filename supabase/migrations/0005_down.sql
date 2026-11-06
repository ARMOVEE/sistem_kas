-- 0005_down.sql
ALTER TABLE kas_settings
  DROP COLUMN IF EXISTS initial_balance_note,
  DROP COLUMN IF EXISTS initial_balance;


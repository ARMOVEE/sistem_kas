-- 0005_initial_balance.sql
-- Menambahkan kolom initial_balance dan initial_balance_note pada tabel kas_settings

ALTER TABLE kas_settings
  ADD COLUMN IF NOT EXISTS initial_balance BIGINT NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS initial_balance_note TEXT DEFAULT 'Saldo Pindahan Buku Kas Fisik Penutupan Oktober 2026';


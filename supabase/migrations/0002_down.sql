-- Rollback Migration 0002
drop function if exists public.get_income_summary(text, date);


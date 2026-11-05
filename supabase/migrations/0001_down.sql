-- Rollback Migration 0001
drop policy if exists "Admins can view own admin record" on public.admins;
drop policy if exists "Admins full access on kas_settings" on public.kas_settings;
drop policy if exists "Admins full access on payments" on public.payments;
drop policy if exists "Admins full access on students" on public.students;

drop function if exists public.is_admin();

drop table if exists public.payments;
drop table if exists public.students;
drop table if exists public.kas_settings;
drop table if exists public.admins;


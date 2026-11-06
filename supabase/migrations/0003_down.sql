-- Pembatalan Migration 0003
grant execute on function public.get_income_summary(text, date) to public, anon;
grant execute on function public.is_admin() to public, anon;


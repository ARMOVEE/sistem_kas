-- ============================================================
-- Migration 0003: Security & RLS Hardening
-- Website Kas Kelas Mahasiswa C3.25
-- ============================================================

-- Pastikan fungsi security definer hanya bisa dieksekusi oleh authenticated admin atau service_role
revoke all on function public.get_income_summary(text, date) from public;
revoke all on function public.get_income_summary(text, date) from anon;
grant execute on function public.get_income_summary(text, date) to authenticated, service_role;

revoke all on function public.is_admin() from public;
revoke all on function public.is_admin() from anon;
grant execute on function public.is_admin() to authenticated, service_role;

create or replace function public.get_income_summary(
  p_period text default 'month',
  p_ref_date date default (now() at time zone 'Asia/Jakarta')::date
)
returns jsonb
language plpgsql
security definer
stable
set search_path = public
as $$
declare
  v_start_date date;
  v_end_date date;
  v_total_income bigint := 0;
  v_tx_count bigint := 0;
  v_weekly_amount integer := 5000;
  v_kas_start date := '2026-11-02';
  v_elapsed_weeks integer := 0;
  v_total_required_per_student bigint := 0;
  v_lunas_count integer := 0;
  v_menunggak_count integer := 0;
  v_total_arrears bigint := 0;
begin
  -- Tolak semua pemanggil selain service_role atau admin terdaftar
  if coalesce(auth.role(), '') <> 'service_role' and not public.is_admin() then
    raise exception 'Akses ditolak: hanya Admin Bendahara yang diizinkan.';
  end if;

  if p_period = 'week' then
    v_start_date := date_trunc('week', p_ref_date::timestamp)::date;
    v_end_date := (v_start_date + interval '6 days')::date;
  elsif p_period = 'year' then
    v_start_date := date_trunc('year', p_ref_date::timestamp)::date;
    v_end_date := (v_start_date + interval '1 year - 1 day')::date;
  else
    v_start_date := date_trunc('month', p_ref_date::timestamp)::date;
    v_end_date := (v_start_date + interval '1 month - 1 day')::date;
  end if;

  select coalesce(sum(amount), 0), count(*)
  into v_total_income, v_tx_count
  from public.payments
  where paid_at between v_start_date and v_end_date;

  select weekly_amount, start_date
  into v_weekly_amount, v_kas_start
  from public.kas_settings
  where id = 1;

  if ((now() at time zone 'Asia/Jakarta')::date - v_kas_start) >= 0 then
    v_elapsed_weeks := floor(((now() at time zone 'Asia/Jakarta')::date - v_kas_start) / 7.0)::integer + 1;
  else
    v_elapsed_weeks := 0;
  end if;

  v_total_required_per_student := v_elapsed_weeks * v_weekly_amount;

  with student_totals as (
    select
      s.id,
      coalesce(sum(p.amount), 0) as paid,
      greatest(v_total_required_per_student - coalesce(sum(p.amount), 0), 0) as arrear
    from public.students s
    left join public.payments p on p.student_id = s.id
    where s.is_active = true
    group by s.id
  )
  select
    count(*) filter (where arrear = 0),
    count(*) filter (where arrear > 0),
    coalesce(sum(arrear), 0)
  into v_lunas_count, v_menunggak_count, v_total_arrears
  from student_totals;

  return jsonb_build_object(
    'period', p_period,
    'ref_date', p_ref_date,
    'start_date', v_start_date,
    'end_date', v_end_date,
    'total_income_period', v_total_income,
    'transaction_count_period', v_tx_count,
    'lunas_count', v_lunas_count,
    'menunggak_count', v_menunggak_count,
    'total_arrears', v_total_arrears
  );
end;
$$;


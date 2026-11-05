-- ============================================================
-- Migration 0001: Initial Schema & Row Level Security (RLS)
-- Website Kas Kelas Mahasiswa C3.25
-- ============================================================

create extension if not exists "pgcrypto";

create table if not exists public.students (
  id uuid primary key default gen_random_uuid(),
  nim text not null unique,
  full_name text not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students(id) on delete restrict,
  amount integer not null check (amount > 0),
  paid_at date not null default current_date,
  note text,
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);

create table if not exists public.kas_settings (
  id smallint primary key default 1 check (id = 1),
  weekly_amount integer not null default 5000 check (weekly_amount > 0),
  start_date date not null default '2026-11-02',
  class_name text not null default 'Kelas C3.25',
  updated_at timestamptz not null default now()
);

create table if not exists public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create index if not exists idx_payments_paid_at on public.payments (paid_at);
create index if not exists idx_payments_student on public.payments (student_id);
create index if not exists idx_students_nim on public.students (nim);

-- ============================================================
-- Row Level Security (RLS)
-- ============================================================
alter table public.students enable row level security;
alter table public.payments enable row level security;
alter table public.kas_settings enable row level security;
alter table public.admins enable row level security;

-- Helper function untuk memeriksa apakah user yang login adalah admin terdaftar
create or replace function public.is_admin()
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1
    from public.admins
    where user_id = auth.uid()
  );
$$;

-- Tidak ada policy untuk role anon sehingga akses langsung dari browser ditolak.
-- Policy khusus admin terdaftar:
create policy "Admins full access on students"
  on public.students
  for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "Admins full access on payments"
  on public.payments
  for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "Admins full access on kas_settings"
  on public.kas_settings
  for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "Admins can view own admin record"
  on public.admins
  for select
  to authenticated
  using (user_id = auth.uid() or public.is_admin());


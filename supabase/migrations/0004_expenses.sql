-- ============================================================
-- Migration 0004: Table Expenses (Pengeluaran Kas)
-- Website Kas Kelas Mahasiswa C3.25
-- ============================================================

create table if not exists public.expenses (
  id uuid primary key default gen_random_uuid(),
  amount integer not null check (amount > 0),
  spent_at date not null default current_date,
  category text not null default 'Operasional',
  description text not null,
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);

create index if not exists idx_expenses_spent_at on public.expenses (spent_at);
create index if not exists idx_expenses_category on public.expenses (category);

-- RLS
alter table public.expenses enable row level security;

-- Policy khusus admin terdaftar
create policy "Admins full access on expenses"
  on public.expenses
  for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());


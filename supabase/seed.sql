-- ============================================================
-- Seed Data: Pengaturan Kas & 36 Mahasiswa Kelas C3.25
-- Sumber: ABSEN MAHASISWA C3.25.pdf
-- ============================================================

insert into public.kas_settings (id, weekly_amount, start_date, class_name)
values (1, 5000, '2026-11-02', 'Kelas C3.25')
on conflict (id) do update
set weekly_amount = excluded.weekly_amount,
    start_date = excluded.start_date,
    class_name = excluded.class_name,
    updated_at = now();

insert into public.students (nim, full_name, is_active)
values
  ('10125122', 'Ameelena Siti Aminah', true),
  ('10125109', 'Ustman Adjhari', true),
  ('10125069', 'Fadya Juliana Rosadi', true),
  ('10125110', 'AI Neti', true),
  ('10125065', 'Delia Cahyani', true),
  ('10125080', 'Fadil Japar Sodik', true),
  ('10125081', 'Lisnawati', true),
  ('10125082', 'Nayla Srihijati', true),
  ('10125083', 'Nur Annisa', true),
  ('10125084', 'Siti Nurhasanah', true),
  ('10125085', 'Wilda Putri Maulani', true),
  ('10125086', 'Yogi Afrizan', true),
  ('10125087', 'Aliv Viya Budiyarti Utami', true),
  ('10125088', 'Fadli Nur Fadillah', true),
  ('10125247', 'Devan Gilang Ramadhan', true),
  ('10125099', 'Shafa Mutiara Nissa Rofillah', true),
  -- Catatan: No. 17 di PDF Absen tertulis 10125110 (duplikat dengan No. 4 AI Neti).
  -- Diisi 10125100 sementara agar memenuhi constraint UNIQUE dan dapat diubah di menu Admin.
  ('10125100', 'Alya Zikra Azzahra', true),
  ('10125102', 'Reva Putri Denti', true),
  ('10125103', 'Dewi Apriliyani', true),
  ('10125106', 'Azriel Nadzir Al-Irfani', true),
  ('10125089', 'M. Andriansyah', true),
  ('10125090', 'Dini Nurpadilah', true),
  ('10125091', 'Risma Wati Fauziah', true),
  ('10125092', 'Rizqi Fauzan Gumilar', true),
  ('10125093', 'Rychadt Herdiana', true),
  ('10125094', 'Wildan Ramadan', true),
  ('10125095', 'Saida Nurul Ainunsyifa', true),
  ('10125096', 'Gladiesya Putri Rahmadilla', true),
  ('10125097', 'Putri Dewi Pertiwi', true),
  ('10125251', 'Aliya Faiza Hanun', true),
  ('10125111', 'Wildan Ramdhani', true),
  ('10125113', 'Adam Noval Kaila', true),
  ('10125114', 'Nadila Chelsea Aprillia', true),
  ('10125115', 'Neng Hotimah', true),
  ('10125116', 'Arip Budiman', true),
  ('10125120', 'Widya Sapitri', true)
on conflict (nim) do update
set full_name = excluded.full_name,
    is_active = excluded.is_active;

-- Contoh transaksi awal untuk pengujian
insert into public.payments (student_id, amount, paid_at, note)
select id, 5000, '2026-11-02', 'Kas Minggu ke-1 (Tunai)'
from public.students where nim = '10125122'
and not exists (
  select 1 from public.payments p
  join public.students s on s.id = p.student_id
  where s.nim = '10125122'
);

insert into public.payments (student_id, amount, paid_at, note)
select id, 10000, '2026-11-02', 'Kas Minggu ke-1 & 2 (Bayar di muka)'
from public.students where nim = '10125109'
and not exists (
  select 1 from public.payments p
  join public.students s on s.id = p.student_id
  where s.nim = '10125109'
);

insert into public.payments (student_id, amount, paid_at, note)
select id, 5000, '2026-11-03', 'Kas Minggu ke-1'
from public.students where nim = '10125069'
and not exists (
  select 1 from public.payments p
  join public.students s on s.id = p.student_id
  where s.nim = '10125069'
);

insert into public.payments (student_id, amount, paid_at, note)
select id, 5000, '2026-11-04', 'Kas Minggu ke-1'
from public.students where nim = '10125065'
and not exists (
  select 1 from public.payments p
  join public.students s on s.id = p.student_id
  where s.nim = '10125065'
);

insert into public.payments (student_id, amount, paid_at, note)
select id, 5000, '2026-11-05', 'Kas Minggu ke-1 (Transfer)'
from public.students where nim = '10125086'
and not exists (
  select 1 from public.payments p
  join public.students s on s.id = p.student_id
  where s.nim = '10125086'
);


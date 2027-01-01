# Database: Supabase

Pelengkap `ARCHITECTURE.md`. Jalankan SQL di **Supabase → SQL Editor**, berurutan dari atas ke bawah.

Aturan umum:
- Semua teks yang tampil ke pengunjung punya pasangan `_id` dan `_en`.
- Item daftar punya `sort_order` dan `is_published`.
- Data awal (seed) berasal dari `website-kevin-brief.md` bagian 5, tanpa diubah atau ditambah.

---

## 1. Persiapan Admin

```sql
create extension if not exists pgcrypto;

-- Daftar akun admin (hanya Kevin)
create table public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade
);
alter table public.admin_users enable row level security;
-- tidak ada policy: tabel ini tidak bisa dibaca atau ditulis lewat API publik

create or replace function public.is_admin()
returns boolean
language sql stable security definer
set search_path = public
as $$
  select exists (select 1 from public.admin_users where user_id = auth.uid());
$$;

-- updated_at otomatis
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;
```

**Langkah manual setelah akun dibuat:**
1. Supabase → Authentication → Users → buat akun Kevin (email + kata sandi) yang dipakai pada form `IDENTIFY` & `SECURITY` di halaman `/admin/login` (`Login.html` / `LoginMobile.html`).
2. Authentication → Providers/Settings → **matikan pendaftaran publik** (disable sign ups).
3. Jalankan, ganti `UUID_AKUN_KEVIN` dengan ID akun tersebut:
```sql
insert into public.admin_users (user_id) values ('UUID_AKUN_KEVIN');
```

---

## 2. Tabel Konten & Masukan

```sql
-- Pengaturan umum (nama, favicon, SEO, label)
create table public.site_settings (
  key text primary key,
  value_id text,
  value_en text,
  updated_at timestamptz not null default now()
);

-- Hero: satu baris saja
create table public.hero (
  id int primary key default 1 check (id = 1),
  name text not null,
  title_id text, title_en text,
  tagline_id text, tagline_en text,
  cta_contact_id text, cta_contact_en text,
  cta_work_id text, cta_work_en text,
  photo_url text, photo_alt_id text, photo_alt_en text,
  updated_at timestamptz not null default now()
);

-- About: satu baris saja
create table public.about (
  id int primary key default 1 check (id = 1),
  body_id text, body_en text,
  photo_url text, photo_alt_id text, photo_alt_en text,
  updated_at timestamptz not null default now()
);

create table public.tools (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null default 'data' check (category in ('data', 'design_web')),
  role_id text, role_en text,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create table public.services (
  id uuid primary key default gen_random_uuid(),
  title_id text, title_en text,
  description_id text, description_en text,
  sort_order int not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.projects (
  id uuid primary key default gen_random_uuid(),
  title_id text, title_en text,
  description_id text, description_en text,
  category text not null default 'web',
  demo_url text,
  code_url text,
  preview_type text not null default 'html' check (preview_type in ('html', 'image')),
  preview_file_url text,
  preview_images jsonb not null default '[]'::jsonb,
  image_url text, image_alt_id text, image_alt_en text,
  needs_confirmation boolean not null default false,
  sort_order int not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.experiences (
  id uuid primary key default gen_random_uuid(),
  role_id text, role_en text,
  company text,
  start_date date,
  end_date date,
  is_current boolean not null default false,
  bullets_id text[] not null default '{}',
  bullets_en text[] not null default '{}',
  sort_order int not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.certifications (
  id uuid primary key default gen_random_uuid(),
  title_id text, title_en text,
  status_id text, status_en text,
  sort_order int not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.contacts (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in
    ('whatsapp','email','telegram','github','instagram','youtube')),
  label text not null,
  url text not null,
  sort_order int not null default 0,
  is_published boolean not null default true
);

create table public.media (
  id uuid primary key default gen_random_uuid(),
  path text not null,
  url text not null,
  alt_id text, alt_en text,
  created_at timestamptz not null default now()
);

-- Rating, Kritik & Saran dari pengunjung
create table public.feedbacks (
  id uuid primary key default gen_random_uuid(),
  sender_name text not null default 'Anonim',
  category text not null check (category in ('Saran', 'Kritik', 'Pujian')),
  rating int not null check (rating between 1 and 5),
  message text not null check (char_length(message) between 3 and 2000),
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);
create index on public.feedbacks (created_at desc);

-- Trafik
create table public.page_views (
  id bigint generated always as identity primary key,
  path text not null,
  referrer text,
  device text,
  country text,
  lang text,
  created_at timestamptz not null default now()
);
create index on public.page_views (created_at);
create index on public.page_views (path);

create table public.click_events (
  id bigint generated always as identity primary key,
  event_type text not null,   -- contoh: contact_whatsapp, project_demo, project_code
  target text,
  path text,
  created_at timestamptz not null default now()
);
create index on public.click_events (created_at);
```

Trigger `updated_at`:

```sql
do $$
declare t text;
begin
  foreach t in array array[
    'site_settings','hero','about','services','projects','experiences','certifications'
  ] loop
    execute format(
      'create trigger set_updated_at before update on public.%I
       for each row execute function public.set_updated_at()', t);
  end loop;
end $$;
```

---

## 3. Row Level Security

```sql
do $$
declare t text;
begin
  -- Tabel dengan status tayang: pengunjung hanya melihat yang tayang
  foreach t in array array['services','projects','experiences','certifications','contacts'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format(
      'create policy "publik baca yang tayang" on public.%I
       for select using (is_published or public.is_admin())', t);
    execute format(
      'create policy "admin kelola" on public.%I
       for all using (public.is_admin()) with check (public.is_admin())', t);
  end loop;

  -- Tabel tanpa status tayang: semua boleh baca, admin yang menulis
  foreach t in array array['site_settings','hero','about','tools','media'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format(
      'create policy "publik baca" on public.%I for select using (true)', t);
    execute format(
      'create policy "admin kelola" on public.%I
       for all using (public.is_admin()) with check (public.is_admin())', t);
  end loop;
end $$;

-- Feedbacks: pengunjung boleh mengirim, hanya admin yang membaca & mengelola
alter table public.feedbacks enable row level security;

create policy "publik kirim masukan" on public.feedbacks
  for insert to anon, authenticated with check (true);
create policy "admin kelola masukan" on public.feedbacks
  for all using (public.is_admin()) with check (public.is_admin());

-- Trafik: pengunjung hanya boleh menambah, admin yang boleh membaca
alter table public.page_views enable row level security;
alter table public.click_events enable row level security;

create policy "tambah kunjungan" on public.page_views
  for insert to anon, authenticated with check (true);
create policy "admin baca kunjungan" on public.page_views
  for select using (public.is_admin());

create policy "tambah klik" on public.click_events
  for insert to anon, authenticated with check (true);
create policy "admin baca klik" on public.click_events
  for select using (public.is_admin());
```

> Catatan: untuk `feedbacks`, publik hanya melihat hasil agregat rata-rata bintang melalui fungsi `feedback_summary()` di bawah ini, bukan membaca isi pesan pengunjung lain.

---

## 4. Storage (Foto)

```sql
insert into storage.buckets (id, name, public)
values ('media', 'media', true)
on conflict (id) do nothing;

create policy "media baca publik" on storage.objects
  for select using (bucket_id = 'media');

create policy "media admin kelola" on storage.objects
  for all
  using (bucket_id = 'media' and public.is_admin())
  with check (bucket_id = 'media' and public.is_admin());
```

Aturan unggahan (diterapkan di aplikasi): JPG, PNG, WebP; ukuran maksimal ditentukan saat membangun; nama berkas diacak; isi `alt_id` dan `alt_en`.

---

## 5. Fungsi Agregasi Rating & Trafik

### Agregat Rating Publik (`feedback_summary`)

```sql
create or replace function public.feedback_summary()
returns table(avg_rating numeric, total_reviews bigint)
language sql stable security definer set search_path = public as $$
  select coalesce(round(avg(rating)::numeric, 1), 0), count(*)
  from public.feedbacks;
$$;
```

### Agregat Trafik (khusus Admin)

Semua fungsi di bawah hanya berisi data jika pemanggilnya admin.

```sql
create or replace function public.traffic_daily(days int default 30)
returns table(day date, views bigint)
language sql stable security definer set search_path = public as $$
  select created_at::date, count(*)
  from public.page_views
  where public.is_admin()
    and created_at >= now() - make_interval(days => days)
  group by 1 order by 1;
$$;

create or replace function public.traffic_top_pages(days int default 30, lim int default 10)
returns table(path text, views bigint)
language sql stable security definer set search_path = public as $$
  select path, count(*)
  from public.page_views
  where public.is_admin()
    and created_at >= now() - make_interval(days => days)
  group by 1 order by 2 desc limit lim;
$$;

create or replace function public.traffic_sources(days int default 30)
returns table(source text, views bigint)
language sql stable security definer set search_path = public as $$
  select coalesce(nullif(referrer, ''), 'langsung'), count(*)
  from public.page_views
  where public.is_admin()
    and created_at >= now() - make_interval(days => days)
  group by 1 order by 2 desc;
$$;

create or replace function public.traffic_clicks(days int default 30)
returns table(event_type text, clicks bigint)
language sql stable security definer set search_path = public as $$
  select event_type, count(*)
  from public.click_events
  where public.is_admin()
    and created_at >= now() - make_interval(days => days)
  group by 1 order by 2 desc;
$$;
```

---

## 6. Data Awal (Seed)

Isi dari `website-kevin-brief.md` bagian 5:

| Tabel | Sumber |
|---|---|
| `hero` | 5.1 Pembuka |
| `about`, `tools` | 5.2 About me & Tools (8 item) |
| `services` | 5.3 Layanan (6 item) |
| `projects` | 5.4 Karya (4 item; `turnamenPubgV2`: `needs_confirmation = true`) |
| `experiences` | 5.5 Pengalaman (4 item) |
| `certifications` | 5.6 Sertifikasi (1 item) |
| `contacts` | 5.7 Kontak (6 item) |

Aturan seed: salin teks apa adanya; jangan menambah testimoni, angka, klien, atau pengalaman. Berkas `seed.sql` dibuat terpisah saat pengerjaan.

---

## 7. Daftar Pemeriksaan

- [ ] Semua tabel memiliki RLS aktif.
- [ ] Pendaftaran publik di Supabase Auth dimatikan.
- [ ] Akun Kevin ada di `admin_users`.
- [ ] Pengunjung (tanpa login) hanya bisa membaca item tayang, mengirim feedback, dan membaca agregat `feedback_summary()`.
- [ ] Pengunjung tidak bisa membaca daftar pesan `feedbacks`, `page_views`, dan `click_events`.
- [ ] Service role key tidak ada di kode klien.

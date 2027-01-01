# Arsitektur: Website Kevin Hutomo Hardjoso

Pelengkap `PRD.md`. Skema database ada di `DATABASE.md`.

---

## 1. Gambaran Umum

```
Pengunjung ──► Cloudflare (CDN + Next.js) ──► Supabase (Postgres, Auth, Storage)
                     ▲
Kevin ── link khusus ┘   (middleware menulis ulang ke halaman admin, lalu cek sesi)
```

- Satu aplikasi Next.js berisi website publik (responsif desktop & mobile) dan panel admin.
- Konten dibaca dari Supabase; admin menulis ke Supabase.
- Pengunjung dapat mengirim **Rating, Kritik & Saran** ke endpoint tervalidasi (`POST /api/feedback`) dan melihat agregat rata-rata bintang di halaman publik.
- Foto dan aset visual disimpan di Supabase Storage.
- Dideploy di Cloudflare.

## 2. Stack

| Bagian | Pilihan | Catatan |
|---|---|---|
| Framework | Next.js (App Router) | Dibangun dari awal (`create-next-app`); tampilkan rencana struktur awal dulu |
| Bahasa | TypeScript | |
| Styling & Desain | Tailwind CSS + `DESIGN.md` | Token warna Obsidian Dark & Light toggle, tipografi `Jost` / `Instrument Sans` / `Source Code Pro` |
| Database, Auth, Storage | Supabase | Postgres + RLS |
| Deploy | Cloudflare | Cek dokumentasi terbaru untuk cara deploy Next.js (adapter OpenNext untuk Workers, atau Pages) sebelum memilih |
| Trafik | Cloudflare Web Analytics dan/atau tabel `page_views` | Lihat PRD bagian 11 |

Desain visual dan efek interaksi mengikuti `DESIGN.md`.

## 3. Struktur Folder (usulan)

```
src/
  app/
    (public)/
      page.tsx              # halaman utama (Hero, Ticker, Layanan, Karya, Kompetensi, Pengalaman, Sertifikasi, GitHub, Tools, Feedback, Kontak, footer 3 kolom + tombol Kembali ke Atas)
      about/page.tsx        # halaman Tentang Saya (tombol Kembali ke Home) & daftar perangkat lunak
    admin/                  # hanya bisa diakses lewat link khusus (AdminDashboard.html & AdminDashboardMobile.html)
      layout.tsx            # cek sesi + is_admin()
      page.tsx              # ringkasan trafik, KPI, grafik kunjungan harian
      hero/ about/ services/ projects/
      experience/ certifications/ tools/ contact/
      feedback/             # daftar rating, kritik & saran + rata-rata bintang
      clicks/ media/ traffic/ settings/
    api/
      track/route.ts        # catat kunjungan dan klik
      feedback/route.ts     # simpan rating, kritik & saran + hitung rata-rata
    login/                  # halaman masuk (kartu expandable WELLCOME BACK, KEVIN H. HARDJOSO), hanya terjangkau lewat link khusus
  components/
    ui/                     # badge, button (metallic shimmer), card, modal (#content-modal, #contact-modal & #project-viewer-modal Mini Browser / Slide Gambar), tabs, typography
    effects/                # welcome-intro (water droplet Z-axis -> dark ripple -> liquidReveal), theme-toggle melingkar, mouse-glow, wheel-scroll-x (desktop), mobile-stacked-cards + sticky header, accordion, parallax, scroll-to-top, expandable login-card (spring)
  lib/
    supabase/ (client.ts, server.ts)
    i18n.ts                 # pilih teks ID/EN
    admin-path.ts
  middleware.ts
```

## 4. Link Khusus Admin

Tujuan: tidak ada tombol atau tautan login di website publik (termasuk di footer). Admin dibuka lewat alamat rahasia, misalnya `https://domain-kevin.com/kv-panel-xxxxxx`.

### Cara kerja
1. Alamat rahasia disimpan di variabel environment `ADMIN_PATH` (di Cloudflare, bukan di kode).
2. `middleware.ts`:
   - Permintaan ke `/<ADMIN_PATH>/...` ditulis ulang (rewrite) ke folder internal `/admin/...`.
   - Permintaan langsung ke `/admin` atau `/admin/...` dijawab **404**.
   - Jika belum ada sesi login, arahkan ke halaman login yang tetap berada di bawah link khusus.
3. Semua tautan di dalam panel admin memakai **tautan relatif** atau dibangun di sisi server. Jangan memakai `NEXT_PUBLIC_*` untuk menyimpan link ini, karena nilainya ikut tertanam di berkas JavaScript.
4. Semua respons admin membawa header `X-Robots-Tag: noindex, nofollow`.

### Contoh middleware (kerangka)

```ts
// src/middleware.ts
import { NextResponse, type NextRequest } from 'next/server'

export function middleware(req: NextRequest) {
  const secret = process.env.ADMIN_PATH // contoh: "kv-panel-7f3a9c"
  const { pathname } = req.nextUrl

  // /admin langsung tidak boleh dibuka
  if (pathname === '/admin' || pathname.startsWith('/admin/')) {
    return new NextResponse(null, { status: 404 })
  }

  // link khusus -> halaman admin internal
  if (secret && (pathname === `/${secret}` || pathname.startsWith(`/${secret}/`))) {
    const url = req.nextUrl.clone()
    url.pathname = pathname.replace(`/${secret}`, '/admin') || '/admin'
    const res = NextResponse.rewrite(url)
    res.headers.set('X-Robots-Tag', 'noindex, nofollow')
    return res
  }
}
```

Pengecekan sesi Supabase dilakukan di `admin/layout.tsx` (server) dan di setiap aksi tulis, bukan hanya di middleware.

### Yang perlu diingat
- Link rahasia hanya **menyembunyikan** pintu masuk. Pengamanan sebenarnya adalah login Supabase Auth + RLS (lihat bagian 7).
- Jangan menaruh link di `robots.txt`, sitemap, repositori publik, atau mengirimnya lewat obrolan terbuka.
- Simpan link di pengelola kata sandi. Jika bocor atau lupa, ganti nilai `ADMIN_PATH` lalu deploy ulang.
- Opsional: tambah lapisan **Cloudflare Access** pada path admin, atau aturan pembatasan laju (rate limiting) untuk percobaan login.

## 5. Bahasa (ID / EN), Tema & Tata Letak Responsif

- Setiap teks di database punya kolom `_id` dan `_en`.
- Bahasa aktif disimpan di cookie atau `localStorage`; bawaan mengikuti bahasa browser, jika tidak ada pakai Indonesia.
- Fungsi `pick(row, 'title', lang)` mengambil `title_id` atau `title_en`; jika kosong, memakai bahasa lainnya.
- Tema default adalah **Obsidian Dark** (`#0E0E0E`), dengan tombol toggle melingkar ke mode **Light** (`html.theme-light`) yang membalik filter logo (`.kevin-brand-logo { filter: invert(1) !important; }`) dan menjaga kontras teks termasuk `.text-secondary` (`#4a4848`).
- Kontainer Desktop memakai `w-full max-w-[1680px]` dengan footer 3 kolom (kiri: logo & nama, tengah: hak cipta, kanan: tombol **Kembali ke Atas**); section pembuka di bawah header (`Home`, `About`, `AboutMobile`) memakai `pt-gutter-lg pb-gutter-xl` (`24px`/`32px`), sedangkan section berikutnya memakai `py-section` (`80px`).
- Tampilan Mobile memakai header `KEVIN H. HARJOSO`, *eyebrow* seragam `/KEVIN H.HARJOSO`, serta efek *vertical stacked cards* dengan *sticky header* (`[data-stack-header]` + `--header-offset`) pada bagian **Layanan**, **Karya**, dan **Pengalaman**.
- Halaman Login (`Login.html` desktop `1280x608` dengan `min(100vh, 608px)` & scroll terkunci; `LoginMobile.html` `390x884`) hanya menampilkan tombol toggle tema melingkar di kanan atas dan kartu login *expandable* (`IDENTIFY`, `SECURITY`, `Unlock Session`, `Lost credentials?`) tanpa navigasi publik.
- Halaman Welcome Intro (`Welcome.html` desktop `1280x608` & `WelcomeMobile.html` `390x884`) menggunakan dimensi serta titik tengah `50% 50%` yang sama dengan Login, menjalankan timeline GPU-composited kontinu (`logoToDot` -> `waterDotFall` tampak atas sumbu Z -> `darkSpreadExpand` + 3 cincin `waterRippleExpand` -> `liquidReveal` halaman utama), dengan tombol **Replay Intro**, klik untuk lewati, dan dukungan `prefers-reduced-motion`.

## 6. Alur Data

### Membaca (publik)
- Server Component mengambil data dari Supabase memakai kunci anon; RLS hanya mengizinkan item yang berstatus tayang.
- Halaman utama juga membaca agregat rata-rata rating (`feedback_summary()`) tanpa mengekspos detail pesan pribadi pengunjung lain.
- Halaman di-cache; setelah admin menyimpan, panggil revalidasi (`revalidateTag` / `revalidatePath`) agar perubahan langsung tampil.

### Menulis (admin & feedback publik)
- Form admin memanggil Server Action yang memeriksa sesi dan `is_admin()` sebelum menulis.
- Form **Rating, Kritik & Saran** mengirim `POST /api/feedback` dengan validasi panjang teks, nilai rating `1..5`, kategori (`Saran`, `Kritik`, `Pujian`), serta pembatasan laju.
- Unggah foto: file masuk ke bucket `media`, URL dan alt text disimpan di tabel `media` dan dikaitkan ke item.

### Trafik
- Komponen kecil di website publik mengirim `POST /api/track` (kunjungan halaman, klik tombol kontak/karya).
- Route handler memvalidasi data, menentukan perangkat dan negara dari header, lalu menyimpan ke `page_views` / `click_events`. Tidak menyimpan IP mentah.
- Halaman `traffic` di admin memanggil fungsi agregasi di database (lihat `DATABASE.md`).

## 7. Keamanan

| Lapisan | Langkah |
|---|---|
| Pintu masuk | Link khusus `ADMIN_PATH`; `/admin` biasa = 404; `noindex`; tanpa tombol admin di UI publik |
| Autentikasi | Supabase Auth (email + kata sandi); **matikan pendaftaran publik** di pengaturan Auth; aktifkan 2FA bila tersedia |
| Otorisasi | Tabel `admin_users` + fungsi `is_admin()`; RLS di semua tabel |
| Rahasia | Service role key hanya di Cloudflare secret, sisi server saja |
| Unggahan | Batasi jenis (JPG, PNG, WebP) dan ukuran; nama berkas diacak |
| Penyalahgunaan | Pembatasan laju untuk `/api/track`, `/api/feedback`, dan login di Cloudflare |
| Header | `Content-Security-Policy`, `X-Frame-Options`, `Referrer-Policy` |

## 8. Variabel Environment

| Nama | Dipakai di | Keterangan |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | klien + server | URL proyek Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | klien + server | Kunci anon (aman dilihat publik, dilindungi RLS) |
| `SUPABASE_SERVICE_ROLE_KEY` | server saja | Jangan pernah dikirim ke klien |
| `ADMIN_PATH` | server/middleware | Link khusus admin, tanpa garis miring di depan |
| `NEXT_PUBLIC_SITE_URL` | klien + server | Alamat website, untuk SEO |

Simpan nilai asli di Cloudflare (dan `.env.local` untuk lokal, jangan di-commit). Sediakan `.env.example` tanpa nilai rahasia.

## 9. Deploy

1. Hubungkan repositori GitHub ke Cloudflare.
2. Isi variabel environment di Cloudflare.
3. Setiap push ke cabang utama memicu deploy otomatis.
4. Pasang domain dan pastikan HTTPS aktif.
5. Setelah deploy: uji `/admin` (harus 404), uji link khusus, uji login, uji ganti bahasa & tema, uji kirim rating/masukan, uji unggah foto.

## 10. Pemantauan dan Cadangan

- Pantau penggunaan paket Supabase dan Cloudflare.
- Ekspor konten ke JSON dari admin secara berkala.
- Aktifkan cadangan database Supabase sesuai paket yang dipakai.

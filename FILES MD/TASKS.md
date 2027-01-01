# Daftar Tugas: Website Kevin Hutomo Hardjoso

Kerjakan berurutan. Centang setelah selesai dan diuji. Rujukan: `PRD.md`, `ARCHITECTURE.md`, `DATABASE.md`, `website-kevin-brief.md`, `DESIGN.md`.

---

## Fase 0: Desain & Prototipe Visual (Selesai)

- [x] Susun `DESIGN.md` & `tailwind.config.js` (Obsidian Dark + Light toggle, tipografi `Jost`, `Instrument Sans`, `Source Code Pro`).
- [x] Bangun Component Kit (`badge`, `button`, `card`, `modal`, `tabs`, `typography`).
- [x] Bangun layar Desktop (`Home.html`, `About.html`) dan Mobile (`HomeMobile.html`, `AboutMobile.html`).
- [x] Terapkan efek interaksi: circular theme toggle, hidden-on-scroll glass navbar, mouse glow & kursor interaktif, wheel-scroll-x dengan blur latar di belakang kartu (Desktop), parallax hero, akordeon kompetensi, ticker berjalan.
- [x] Tambahkan form Rating, Kritik & Saran beserta akumulasi rata-rata bintang.
- [x] Sinkronkan tampilan & fitur Desktop ke Mobile dan hapus tombol Admin publik di footer.
- [x] Perbaiki visibilitas logo (`.kevin-brand-logo { filter: invert(1) !important; }`) dan teks kategori (`.text-secondary`) pada Light Mode di Desktop & Mobile (termasuk halaman Login).
- [x] Rapikan tata letak Mobile (`HomeMobile.html`): ubah `Layanan` & `Karya` menjadi *vertical stacked cards* dengan *sticky header* (`[data-stack-header]`), tambahkan bagian **Pengalaman** (4 kartu bertumpuk) & **Sertifikasi** (SPPI), serta tampilkan 8 ikon SVG pada **Perangkat Lunak**.
- [x] Perlebar kontainer Desktop (`Home.html`, `About.html`) menjadi `w-full max-w-[1680px]`, seragamkan seluruh *eyebrow* section menjadi `/KEVIN H.HARJOSO`, dan singkat merek header Mobile menjadi `KEVIN H. HARJOSO`.
- [x] Tambahkan tombol **Kembali ke Home** (`Back to Home`) di `About.html` & `AboutMobile.html`, serta tombol **Kembali ke Atas** (`Back to Top`) di footer `Home.html` (grid 3 kolom dengan hak cipta di tengah) & `HomeMobile.html`.
- [x] Bangun layar Login Admin Desktop (`Login.html`, `1280x608` / 9,5 kotak grid, `min(100vh, 608px)`, scroll terkunci) dan Mobile (`LoginMobile.html`, `390x884`) dengan kartu *expandable* animasi *spring*, logo mengambang, `IDENTIFY` & `SECURITY` dengan toggle kata sandi, tombol `Unlock Session` berkilau metalik, dan toggle tema melingkar tanpa navigasi publik.
- [x] Perbaiki pemusatan vertikal `Login.html` pada zoom 100% maupun zoom out serta rapikan border fokus input agar tidak terpotong atau bertumpuk.
- [x] Hilangkan tahun pada label lokasi Hero Desktop (`INDONESIA`).
- [x] Rapatkan jarak atas Hero `About.html` (`pt-gutter-lg pb-gutter-xl`) agar seimbang dengan `Home.html` dan `AboutMobile.html`.
- [x] Validasi visual & aksesibilitas dengan `design-checker` dan *headless browser screenshot* (0 error).
- [x] Bangun layar Welcome Intro terpisah untuk Desktop (`Welcome.html`, `1280x608`, `min(100vh, 608px)`) dan Mobile (`WelcomeMobile.html`, `390x884`, `min(100vh, 884px)`) mengikuti ukuran & titik tengah (`50% 50%`) layar Login: timeline GPU-composited kontinu di mana logo mengecil menjadi titik tetesan air sferis tampak atas (top-down Z-axis, `14px × 14px`), jatuh ke permukaan air obsidian gelap, memicu penyebaran gelap (`#0E0E0E`/`#141313`/`#1C1B1C`) + 3 cincin riak air konsentris, dan membuka halaman utama via `liquidReveal` (`clip-path: circle`), lengkap dengan tombol **Replay Intro**, klik untuk lewati, dan dukungan `prefers-reduced-motion`.
- [x] Bangun layar Admin Dashboard Desktop (`AdminDashboard.html`) & Mobile (`AdminDashboardMobile.html`) dengan 13 tampilan navigasi interaktif (`dashboard`, `hero`, `services`, `projects`, `experience`, `certifications`, `tools`, `contact`, `traffic`, `feedback`, `clicks`, `media`, `settings`), modal CRUD (`Tambah`, `Edit` dengan prefill, `Hapus`, status `Tayang/Draf`), unggah file preview `.html`/gambar pada **Projects**, input **Link Website / Live Demo** & **Link Repositori GitHub**, serta input URL/email untuk seluruh **Contact Links**.
- [x] Hapus modal preview proyek (`#project-preview-modal`) beserta `PROJECT_PREVIEW_DATA` dan pemicu *Klik untuk Preview* pada `Home.html` & `HomeMobile.html` sesuai permintaan pengguna.
- [x] Hapus kode modal admin lama (`#admin-modal`) yang tidak terpakai serta `min-h-screen` pada pembungkus luar `Home.html` (`1280x6585`) & `HomeMobile.html` (`390x7596`) dan kunci tinggi frame (`autoHeight=false`) di seluruh layar (`Home`, `HomeMobile`, `About`, `AboutMobile`, `AdminDashboard`, `AdminDashboardMobile`) agar halaman berakhir tepat di `<footer>` tanpa bar kosong di bawahnya.
- [x] Ganti interaksi klik kartu karya di `Home.html` & `HomeMobile.html` dengan **Popup Viewer** (`#project-viewer-modal`): mode **Mini Browser** (alamat URL terkonfigurasi di Admin, tombol muat ulang, buka tab baru, & live preview `<iframe sandbox>`) untuk karya HTML/web, serta mode **Slide Gambar** (prev/next, indikator titik, penghitung) untuk karya berbasis gambar, sementara permukaan kartu tetap bersih.

## Fase 1: Persiapan & Inisialisasi Proyek Next.js (Dari Awal)

- [x] **Tampilkan rencana struktur proyek dan tunggu persetujuan Kevin** sebelum memulai inisialisasi kode.
- [x] Inisialisasi proyek Next.js baru (App Router, TypeScript, Tailwind CSS) dan terapkan token `DESIGN.md`.
- [x] Putuskan opsi trafik (A, B, atau gabungan) dan cara deploy Next.js di Cloudflare.
- [ ] Siapkan akun/proyek: Supabase, Cloudflare, repositori GitHub.
- [x] Buat `.env.example` dan pastikan `.env.local` masuk `.gitignore`.

## Fase 2: Database

- [ ] Jalankan SQL `DATABASE.md` bagian 1 sampai 5 (termasuk tabel `feedbacks` dan fungsi `feedback_summary()`).
- [ ] Buat akun Kevin, matikan pendaftaran publik, isi `admin_users`.
- [ ] Buat `seed.sql` dari brief bagian 5 dan jalankan.
- [ ] Uji RLS: tanpa login hanya bisa membaca item tayang, mengirim feedback, dan membaca `feedback_summary()`; tidak bisa membaca pesan feedback atau data trafik.

## Fase 3: Website Publik & Feedback

- [x] Hubungkan halaman utama (`/`) dan `/about` ke Supabase sesuai desain di `Home.html`, `About.html`, `HomeMobile.html`, `AboutMobile.html`.
- [x] Tombol bahasa ID / EN dengan fallback bila salah satu bahasa kosong.
- [x] Terapkan mode Gelap / Terang (`DESIGN.md`) dan semua efek gerak responsif, termasuk urutan pembuka Welcome Intro (tetesan air tampak atas -> riak gelap -> `liquidReveal`) sesuai `Welcome.html` dan `WelcomeMobile.html`.
- [x] Hubungkan form Rating, Kritik & Saran ke `POST /api/feedback` dan tampilkan rata-rata bintang dari `feedback_summary()`.
- [x] Hubungkan klik kartu karya ke **Popup Viewer** (`#project-viewer-modal`): mode **Mini Browser** (membaca `demo_url` / `preview_file_url` dari Supabase ke `<iframe sandbox>` dengan address bar, reload, dan buka tab baru) saat `preview_type = 'html'`, serta mode **Slide Gambar** (membaca `preview_images` dari Supabase) saat `preview_type = 'image'`.
- [ ] Ganti placeholder 16:9 pada kartu proyek dengan screenshot asli masing-masing website.
- [x] SEO: judul, deskripsi, Open Graph per bahasa.

## Fase 4: Link Khusus dan Login Admin

- [x] Middleware: rewrite `ADMIN_PATH` ke halaman admin internal; `/admin` biasa = 404.
- [x] Header `noindex, nofollow` untuk semua halaman admin.
- [x] Halaman login (Supabase Auth) di bawah link khusus sesuai desain `Login.html` dan `LoginMobile.html`.
- [x] Cek sesi + `is_admin()` di layout admin dan setiap aksi tulis.
- [x] Pastikan tidak ada tombol atau tautan ke admin di website publik (termasuk footer), di `robots.txt`, maupun di sitemap.

## Fase 5: Pengelolaan Konten, Feedback & Media

- [x] Edit Hero, About, Tools, Layanan, Karya, Pengalaman, Sertifikasi, Kontak (kolom ID & EN berdampingan).
- [x] Halaman `/admin/feedback`: baca daftar rating, kritik & saran, filter per kategori (`Saran`, `Kritik`, `Pujian`), tandai sudah dibaca.
- [x] Tandai karya `needs_confirmation` (`TURNAMENPUBGV2`) di tampilan admin.
- [x] Halaman Media: unggah, ganti, hapus foto (JPG, PNG, WebP) dengan `alt_id` & `alt_en`.

## Fase 6: Trafik & Peluncuran

- [x] Pasang Cloudflare Web Analytics (opsi A) dan/atau `POST /api/track` (opsi B).
- [x] Dashboard trafik: kunjungan harian, halaman populer, sumber, perangkat, negara, klik tombol kontak & karya.
- [x] Header keamanan (CSP, X-Frame-Options, Referrer-Policy) dan pembatasan laju untuk `/api/track`, `/api/feedback`, dan login.
- [ ] Deploy ke Cloudflare, pasang domain & HTTPS, lalu konfirmasi deskripsi `TURNAMENPUBGV2` dengan Kevin.

# AGENTS.md: Aturan Kerja untuk Coding Agent

Baca berkas ini lebih dulu sebelum mengerjakan apa pun di proyek Website Kevin Hutomo Hardjoso.

## Urutan Membaca & Berkas Rujukan

Ikuti urutan ini saat memulai proyek dari awal di aplikasi coding:
1. **`AGENTS.md`** — Aturan wajib, batasan keamanan, dan checklist selesai.
2. **`PRD.md`** — Tujuan, fitur publik & admin, sistem rating/kritik/saran, dan kebutuhan fungsional.
3. **`ARCHITECTURE.md`** — Stack Next.js App Router, struktur folder, link khusus admin (`ADMIN_PATH`), i18n, keamanan, dan deploy Cloudflare.
4. **`DATABASE.md`** — Skema Supabase SQL (tabel, RLS, Storage `media`, fungsi `feedback_summary()` & trafik) dijalankan berurutan dari Bagian 1 sampai 5.
5. **`TASKS.md`** — Urutan pengerjaan langkah demi langkah (Fase 1 sampai Fase 6; Fase 0 adalah prototipe visual yang sudah selesai).
6. **`website-kevin-brief.md`** — Konten ID/EN resmi, daftar layanan, karya, tools, pengalaman, sertifikasi, dan kontak.
7. **`DESIGN.md`**, `tailwind.config.js`, `components/*.html`, & `screens/*` — Semua keputusan visual (tema Obsidian Dark & Light toggle, warna, tipografi, efek gerak, dan layout final Desktop & Mobile).

## Aturan Wajib

### Konten
1. Pakai teks di `website-kevin-brief.md` bagian 5 apa adanya.
2. **Jangan menambah** testimoni, angka fiktif, klien, atau pengalaman di luar brief.
3. Jangan membuat foto profil tiruan. Gunakan aset foto/logo resmi yang diunggah Kevin (`kevin-cutiut-24f5f1.png`, `kevin-logo-60d9f4.png`) atau lewat admin Media.
4. Teks yang tampil di website publik harus berasal dari database, bukan ditulis permanen di kode.
5. Setiap teks punya versi ID dan EN. Website publik punya tombol bahasa ID / EN.
6. Judul proyek/repositori yang tampil di UI harus diformat bersih dengan huruf kapital dan tanpa karakter pemisah mentah (`_`, `-`, `*`).

### Proses
7. Proyek dibangun dari awal dengan **Next.js (App Router), TypeScript, dan Tailwind CSS**. **Tampilkan rencana struktur awal lebih dulu** dan tunggu persetujuan Kevin sebelum mulai menulis kode.
8. Kerjakan sesuai urutan `TASKS.md`. Satu fase selesai dan diuji sebelum lanjut.
9. Jika ada yang tidak jelas atau bertentangan antar berkas, tanyakan; jangan menebak.
10. Semua keputusan visual, palet warna, tipografi (`Jost`, `Instrument Sans`, `Source Code Pro`), lebar kontainer (`max-w-[1680px]` di desktop), *eyebrow* `/KEVIN H.HARJOSO`, dan efek interaksi (Welcome Intro tetesan air tampak atas -> riak gelap -> `liquidReveal` pada `Welcome.html` / `WelcomeMobile.html`, theme toggle melingkar, blur latar kartu saat scroll horizontal di desktop, *vertical stacked cards* dengan *sticky header* di mobile, kursor interaktif, glow mengikuti mouse, serta kartu login *expandable* animasi *spring* pada `Login.html` / `LoginMobile.html`) mengikuti `DESIGN.md`.

### Admin dan Keamanan
11. Admin dibuka **hanya lewat link khusus** (`ADMIN_PATH`). **Tidak boleh ada tombol, menu, atau tautan login admin di website publik (termasuk footer).**
12. `/admin` biasa harus menampilkan 404.
13. Link admin tidak boleh muncul di `robots.txt`, sitemap, kode klien, README, atau repositori publik. Gunakan header `noindex, nofollow`.
14. Link khusus hanya lapisan tambahan. Wajib tetap ada login Supabase Auth, cek `is_admin()`, dan RLS di semua tabel.
15. `SUPABASE_SERVICE_ROLE_KEY` hanya di server. Jangan pernah dikirim ke klien atau di-commit.
16. Jangan memakai `NEXT_PUBLIC_*` untuk menyimpan link admin.
17. Pendaftaran publik di Supabase Auth harus dimatikan.
18. Validasi semua input dan unggahan di server (jenis file, ukuran, panjang teks, URL), termasuk input form **Rating, Kritik & Saran** (rating 1–5, kategori, panjang pesan, rate limit).
19. Trafik dicatat tanpa data pribadi (tanpa IP mentah).

### Kode
20. TypeScript, tanpa `any` kecuali terpaksa dan diberi komentar alasan.
21. Komponen kecil dan mudah dibaca; hindari duplikasi antara tampilan desktop dan mobile.
22. Nama berkas, tabel, dan kolom mengikuti `DATABASE.md`.
23. Setiap perubahan skema database dicatat sebagai berkas migrasi SQL, bukan hanya diubah lewat dashboard.
24. Sediakan `.env.example`; jangan commit `.env.local`.
25. Pesan commit singkat dan jelas, satu perubahan per commit.

## Pemeriksaan Sebelum Menyatakan Selesai

- [ ] Teks sesuai brief, tanpa tambahan fiktif; judul proyek kapital dan bebas simbol `_ - *`; *eyebrow* section memakai `/KEVIN H.HARJOSO`.
- [ ] Kedua bahasa (ID / EN) dan mode tema (Obsidian Dark / Light) berfungsi tanpa teks kosong atau masalah kontras.
- [ ] `/admin` = 404; link khusus membuka login (`Login.html` / `LoginMobile.html`); tidak ada tombol admin di website publik; tanpa login tidak bisa mengubah data.
- [ ] Pengunjung bisa mengirim rating (1–5), kritik, atau saran; rata-rata bintang terakumulasi otomatis dan hanya admin yang bisa membaca/mengelola daftar masukan lengkap di `/admin/feedback`.
- [ ] Pengunjung tidak bisa membaca data trafik (`page_views`, `click_events`).
- [ ] Tidak ada rahasia di kode klien atau repositori.
- [ ] Tampilan HP (`HomeMobile` dengan *stacked cards* Layanan/Karya/Pengalaman, Popup Viewer, Sertifikasi, ikon SVG Perangkat Lunak, tombol **Kembali ke Atas**; `AboutMobile` dengan tombol **Kembali ke Home**; `WelcomeMobile` `390x884`; `LoginMobile`; `AdminDashboardMobile`) dan desktop (`Home` dengan `max-w-[1680px]`, Popup Viewer & footer 3 kolom; `About` dengan tombol **Kembali ke Home**; `Welcome` `1280x608`; `Login` `1280x608` tanpa scroll; `AdminDashboard`) tersinkronisasi, tidak menyisakan ruang/bar kosong di bawah `<footer>`, dan sudah diuji.
- [ ] Item yang masih perlu konfirmasi (deskripsi `TURNAMENPUBGV2`) ditandai `needs_confirmation`, bukan diubah sendiri.

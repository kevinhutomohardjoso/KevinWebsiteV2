# PRD: Website Kevin Hutomo Hardjoso

Versi 1.2 · Konten lengkap ada di `website-kevin-brief-428f94.md` · Desain ada di `DESIGN.md`

---

## 1. Latar Belakang

Kevin adalah freelancer administrasi, data, dan operasional. Ia membutuhkan website portofolio modern dengan tampilan Obsidian Dark & Light mode untuk menampilkan layanan, karya, kompetensi, pengalaman, sertifikasi, repositori GitHub, perangkat lunak, dan kontak, sekaligus menerima rating, kritik, dan saran dari pengunjung. Kevin juga ingin mengelola isi website sendiri tanpa mengubah kode.

## 2. Tujuan

1. Calon klien memahami apa yang ditawarkan Kevin dalam beberapa detik, lalu menghubunginya (WhatsApp, Email, Telegram).
2. Pengunjung dapat memberikan **rating bintang (1–5), kritik, dan saran** secara langsung, dengan akumulasi rata-rata bintang tampil transparan dan isi masukan terbaca di panel admin.
3. Kevin bisa mengubah teks, foto, dan urutan konten sendiri lewat panel admin rahasia (`ADMIN_PATH`).
4. Kevin bisa melihat berapa orang mengunjungi website dan tombol mana yang diklik.
5. Website tersedia dalam bahasa Indonesia dan Inggris, serta nyaman di desktop maupun mobile.

## 3. Bukan Tujuan (Out of Scope)

- Blog, toko online, atau pembayaran.
- Banyak akun admin atau sistem peran (hanya satu admin: Kevin).
- Chat langsung (live chat) di website. Kontak tetap lewat tautan WhatsApp, Email, dan Telegram.
- Testimoni fiktif, angka klien palsu, atau pengalaman tambahan yang tidak ada di brief.
- Tombol, menu, atau tautan login admin di website publik (termasuk footer). Admin hanya dibuka lewat link khusus.

## 4. Pengguna

| Pengguna | Kebutuhan |
|---|---|
| **Calon klien / pengunjung** | Cepat paham layanan Kevin, melihat bukti karya & kompetensi, memberi rating/masukan, dan mudah menghubungi |
| **Kevin (admin)** | Mengubah isi, mengganti foto, membaca rating/kritik/saran, dan memantau trafik dengan mudah, termasuk dari HP |

## 5. Cerita Pengguna

### Pengunjung
- Sebagai pengunjung, saya ingin berpindah bahasa ID / EN dan mode tema Gelap / Terang dengan halus.
- Sebagai pengunjung, saya ingin melihat layanan (6 bidang), karya (dengan filter `SEMUA / WEB`), dan pengalaman (4 peran) dengan nyaman—lintasan geser horizontal di desktop dan kartu bertumpuk vertikal (*stacked cards*) di HP.
- Sebagai pengunjung, saya ingin membuka akordeon kompetensi untuk memahami detail keahlian administrasi dan operasional Kevin.
- Sebagai pengunjung, saya ingin memberikan rating bintang, kritik, atau saran serta melihat rata-rata rating keseluruhan.
- Sebagai pengunjung, saya ingin langsung menghubungi Kevin lewat WhatsApp, Email, atau Telegram, berpindah ke halaman `/about` (dengan tombol **Kembali ke Home**), serta kembali ke atas halaman lewat tombol **Kembali ke Atas** di footer.

### Admin
- Sebagai admin, saya ingin masuk dengan aman lewat link khusus (`ADMIN_PATH`) agar hanya saya yang bisa mengakses panel admin.
- Sebagai admin, saya ingin mengubah teks ID dan EN di setiap bagian tanpa menyentuh kode.
- Sebagai admin, saya ingin menambah, mengubah, menghapus, dan mengurutkan karya, layanan, tools, dan pengalaman.
- Sebagai admin, saya ingin membaca dan memfilter daftar rating, kritik, dan saran dari pengunjung serta melihat rata-rata bintangnya.
- Sebagai admin, saya ingin mengunggah foto dan memantau statistik kunjungan serta klik tombol kontak.

## 6. Kebutuhan Fungsional

### Website publik

| ID | Kebutuhan | Prioritas |
|---|---|---|
| FP-01 | Halaman utama satu halaman panjang: Pembuka (Hero + Cutout + status ketersediaan & label `INDONESIA` tanpa tahun), Ticker Berjalan, Layanan, Karya (filter `SEMUA / WEB`), Kompetensi (akordeon), Pengalaman, Sertifikasi, Repositori GitHub, Perangkat Lunak (8 ikon SVG), Rating/Kritik/Saran, Kontak, dan Footer dengan hak cipta di tengah + tombol **Kembali ke Atas** | Wajib |
| FP-02 | Halaman `/about` terpisah berisi tombol **Kembali ke Home**, profil, watermark logo, bio, dan daftar Perangkat Lunak (8 tools) | Wajib |
| FP-03 | Tombol bahasa ID / EN dan tombol ganti tema Gelap / Terang (animasi melingkar); pilihan diingat di perangkat pengunjung | Wajib |
| FP-04 | Semua teks diambil dari database, bukan tertulis di kode; judul proyek diformat kapital dan bebas simbol `_ - *`; seluruh *eyebrow* bagian memakai `/KEVIN H.HARJOSO` | Wajib |
| FP-05 | Hanya item berstatus "tayang" yang muncul | Wajib |
| FP-06 | Tombol Hubungi Saya mengarah ke bagian Kontak; Lihat Karya mengarah ke bagian Karya | Wajib |
| FP-07 | Kartu karya tampil bersih (pratinjau 16:9, judul bersih, deskripsi ringkas); saat diklik membuka **Popup Viewer** (`#project-viewer-modal`): mode **Mini Browser** (alamat URL terkonfigurasi di Admin, tombol muat ulang, buka tab baru, & live preview `<iframe sandbox>`) untuk karya HTML/web, atau mode **Slide Gambar** (prev/next, indikator titik, penghitung) untuk karya berbasis gambar, serta tautan GitHub jika tersedia | Wajib |
| FP-08 | Tautan kontak: WhatsApp, Email, Telegram, GitHub, Instagram, YouTube | Wajib |
| FP-09 | Form Rating (1–5 bintang), Kritik & Saran beserta tampilan akumulasi rata-rata bintang | Wajib |
| FP-10 | Tampilan tersinkronisasi dan nyaman di HP (`390px`, kartu bertumpuk vertikal + *sticky header*, merek header `KEVIN H. HARJOSO`) dan desktop (`max-w-[1680px]`) | Wajib |
| FP-11 | Pencatatan kunjungan halaman dan klik tombol kontak/karya | Penting |
| FP-12 | Welcome Intro terpisah (`Welcome.html` `1280x608` & `WelcomeMobile.html` `390x884`, mengikuti ukuran & titik tengah `50% 50%` halaman Login): logo mengecil menjadi titik tetesan air tampak atas (top-down Z-axis), jatuh ke permukaan air obsidian gelap, menyebarkan 3 riak air konsentris & membuka halaman utama via `liquidReveal`, dilengkapi tombol **Replay Intro**, klik untuk lewati, dan dukungan `prefers-reduced-motion` | Penting |

### Panel admin

| ID | Kebutuhan | Prioritas |
|---|---|---|
| FA-01 | Login (`IDENTIFY` + `SECURITY` dengan toggle lihat kata sandi), dibuka lewat **link khusus** (rahasia) dengan kartu *expandable* (`WELLCOME BACK, KEVIN H. HARDJOSO`), tombol `Unlock Session`, bantuan `Lost credentials?`, dan toggle tema melingkar tanpa tombol/tautan publik. Alamat `/admin` biasa menampilkan 404 | Wajib |
| FA-02 | Edit Hero, About, Tools & Stack, Layanan, Karya (termasuk **Link Website / Live Demo** & **Link Repositori GitHub**), Pengalaman, Sertifikasi, dan Kontak (input URL/email per saluran) | Wajib |
| FA-03 | Tambah, **Edit** (modal terisi otomatis), **Hapus**, dan urutkan item di setiap daftar konten | Wajib |
| FA-04 | Status Tayang / Draf per item | Wajib |
| FA-05 | Unggah, ganti, dan hapus foto/media (JPG, PNG, WebP) dengan `alt_id`/`alt_en`, serta unggah file preview `.html`/multi-gambar (`preview_images`) untuk karya yang otomatis ditampilkan oleh Popup Viewer (Mini Browser / Slide Gambar) | Wajib |
| FA-06 | Halaman Masukan (`feedback`): baca daftar rating, kritik, dan saran, filter per kategori, dan pantau rata-rata bintang | Wajib |
| FA-07 | Dashboard trafik (`AdminDashboard.html` & `AdminDashboardMobile.html`): kunjungan harian/mingguan/bulanan, halaman populer, sumber, perangkat, negara, dan click events | Wajib |
| FA-08 | Pratinjau sebelum tayang & pengaturan SEO | Penting |
| FA-09 | Ekspor konten ke JSON sebagai cadangan | Opsional |

## 7. Kebutuhan Non-Fungsional

- **Keamanan:** hanya admin yang bisa menulis data konten atau membaca daftar masukan/trafik; RLS aktif di semua tabel; kunci rahasia tidak ada di kode klien; `/admin` tidak diindeks mesin pencari.
- **Performa:** halaman publik cepat dimuat di HP; animasi GPU-friendly (`transform`, `backdrop-filter`) dan menghormati `prefers-reduced-motion`.
- **Aksesibilitas:** teks alternatif pada foto, kontras teks memenuhi standar di mode Gelap maupun Terang, fokus keyboard terlihat jelas.
- **Privasi:** trafik dicatat tanpa data pribadi pengunjung (tanpa IP mentah).
- **Bahasa:** setiap teks punya versi ID dan EN; jika salah satu kosong, tampilkan bahasa lain, jangan kosong.

## 8. Aturan Konten

- Konten awal memakai teks di `website-kevin-brief.md` bagian 5 tanpa menambah testimoni atau pengalaman fiktif.
- Deskripsi `TURNAMENPUBGV2` masih perlu dikonfirmasi; tandai di UI & admin dengan `needs_confirmation`.

## 9. Ukuran Keberhasilan

- Kevin dapat mengubah semua teks, foto, dan membaca rating/kritik/saran sendiri lewat panel admin rahasia.
- Rata-rata bintang rating terakumulasi otomatis dari seluruh masukan.
- Klik tombol kontak tercatat dan terlihat di dashboard.
- Website lolos pemeriksaan visual dan fungsional di HP dan desktop dalam kedua bahasa dan kedua tema.

## 10. Asumsi dan Risiko

| Hal | Catatan |
|---|---|
| Proyek dibangun dari awal (Next.js) | Inisialisasi proyek Next.js baru dengan App Router, TypeScript, dan Tailwind CSS; tampilkan rencana struktur awal lebih dulu |
| Nomor telepon dan email tampil publik | Berisiko spam; Kevin sudah memilih menampilkannya di konten |
| Spam pada form Rating/Kritik/Saran & trafik | Terapkan validasi server dan pembatasan laju (rate limit) di Cloudflare |
| Link khusus hanya lapisan tambahan | Pengaman utamanya tetap login Supabase Auth dan RLS; jangan taruh link di UI publik atau repositori |

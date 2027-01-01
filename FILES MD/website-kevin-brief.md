# Brief Website: Kevin Hutomo Hardjoso

Dokumen ini berisi **konten** dan **rencana teknis** website. Bagian desain (tema Obsidian Dark & Light toggle, warna, tipografi, efek gerak) ada di file `DESIGN.md` terpisah.

---

## 1. Ringkasan Proyek

Satu website dengan dua bagian:

| Bagian | Pengguna | Fungsi |
|---|---|---|
| **Website publik** | Pengunjung | Melihat profil, layanan, karya, kompetensi, pengalaman, sertifikasi, repositori GitHub, perangkat lunak, kontak, serta mengirim rating, kritik & saran |
| **Panel admin** (dibuka lewat link khusus) | Kevin saja | Mengubah isi website, mengganti foto, membaca rating/kritik/saran, dan memantau trafik |

### Stack

- **Database, Auth, Storage:** Supabase
- **Deploy:** Cloudflare
- **Framework:** jika memperbarui website lama (Next.js), pertahankan Next.js dan **tampilkan rencana perubahan terlebih dahulu** sebelum mengerjakan.
- **Tools pembangun:** Antigravity

---

## 2. Aturan Umum

- Pakai teks di bagian Konten (bagian 5) apa adanya.
- **Jangan menambah** testimoni fiktif, angka klien, atau pengalaman di luar brief.
- Sediakan **tombol bahasa ID / EN** dan **tombol ganti tema Gelap / Terang** di website publik.
- Halaman utama berupa satu halaman panjang dengan urutan: **Pembuka, Ticker Berjalan, Layanan, Karya, Kompetensi, Pengalaman & Sertifikasi, Repositori GitHub, Perangkat Lunak, Rating/Kritik/Saran, Kontak**.
- **"About me"** dibuka di halaman terpisah (`/about`).
- Semua teks yang tampil di website publik harus berasal dari database, bukan ditulis permanen di kode, supaya bisa diubah lewat admin.
- Judul proyek dan repositori di UI diformat kapital dan bersih tanpa karakter `_`, `-`, `*`.
- Seluruh *eyebrow* section di halaman utama dan `/about` (Desktop & Mobile) memakai `/KEVIN H.HARJOSO`; merek header Mobile disingkat `KEVIN H. HARJOSO`.

---

## 3. Struktur Halaman

### Website publik

| Rute | Isi |
|---|---|
| `Welcome` (intro `/`) | Urutan pembuka terpisah (`Welcome.html` `1280x608` & `WelcomeMobile.html` `390x884`, ukuran & titik tengah `50% 50%` mengacu ke Login): logo mengecil menjadi tetesan air tampak atas (top-down Z-axis), jatuh ke permukaan air gelap, menyebarkan 3 riak air konsentris & membuka halaman utama, dengan tombol **Replay Intro** |
| `/` | Pembuka, Ticker, Layanan (6; *stacked cards* di Mobile), Karya (4, filter `SEMUA / WEB`; *stacked cards* di Mobile), Pengalaman (4; *stacked cards* di Mobile) & Sertifikasi (SPPI), Kompetensi (akordeon), Repositori GitHub (4), Perangkat Lunak (8 dengan ikon SVG), Rating/Kritik/Saran, Kontak, Footer (Desktop: grid 3 kolom hak cipta di tengah + tombol **Kembali ke Atas**; Mobile: hak cipta + tombol **Kembali ke Atas**) |
| `/about` | Tombol **Kembali ke Home**, foto dengan watermark logo, lokasi/bidang/status, About me, dan daftar Perangkat Lunak (8) |

### Panel admin

Panel admin dibuka lewat **link khusus** yang rahasia, **tidak ada tombol atau tautan login di website publik (termasuk footer)**. Link disimpan di variabel `ADMIN_PATH` (contoh bentuk: `/kv-panel-xxxxxx`). Dalam tabel di bawah, `/admin` berarti `/<ADMIN_PATH>`. Alamat `/admin` yang sebenarnya menampilkan 404.

| Rute | Fungsi |
|---|---|
| `/admin/login` | Masuk admin (kartu *expandable* `WELLCOME BACK, KEVIN H. HARDJOSO`, `IDENTIFY` / `SECURITY`, `Unlock Session`, tanpa navigasi publik) |
| `/admin` | Ringkasan dan statistik singkat trafik |
| `/admin/hero` | Ubah teks pembuka dan label tombol |
| `/admin/about` | Ubah teks About me, foto profil, daftar tools |
| `/admin/services` | Tambah, ubah, hapus, urutkan layanan |
| `/admin/projects` | Tambah, ubah, hapus, urutkan karya; ganti foto/thumbnail |
| `/admin/experience` | Tambah, ubah, hapus, urutkan pengalaman |
| `/admin/certifications` | Kelola sertifikasi |
| `/admin/feedback` | Baca rating, kritik, dan saran pengunjung + pantau rata-rata bintang |
| `/admin/contact` | Ubah teks ajakan dan tautan kontak |
| `/admin/media` | Pustaka foto: unggah, ganti, hapus |
| `/admin/traffic` | Pantau trafik website |

---

## 4. Fitur Panel Admin & Feedback

### 4.1 Ubah isi website
- Form untuk setiap bagian dengan kolom **ID** dan **EN** berdampingan.
- Tombol **Simpan** dan **Pratinjau** sebelum tayang.
- Status **Tayang / Draf** untuk setiap item (karya, pengalaman, layanan).

### 4.2 Rating, Kritik & Saran
- Pengunjung memilih bintang `1–5`, mengisi nama (opsional/Anonim), memilih kategori (`Saran`, `Kritik`, `Pujian`), dan menulis pesan.
- Website publik menampilkan akumulasi rata-rata bintang (misal `4.7 / 5.0` dari total ulasan).
- Daftar pesan lengkap hanya dapat dibaca dan dikelola oleh Kevin di `/admin/feedback`.

### 4.3 Ganti foto & Pantau trafik
- Unggah gambar (JPG, PNG, WebP) ke Supabase Storage bucket `media` dengan `alt_id` / `alt_en`.
- Pantau kunjungan harian/mingguan/bulanan, halaman populer, sumber, perangkat, negara, dan klik tombol kontak/karya.

---

## 5. Konten Website

> Salin teks di bagian ini ke database sebagai data awal (seed). Jangan menambah testimoni atau pengalaman fiktif.

### 5.1 Pembuka / Hero

**ID**
Kevin Hutomo Hardjoso
Freelancer Administrasi, Data & Operasional
Saya membantu merapikan data, laporan, dan administrasi agar pekerjaan harian lebih teratur.
Tombol: Hubungi Saya · Lihat Karya
Status & Lokasi: TERSEDIA UNTUK PROYEK · INDONESIA (tanpa tahun)

**EN**
Kevin Hutomo Hardjoso
Administration, Data & Operations Freelancer
I help organize data, reports, and admin work so daily operations run in order.
Buttons: Contact Me · View My Work
Status & Location: AVAILABLE FOR PROJECTS · INDONESIA (without year)

### 5.2 About me (halaman `/about`)

**ID**
Saya berpengalaman di bidang administrasi, pengolahan data, dan operasional. Di FIFGROUP (2021–2025), saya mengerjakan rekapitulasi data dan laporan harian, lalu mengoordinasikan tim remedial dan menyusun rencana kerja. Sebelumnya saya bekerja di bagian penjualan Coca-Cola Amatil Indonesia. Sejak Mei 2025 saya menjalankan layanan driver online dan delivery secara mandiri.

Di luar administrasi, saya juga membuat website dan memakai Adobe Illustrator serta CorelDraw.

**EN**
My background is in administration, data processing, and operations. At FIFGROUP (2021–2025), I handled data recaps and daily reports, then went on to coordinate a remedial team and prepare work plans. Before that, I worked in sales at Coca-Cola Amatil Indonesia. Since May 2025, I have been working independently as an online driver and delivery provider.

Beyond admin work, I also build websites and use Adobe Illustrator and CorelDraw.

**Perangkat Lunak / Tools (8 item):**
- *Data, Dokumen & Formulir:* Microsoft Excel (Rekapitulasi Data), Microsoft Word (Dokumentasi), Google Sheets (Pelaporan Data), Google Forms (Survei Data)
- *Desain, Web & Pengembangan:* Adobe Illustrator (Desain Vektor), CorelDRAW (Desain Grafis), Vercel (Hosting Web), Antigravity (AI Agentic Dev)

### 5.3 Layanan / Services (6 item)

| ID | EN |
|---|---|
| **Admin / Virtual Assistant**: membantu tugas administrasi, pencatatan, dan pengelolaan dokumen. | **Admin / Virtual Assistant**: support with administrative tasks, record keeping, and documents. |
| **Laporan & Dashboard**: menyusun laporan harian atau bulanan dan ringkasan data di Excel atau Google Sheets. | **Reports & Dashboards**: daily or monthly reports and data summaries in Excel or Google Sheets. |
| **Input & Pengolahan Data**: memasukkan, merapikan, dan merekap data. | **Data Entry & Processing**: entering, cleaning, and summarizing data. |
| **Desain Grafis & Logo**: membuat desain visual, poster, konten media sosial, dan identitas logo yang bersih. | **Graphic & Logo Design**: creating visual designs, posters, social media content, and clean logo identities. |
| **Pembuatan Website**: membangun website portofolio, landing page, atau katalog produk yang responsif. | **Website Development**: building responsive portfolio websites, landing pages, or product catalogs. |
| **Layanan Antar Jemput (Car)**: layanan antar jemput penumpang atau pengiriman paket dengan mobil secara tepat waktu. | **Car Pick-up & Delivery**: punctual passenger pick-up and package delivery service by car. |

### 5.4 Karya / Projects (4 item)

**WEBSITE RT V3**
- ID: Website untuk mendigitalisasi program dan aktivitas warga serta pengurus RT.
- EN: A website that brings neighborhood (RT) programs and activities online for residents and committee members.
- Demo: https://webb-rt-v3.vercel.app
- Kode: https://github.com/kevinhutomohardjoso/Website_RT_v3

**WEBSITE FAHMI MITSUBISHI**
- ID: Website katalog dan promosi mobil dealer dengan panel admin (Vite, React, Tailwind CSS, Supabase).
- EN: A car dealer catalog and promotion website with an admin panel (Vite, React, Tailwind CSS, Supabase).
- Kode: https://github.com/kevinhutomohardjoso/Website_Fahmi-_Mitsubishi

**TURNAMENPUBGV2** *(perlu konfirmasi)*
- ID: Website untuk turnamen PUBG.
- EN: A website for a PUBG tournament.
- Demo: https://turnamen-pubg-v2.vercel.app
- Kode: https://github.com/kevinhutomohardjoso/turnamenPubgV2

**WEBSITE PERSONAL KEVIN**
- ID: Website portofolio pribadi berbasis Next.js, TypeScript, dan Tailwind CSS dengan tema Light/Dark AMOLED.
- EN: Personal portfolio website built with Next.js, TypeScript, and Tailwind CSS featuring Light/Dark AMOLED theme.
- Kode: https://github.com/kevinhutomohardjoso/Website_Personal_Kevin

### 5.5 Pengalaman / Experience

#### Driver Online & Delivery
Mei 2025 – Sekarang / May 2025 – Present
- **ID:** Memberikan layanan transportasi dan pengiriman barang dengan mengutamakan ketepatan waktu; mengelola aktivitas operasional harian secara mandiri; memastikan pesanan dan kebutuhan pelanggan ditangani sesuai instruksi; menjaga komunikasi dan kualitas pelayanan kepada pelanggan.
- **EN:** Provide transportation and delivery services with a focus on punctuality; manage daily operations independently; ensure orders and customer needs are handled as instructed; maintain customer communication and service quality.

#### Coordinator Remedial (Operation) / Remedial Coordinator (Operations)
PT Federal International Finance (FIFGROUP) · Januari 2024 – April 2025 / January 2024 – April 2025
- **ID:** Menyusun strategi dan rencana kerja (Grand Design) untuk mendukung target penagihan; mengoordinasikan, mendelegasikan, dan memonitor tugas tim dalam menangani konsumen dengan keterlambatan pembayaran hingga 3 bulan; mengevaluasi aktivitas penagihan; menyusun laporan perkembangan harian dan bulanan.
- **EN:** Prepared strategies and work plans (Grand Design) to support collection targets; coordinated, delegated, and monitored team tasks for customers with payments up to 3 months overdue; evaluated collection activities; prepared daily and monthly progress reports.

#### Admin & Remedial Office Collector
PT Federal International Finance (FIFGROUP) · Agustus 2021 – Januari 2024 / August 2021 – January 2024
- **ID:** Merekap dan mengolah data untuk kebutuhan operasional; membantu menganalisis data sebagai bahan evaluasi dan pengambilan keputusan; menangani kebutuhan dan pertanyaan konsumen langsung di kantor; menyusun dan memperbarui Daily Report; melaksanakan administrasi dan penagihan kepada konsumen.
- **EN:** Compiled and processed data for operational needs; helped analyze data for evaluation and decision making; handled customer requests and questions at the office; prepared and updated daily reports; carried out administration and collection work.

#### MD & Sales TO
PT Coca-Cola Amatil Indonesia · Oktober 2020 – Agustus 2021 / October 2020 – August 2021
- **ID:** Menjual dan menawarkan produk kepada konsumen; menata display produk agar rapi dan menarik; memeriksa ketersediaan, kondisi, dan tanggal kedaluwarsa produk; memastikan kelengkapan barang dan melaporkan kondisi produk; mengelola permintaan dan pencatatan pesanan konsumen.
- **EN:** Sold and offered products to customers; arranged product displays to keep them neat and appealing; checked product availability, condition, and expiry dates; ensured stock completeness and reported product conditions; managed customer requests and order records.

### 5.6 Sertifikasi / Certification

- SPPI: Sertifikasi Profesi Pembiayaan Indonesia (Tersertifikasi / Certified)

### 5.7 Kontak / Contact

**ID:** Ada data atau administrasi yang perlu dirapikan? Silakan hubungi saya.
**EN:** Need help getting your data or admin work in order? Get in touch.

- WhatsApp: [0813-3402-3607](https://wa.me/6281334023607)
- Email: [kevinhutomohardjoso@gmail.com](mailto:kevinhutomohardjoso@gmail.com)
- Telegram: [0813-3402-3607](https://t.me/+6281334023607)
- GitHub: [kevinhutomohardjoso](https://github.com/kevinhutomohardjoso)
- Instagram: [@vinnart28](https://www.instagram.com/vinnart28/)
- YouTube: [@kevinhardjoso2801](https://www.youtube.com/@kevinhardjoso2801)

---

## 6. Rancangan Database & Keamanan

Detail lengkap skema tabel (`site_settings`, `hero`, `about`, `tools`, `services`, `projects`, `experiences`, `certifications`, `contacts`, `media`, `feedbacks`, `page_views`, `click_events`), RLS, dan fungsi RPC (`feedback_summary()`, `traffic_*`) merujuk ke `DATABASE.md`.

---

## 7. Catatan Terbuka

- Deskripsi `TURNAMENPUBGV2` perlu dikonfirmasi sebelum tayang final.
- Pratinjau 16:9 pada keempat kartu proyek perlu diisi screenshot asli masing-masing website.
- Pilih opsi trafik: **A** (Cloudflare Web Analytics), **B** (catat sendiri di Supabase), atau gabungan.

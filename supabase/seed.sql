-- seed.sql
-- Data awal resmi dari FILES MD/website-kevin-brief.md bagian 5 & prototipe HTML
-- Jalankan di Supabase SQL Editor setelah 0001_initial_schema.sql

-- ============================================================
-- 1. Hero (5.1 Pembuka)
-- ============================================================
insert into public.hero (
  id, name,
  title_id, title_en,
  tagline_id, tagline_en,
  cta_contact_id, cta_contact_en,
  cta_work_id, cta_work_en,
  photo_url, photo_alt_id, photo_alt_en
) values (
  1,
  'Kevin Hutomo Hardjoso',
  'Freelancer Administrasi, Data & Operasional',
  'Administration, Data & Operations Freelancer',
  'Saya membantu merapikan data, laporan, dan administrasi agar pekerjaan harian lebih teratur.',
  'I help organize data, reports, and admin work so daily operations run in order.',
  'Hubungi Saya',
  'Contact Me',
  'Lihat Karya',
  'View My Work',
  '/assets/kevin-cutiut.png',
  'Foto profil Kevin Hutomo Hardjoso',
  'Profile photo of Kevin Hutomo Hardjoso'
)
on conflict (id) do update set
  name = excluded.name,
  title_id = excluded.title_id,
  title_en = excluded.title_en,
  tagline_id = excluded.tagline_id,
  tagline_en = excluded.tagline_en,
  cta_contact_id = excluded.cta_contact_id,
  cta_contact_en = excluded.cta_contact_en,
  cta_work_id = excluded.cta_work_id,
  cta_work_en = excluded.cta_work_en,
  photo_url = excluded.photo_url,
  photo_alt_id = excluded.photo_alt_id,
  photo_alt_en = excluded.photo_alt_en;

-- ============================================================
-- 2. About (5.2 About me)
-- ============================================================
insert into public.about (
  id, body_id, body_en, photo_url, photo_alt_id, photo_alt_en
) values (
  1,
  E'Saya berpengalaman di bidang administrasi, pengolahan data, dan operasional. Di FIFGROUP (2021–2025), saya mengerjakan rekapitulasi data dan laporan harian, lalu mengoordinasikan tim remedial dan menyusun rencana kerja. Sebelumnya saya bekerja di bagian penjualan Coca-Cola Amatil Indonesia. Sejak Mei 2025 saya menjalankan layanan driver online dan delivery secara mandiri.\n\nDi luar administrasi, saya juga membuat website dan memakai Adobe Illustrator serta CorelDraw.',
  E'My background is in administration, data processing, and operations. At FIFGROUP (2021–2025), I handled data recaps and daily reports, then went on to coordinate a remedial team and prepare work plans. Before that, I worked in sales at Coca-Cola Amatil Indonesia. Since May 2025, I have been working independently as an online driver and delivery provider.\n\nBeyond admin work, I also build websites and use Adobe Illustrator and CorelDraw.',
  '/assets/kevin-cutiut.png',
  'Foto Kevin Hutomo Hardjoso',
  'Photo of Kevin Hutomo Hardjoso'
)
on conflict (id) do update set
  body_id = excluded.body_id,
  body_en = excluded.body_en,
  photo_url = excluded.photo_url,
  photo_alt_id = excluded.photo_alt_id,
  photo_alt_en = excluded.photo_alt_en;

-- ============================================================
-- 3. Tools (5.2 Perangkat Lunak - 8 item)
-- ============================================================
delete from public.tools;
insert into public.tools (name, category, role_id, role_en, sort_order) values
  ('Microsoft Excel', 'data', 'Rekapitulasi Data', 'Data Recap', 1),
  ('Microsoft Word', 'data', 'Dokumentasi', 'Documentation', 2),
  ('Google Sheets', 'data', 'Pelaporan Data', 'Data Reporting', 3),
  ('Google Forms', 'data', 'Survei Data', 'Data Survey', 4),
  ('Adobe Illustrator', 'design_web', 'Desain Vektor', 'Vector Design', 5),
  ('CorelDRAW', 'design_web', 'Desain Grafis', 'Graphic Design', 6),
  ('Vercel', 'design_web', 'Hosting Web', 'Web Hosting', 7),
  ('Antigravity', 'design_web', 'AI Agentic Dev', 'AI Agentic Dev', 8);

-- ============================================================
-- 4. Services (5.3 Layanan - 6 item)
-- ============================================================
delete from public.services;
insert into public.services (title_id, title_en, description_id, description_en, sort_order, is_published) values
  (
    'Admin / Virtual Assistant',
    'Admin / Virtual Assistant',
    'membantu tugas administrasi, pencatatan, dan pengelolaan dokumen.',
    'support with administrative tasks, record keeping, and documents.',
    1, true
  ),
  (
    'Laporan & Dashboard',
    'Reports & Dashboards',
    'menyusun laporan harian atau bulanan dan ringkasan data di Excel atau Google Sheets.',
    'daily or monthly reports and data summaries in Excel or Google Sheets.',
    2, true
  ),
  (
    'Input & Pengolahan Data',
    'Data Entry & Processing',
    'memasukkan, merapikan, dan merekap data.',
    'entering, cleaning, and summarizing data.',
    3, true
  ),
  (
    'Desain Grafis & Logo',
    'Graphic & Logo Design',
    'membuat desain visual, poster, konten media sosial, dan identitas logo yang bersih.',
    'creating visual designs, posters, social media content, and clean logo identities.',
    4, true
  ),
  (
    'Pembuatan Website',
    'Website Development',
    'membangun website portofolio, landing page, atau katalog produk yang responsif.',
    'building responsive portfolio websites, landing pages, or product catalogs.',
    5, true
  ),
  (
    'Layanan Antar Jemput (Car)',
    'Car Pick-up & Delivery',
    'layanan antar jemput penumpang atau pengiriman paket dengan mobil secara tepat waktu.',
    'punctual passenger pick-up and package delivery service by car.',
    6, true
  );

-- ============================================================
-- 5. Projects (5.4 Karya - 4 item)
-- ============================================================
delete from public.projects;
insert into public.projects (
  title_id, title_en,
  description_id, description_en,
  category, demo_url, code_url,
  preview_type, needs_confirmation, sort_order, is_published
) values
  (
    'WEBSITE RT V3',
    'WEBSITE RT V3',
    'Website untuk mendigitalisasi program dan aktivitas warga serta pengurus RT.',
    'A website that brings neighborhood (RT) programs and activities online for residents and committee members.',
    'web',
    'https://webb-rt-v3.vercel.app',
    'https://github.com/kevinhutomohardjoso/Website_RT_v3',
    'html', false, 1, true
  ),
  (
    'WEBSITE FAHMI MITSUBISHI',
    'WEBSITE FAHMI MITSUBISHI',
    'Website katalog dan promosi mobil dealer dengan panel admin (Vite, React, Tailwind CSS, Supabase).',
    'A car dealer catalog and promotion website with an admin panel (Vite, React, Tailwind CSS, Supabase).',
    'web',
    null,
    'https://github.com/kevinhutomohardjoso/Website_Fahmi-_Mitsubishi',
    'html', false, 2, true
  ),
  (
    'TURNAMENPUBGV2',
    'TURNAMENPUBGV2',
    'Website untuk turnamen PUBG.',
    'A website for a PUBG tournament.',
    'web',
    'https://turnamen-pubg-v2.vercel.app',
    'https://github.com/kevinhutomohardjoso/turnamenPubgV2',
    'html', true, 3, true
  ),
  (
    'WEBSITE PERSONAL KEVIN',
    'WEBSITE PERSONAL KEVIN',
    'Website portofolio pribadi berbasis Next.js, TypeScript, dan Tailwind CSS dengan tema Light/Dark AMOLED.',
    'Personal portfolio website built with Next.js, TypeScript, and Tailwind CSS featuring Light/Dark AMOLED theme.',
    'web',
    null,
    'https://github.com/kevinhutomohardjoso/Website_Personal_Kevin',
    'html', false, 4, true
  );

-- ============================================================
-- 6. Experiences (5.5 Pengalaman - 4 item)
-- ============================================================
delete from public.experiences;
insert into public.experiences (
  role_id, role_en, company, start_date, end_date, is_current,
  bullets_id, bullets_en, sort_order, is_published
) values
  (
    'Driver Online & Delivery',
    'Driver Online & Delivery',
    'Mandiri / Independent',
    '2025-05-01', null, true,
    array[
      'Memberikan layanan transportasi dan pengiriman barang dengan mengutamakan ketepatan waktu',
      'Mengelola aktivitas operasional harian secara mandiri',
      'Memastikan pesanan dan kebutuhan pelanggan ditangani sesuai instruksi',
      'Menjaga komunikasi dan kualitas pelayanan kepada pelanggan'
    ],
    array[
      'Provide transportation and delivery services with a focus on punctuality',
      'Manage daily operations independently',
      'Ensure orders and customer needs are handled as instructed',
      'Maintain customer communication and service quality'
    ],
    1, true
  ),
  (
    'Coordinator Remedial (Operation)',
    'Remedial Coordinator (Operations)',
    'PT Federal International Finance (FIFGROUP)',
    '2024-01-01', '2025-04-01', false,
    array[
      'Menyusun strategi dan rencana kerja (Grand Design) untuk mendukung target penagihan',
      'Mengoordinasikan, mendelegasikan, dan memonitor tugas tim dalam menangani konsumen dengan keterlambatan pembayaran hingga 3 bulan',
      'Mengevaluasi aktivitas penagihan',
      'Menyusun laporan perkembangan harian dan bulanan'
    ],
    array[
      'Prepared strategies and work plans (Grand Design) to support collection targets',
      'Coordinated, delegated, and monitored team tasks for customers with payments up to 3 months overdue',
      'Evaluated collection activities',
      'Prepared daily and monthly progress reports'
    ],
    2, true
  ),
  (
    'Admin & Remedial Office Collector',
    'Admin & Remedial Office Collector',
    'PT Federal International Finance (FIFGROUP)',
    '2021-08-01', '2024-01-01', false,
    array[
      'Merekap dan mengolah data untuk kebutuhan operasional',
      'Membantu menganalisis data sebagai bahan evaluasi dan pengambilan keputusan',
      'Menangani kebutuhan dan pertanyaan konsumen langsung di kantor',
      'Menyusun dan memperbarui Daily Report',
      'Melaksanakan administrasi dan penagihan kepada konsumen'
    ],
    array[
      'Compiled and processed data for operational needs',
      'Helped analyze data for evaluation and decision making',
      'Handled customer requests and questions at the office',
      'Prepared and updated daily reports',
      'Carried out administration and collection work'
    ],
    3, true
  ),
  (
    'MD & Sales TO',
    'MD & Sales TO',
    'PT Coca-Cola Amatil Indonesia',
    '2020-10-01', '2021-08-01', false,
    array[
      'Menjual dan menawarkan produk kepada konsumen',
      'Menata display produk agar rapi dan menarik',
      'Memeriksa ketersediaan, kondisi, dan tanggal kedaluwarsa produk',
      'Memastikan kelengkapan barang dan melaporkan kondisi produk',
      'Mengelola permintaan dan pencatatan pesanan konsumen'
    ],
    array[
      'Sold and offered products to customers',
      'Arranged product displays to keep them neat and appealing',
      'Checked product availability, condition, and expiry dates',
      'Ensured stock completeness and reported product conditions',
      'Managed customer requests and order records'
    ],
    4, true
  );

-- ============================================================
-- 7. Certifications (5.6 Sertifikasi - 1 item)
-- ============================================================
delete from public.certifications;
insert into public.certifications (title_id, title_en, status_id, status_en, sort_order, is_published) values
  (
    'SPPI: Sertifikasi Profesi Pembiayaan Indonesia',
    'SPPI: Sertifikasi Profesi Pembiayaan Indonesia',
    'Tersertifikasi',
    'Certified',
    1, true
  );

-- ============================================================
-- 8. Contacts (5.7 Kontak - 6 item)
-- ============================================================
delete from public.contacts;
insert into public.contacts (type, label, url, sort_order, is_published) values
  ('whatsapp', '0813-3402-3607', 'https://wa.me/6281334023607', 1, true),
  ('email', 'kevinhutomohardjoso@gmail.com', 'mailto:kevinhutomohardjoso@gmail.com', 2, true),
  ('telegram', '0813-3402-3607', 'https://t.me/+6281334023607', 3, true),
  ('github', 'kevinhutomohardjoso', 'https://github.com/kevinhutomohardjoso', 4, true),
  ('instagram', '@vinnart28', 'https://www.instagram.com/vinnart28/', 5, true),
  ('youtube', '@kevinhardjoso2801', 'https://www.youtube.com/@kevinhardjoso2801', 6, true);

-- ============================================================
-- 9. Media Awal (ASSETS)
-- ============================================================
delete from public.media;
insert into public.media (path, url, alt_id, alt_en) values
  ('assets/kevin-cutiut.png', '/assets/kevin-cutiut.png', 'Foto cutout Kevin Hutomo Hardjoso', 'Cutout portrait of Kevin Hutomo Hardjoso'),
  ('assets/kevin-logo.png', '/assets/kevin-logo.png', 'Logo resmi Kevin Hutomo Hardjoso', 'Official logo of Kevin Hutomo Hardjoso'),
  ('assets/kevin-original.png', '/assets/kevin-original.png', 'Foto asli Kevin Hutomo Hardjoso', 'Original portrait of Kevin Hutomo Hardjoso');

-- ============================================================
-- 10. Site Settings (Label, Kontak, SEO, Matriks Kompetensi)
-- ============================================================
insert into public.site_settings (key, value_id, value_en) values
  (
    'hero_status',
    'TERSEDIA UNTUK PROYEK',
    'AVAILABLE FOR PROJECTS'
  ),
  (
    'hero_location',
    'INDONESIA',
    'INDONESIA'
  ),
  (
    'contact_heading',
    'Ada data atau administrasi yang perlu dirapikan? Silakan hubungi saya.',
    'Need help getting your data or admin work in order? Get in touch.'
  ),
  (
    'seo_title',
    'Kevin Hutomo Hardjoso — Freelancer Administrasi, Data & Operasional',
    'Kevin Hutomo Hardjoso — Administration, Data & Operations Freelancer'
  ),
  (
    'seo_description',
    'Portofolio Kevin Hutomo Hardjoso. Membantu merapikan data, laporan, administrasi, desain grafis, dan pembuatan website.',
    'Portfolio of Kevin Hutomo Hardjoso. Helping organize data, reports, administration, graphic design, and websites.'
  ),
  (
    'competencies_matrix',
    '[
      {
        "title": "ADMINISTRASI & PENGELOLAAN DATA",
        "subtitle": "Pengolahan, rekapitulasi, dan penyusunan laporan data harian hingga bulanan secara akurat.",
        "items": [
          {"num": "01", "title": "Administrasi dan Pengelolaan Data", "desc": "Pengarsipan dokumen, pencatatan administrasi harian, serta penataan database agar mudah ditelusuri."},
          {"num": "02", "title": "Rekapitulasi dan Pelaporan Data", "desc": "Menyusun laporan harian, mingguan, dan bulanan yang terstruktur untuk evaluasi operasional."},
          {"num": "03", "title": "Analisis Data", "desc": "Mengolah dan memeriksa tren data sebagai dasar pengambilan keputusan dan perbaikan target."},
          {"num": "04", "title": "Microsoft Excel", "desc": "Penggunaan rumus, pivot table, validasi data, dan ringkasan dashboard kerja."},
          {"num": "05", "title": "Microsoft Office", "desc": "Penyusunan dokumen resmi, surat-menyurat, dan materi presentasi kerja dengan rapi."},
          {"num": "06", "title": "Google Sheets", "desc": "Kolaborasi data real-time lintas tim, integrasi Google Forms, dan pembaruan laporan online."}
        ]
      },
      {
        "title": "OPERASIONAL & KOORDINASI",
        "subtitle": "Pengawasan alur operasional, koordinasi tim lapangan, dan penanganan kebutuhan konsumen.",
        "items": [
          {"num": "01", "title": "Monitoring Operasional", "desc": "Memantau alur kerja harian, progres target, dan kepatuhan standar operasional di lapangan."},
          {"num": "02", "title": "Koordinasi Tim", "desc": "Mengarahkan, mendelegasikan, dan menyelaraskan pembagian tugas antaranggota tim."},
          {"num": "03", "title": "Pelayanan Konsumen", "desc": "Menangani pertanyaan, kebutuhan, dan tindak lanjut keluhan konsumen secara komunikatif."},
          {"num": "04", "title": "Problem Solving", "desc": "Mengidentifikasi kendala operasional di lapangan dan menyusun langkah penyelesaian cepat."},
          {"num": "05", "title": "Manajemen Waktu", "desc": "Mengatur prioritas tugas, jadwal pengiriman, dan tenggat pelaporan agar tepat waktu."},
          {"num": "06", "title": "Ketelitian dan Tanggung Jawab", "desc": "Menjaga akurasi pencatatan data, kelengkapan dokumen, dan konsistensi hasil kerja."}
        ]
      }
    ]',
    '[
      {
        "title": "ADMINISTRATION & DATA MANAGEMENT",
        "subtitle": "Accurate processing, recap, and preparation of daily to monthly data reports.",
        "items": [
          {"num": "01", "title": "Administration & Data Management", "desc": "Document archiving, daily administrative logging, and structured database organization."},
          {"num": "02", "title": "Data Recap & Reporting", "desc": "Preparing structured daily, weekly, and monthly reports for operational evaluation."},
          {"num": "03", "title": "Data Analysis", "desc": "Processing and reviewing data trends to support decision making and target improvements."},
          {"num": "04", "title": "Microsoft Excel", "desc": "Formulas, pivot tables, data validation, and operational summary dashboards."},
          {"num": "05", "title": "Microsoft Office", "desc": "Drafting official documents, correspondence, and clean work presentations."},
          {"num": "06", "title": "Google Sheets", "desc": "Real-time team collaboration, Google Forms integration, and online report updates."}
        ]
      },
      {
        "title": "OPERATIONS & COORDINATION",
        "subtitle": "Operational workflow monitoring, field team coordination, and customer support.",
        "items": [
          {"num": "01", "title": "Operational Monitoring", "desc": "Tracking daily workflows, target progress, and field operational compliance."},
          {"num": "02", "title": "Team Coordination", "desc": "Directing, delegating, and aligning task distribution across team members."},
          {"num": "03", "title": "Customer Service", "desc": "Handling customer inquiries, needs, and follow-ups communicatively."},
          {"num": "04", "title": "Problem Solving", "desc": "Identifying field operational bottlenecks and executing fast resolutions."},
          {"num": "05", "title": "Time Management", "desc": "Prioritizing tasks, delivery schedules, and reporting deadlines punctually."},
          {"num": "06", "title": "Accuracy & Accountability", "desc": "Maintaining data accuracy, document completeness, and consistent work quality."}
        ]
      }
    ]'
  )
on conflict (key) do update set
  value_id = excluded.value_id,
  value_en = excluded.value_en;

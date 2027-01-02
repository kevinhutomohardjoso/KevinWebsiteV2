'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient, isSupabaseConfigured } from '@/lib/supabase/client';
import { useThemeLang } from '@/components/effects/ThemeLangContext';
import type {
  AboutRow,
  CertificationRow,
  ContactRow,
  ExperienceRow,
  FeedbackSummary,
  HeroRow,
  ProjectRow,
  ServiceRow,
  ToolRow,
} from '@/lib/supabase/types';

export type AdminView =
  | 'dashboard'
  | 'hero'
  | 'services'
  | 'projects'
  | 'experience'
  | 'certifications'
  | 'tools'
  | 'contact'
  | 'traffic'
  | 'feedback'
  | 'clicks'
  | 'media'
  | 'settings';

export interface FeedbackRow {
  id: string;
  sender_name: string;
  category: 'Saran' | 'Kritik' | 'Pujian';
  rating: number;
  message: string;
  is_read: boolean;
  created_at: string;
}

export interface MediaRow {
  id: string;
  path: string;
  url: string;
  alt_id: string | null;
  alt_en: string | null;
  created_at: string;
}

export interface TrafficStats {
  daily: { day: string; views: number }[];
  topPages: { path: string; views: number }[];
  sources: { source: string; views: number }[];
  clicks: { event_type: string; clicks: number }[];
  clickDates?: string[];
}

export interface AdminDataset {
  userEmail: string;
  adminBasePath: string;
  hero: HeroRow;
  about: AboutRow;
  services: ServiceRow[];
  projects: ProjectRow[];
  experiences: ExperienceRow[];
  certifications: CertificationRow[];
  tools: ToolRow[];
  contacts: ContactRow[];
  media: MediaRow[];
  feedbacks: FeedbackRow[];
  feedbackSummary: FeedbackSummary;
  settings: Record<string, { value_id: string | null; value_en: string | null }>;
  traffic: TrafficStats;
}

const CONTENT_NAV: { id: AdminView; label: string }[] = [
  { id: 'hero', label: 'Hero & About' },
  { id: 'services', label: 'Services' },
  { id: 'projects', label: 'Projects' },
  { id: 'experience', label: 'Experience' },
  { id: 'certifications', label: 'Certifications' },
  { id: 'tools', label: 'Tools & Stack' },
  { id: 'contact', label: 'Contact Links' },
];

const INSIGHTS_NAV: { id: AdminView; label: string }[] = [
  { id: 'traffic', label: 'Traffic Overview' },
  { id: 'feedback', label: 'Feedback & Rating' },
  { id: 'clicks', label: 'Click Events' },
];

const VIEW_TITLES: Record<AdminView, string> = {
  dashboard: 'Dashboard',
  hero: 'Hero & About',
  services: 'Services',
  projects: 'Projects',
  experience: 'Experience',
  certifications: 'Certifications',
  tools: 'Tools & Stack',
  contact: 'Contact Links',
  traffic: 'Traffic Overview',
  feedback: 'Feedback & Rating',
  clicks: 'Click Events',
  media: 'Media Library',
  settings: 'SEO & Settings',
};

interface FieldMetaInfo {
  label: string;
  autoBadge?: string;
  desc: string;
  example?: string;
}

const FIELD_META: Record<string, FieldMetaInfo> = {
  title_id: {
    label: 'Judul (Indonesia)',
    desc: 'Nama/judul utama yang tampil di website versi bahasa Indonesia.',
    example: 'Contoh: WEBSITE RT V3',
  },
  title_en: {
    label: 'Judul (Inggris)',
    desc: 'Nama/judul utama yang tampil saat pengunjung memilih bahasa Inggris (EN).',
    example: 'Contoh: WEBSITE RT V3',
  },
  description_id: {
    label: 'Deskripsi (Indonesia)',
    desc: 'Penjelasan singkat yang tampil di bawah judul pada mode bahasa Indonesia.',
  },
  description_en: {
    label: 'Deskripsi (Inggris)',
    desc: 'Penjelasan singkat yang tampil di bawah judul pada mode bahasa Inggris.',
  },
  category: {
    label: 'Kategori',
    desc: 'Digunakan untuk tombol filter di halaman utama (misalnya "web" untuk karya website, atau "data" / "design_web" di Tools).',
    example: 'Contoh: web',
  },
  demo_url: {
    label: 'Link Website Live',
    desc: 'Alamat URL website proyek yang sudah online. Saat kartu karya diklik, Mini Browser akan membuka website ini.',
    example: 'Contoh: https://webb-rt-v3.vercel.app (kosongkan jika belum ada)',
  },
  code_url: {
    label: 'Link Repositori GitHub',
    desc: 'Alamat repositori kode di GitHub. Otomatis muncul di daftar Repositori Publik GitHub dan tombol GitHub di Popup Viewer.',
    example: 'Contoh: https://github.com/kevinhutomohardjoso/Website_RT_v3',
  },
  preview_type: {
    label: 'Jenis Pratinjau Popup',
    autoBadge: 'Otomatis saat upload Slide / HTML',
    desc: 'Menentukan tampilan Popup Viewer saat kartu karya diklik: isi "html" untuk Mini Browser, atau "image" untuk Slide Gambar. Berubah otomatis saat Anda mengunggah file HTML atau gambar slide.',
    example: 'Isi: html atau image',
  },
  preview_file_url: {
    label: 'File HTML Pratinjau',
    autoBadge: 'Otomatis saat upload File HTML',
    desc: 'Alamat file .html statis hasil upload untuk ditampilkan di Mini Browser (opsional jika sudah memakai Link Website Live).',
  },
  preview_images: {
    label: 'Daftar Gambar Slide',
    autoBadge: 'Otomatis saat upload Gambar Slide',
    desc: 'Kumpulan URL gambar untuk mode Slide Gambar di Popup Viewer. Terisi otomatis saat Anda memilih gambar lewat tombol Upload Slide.',
  },
  image_url: {
    label: 'Gambar Sampul Kartu (16:9)',
    autoBadge: 'Otomatis saat upload Foto 16:9',
    desc: 'Foto/screenshot 16:9 yang tampil di permukaan kartu karya halaman depan. Terisi otomatis saat Anda mengunggah foto di bawah.',
  },
  image_alt_id: {
    label: 'Teks Alternatif Gambar (ID)',
    desc: 'Keterangan gambar untuk aksesibilitas & SEO bahasa Indonesia.',
  },
  image_alt_en: {
    label: 'Teks Alternatif Gambar (EN)',
    desc: 'Keterangan gambar untuk aksesibilitas & SEO bahasa Inggris.',
  },
  needs_confirmation: {
    label: 'Tandai Perlu Konfirmasi',
    desc: 'Menampilkan badge "Perlu Konfirmasi" di kartu karya dan daftar Admin untuk item yang deskripsinya belum final.',
  },
  sort_order: {
    label: 'Urutan Tampil',
    desc: 'Angka urutan tampil di website (1 tampil paling awal, 2 kedua, dst.). Terisi otomatis saat menambah item baru.',
    example: 'Contoh: 1',
  },
  is_published: {
    label: 'Tayangkan di Website',
    desc: 'Centang agar item tampil di website publik. Hilangkan centang untuk menyimpannya sebagai Draf.',
  },
  role_id: {
    label: 'Peran / Posisi (ID)',
    desc: 'Nama peran atau jabatan dalam bahasa Indonesia.',
  },
  role_en: {
    label: 'Peran / Posisi (EN)',
    desc: 'Nama peran atau jabatan dalam bahasa Inggris.',
  },
  company: {
    label: 'Perusahaan / Instansi',
    desc: 'Nama tempat bekerja atau status mandiri.',
  },
  start_date: {
    label: 'Tanggal Mulai',
    desc: 'Tanggal mulai bekerja dengan format YYYY-MM-DD.',
    example: 'Contoh: 2024-01-01',
  },
  end_date: {
    label: 'Tanggal Selesai',
    desc: 'Tanggal selesai bekerja (YYYY-MM-DD). Kosongkan jika masih berlangsung.',
  },
  is_current: {
    label: 'Masih Berlangsung (Sekarang)',
    desc: 'Centang jika pekerjaan ini masih aktif sampai sekarang.',
  },
  bullets_id: {
    label: 'Poin Tugas (ID)',
    desc: 'Daftar tugas dalam bahasa Indonesia (satu baris = satu poin).',
  },
  bullets_en: {
    label: 'Poin Tugas (EN)',
    desc: 'Daftar tugas dalam bahasa Inggris (satu baris = satu poin).',
  },
  status_id: {
    label: 'Status (ID)',
    desc: 'Status sertifikasi dalam bahasa Indonesia (misal: Tersertifikasi).',
  },
  status_en: {
    label: 'Status (EN)',
    desc: 'Status sertifikasi dalam bahasa Inggris (misal: Certified).',
  },
  name: {
    label: 'Nama Tool',
    desc: 'Nama perangkat lunak yang tampil di daftar Perangkat Lunak.',
  },
  type: {
    label: 'Saluran Kontak',
    desc: 'Jenis saluran kontak: whatsapp, email, telegram, github, instagram, atau youtube.',
  },
  label: {
    label: 'Label Tampil',
    desc: 'Teks yang dilihat pengunjung pada tombol/kartu kontak.',
    example: 'Contoh: 0813-3402-3607 atau @vinnart28',
  },
  url: {
    label: 'Link / URL Tujuan',
    desc: 'Alamat tautan tujuan saat tombol kontak diklik.',
    example: 'Contoh: https://wa.me/6281334023607',
  },
};

export function AdminDashboardClient({ initialData }: { initialData: AdminDataset }) {
  const router = useRouter();
  const { theme, toggleTheme } = useThemeLang();

  const [view, setView] = useState<AdminView>('dashboard');
  const [contentMenuOpen, setContentMenuOpen] = useState(true);
  const [insightsMenuOpen, setInsightsMenuOpen] = useState(true);
  const [timeRange, setTimeRange] = useState<'yesterday' | '7d' | '30d' | '12m'>('30d');
  const [chartMetric, setChartMetric] = useState<'views' | 'clicks' | 'feedback'>('clicks');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // State copies for immediate UI updates
  const [hero, setHero] = useState<HeroRow>(initialData.hero);
  const [about, setAbout] = useState<AboutRow>(initialData.about);
  const [services, setServices] = useState<ServiceRow[]>(initialData.services);
  const [projects, setProjects] = useState<ProjectRow[]>(initialData.projects);
  const [experiences, setExperiences] = useState<ExperienceRow[]>(initialData.experiences);
  const [certifications, setCertifications] = useState<CertificationRow[]>(initialData.certifications);
  const [tools, setTools] = useState<ToolRow[]>(initialData.tools);
  const [contacts, setContacts] = useState<ContactRow[]>(initialData.contacts);
  const [media, setMedia] = useState<MediaRow[]>(initialData.media);
  const [feedbacks, setFeedbacks] = useState<FeedbackRow[]>(initialData.feedbacks);
  const [feedbackFilter, setFeedbackFilter] = useState<'Semua' | 'Saran' | 'Kritik' | 'Pujian'>('Semua');
  const [settings, setSettings] = useState(initialData.settings);

  // Modal editor state for list tables
  const [modalState, setModalState] = useState<{
    table: 'services' | 'projects' | 'experiences' | 'certifications' | 'tools' | 'contacts';
    item: Record<string, unknown> | null;
  } | null>(null);
  const [activeHelpKey, setActiveHelpKey] = useState<string | null>(null);

  // Media upload & explorer state (persisted in Supabase site_settings)
  const initialUiPrefs = useMemo(() => {
    try {
      const raw = initialData.settings.admin_ui_prefs?.value_id;
      if (raw) return JSON.parse(raw) as {
        listMode?: 'grid' | 'detail';
        mediaViewMode?: 'xl' | 'medium' | 'list' | 'details';
        mediaSort?: 'newest' | 'oldest' | 'name_asc' | 'name_desc';
      };
    } catch {
      // Ignore parse error
    }
    return {};
  }, [initialData.settings]);

  const [uploadAltId, setUploadAltId] = useState('');
  const [uploadAltEn, setUploadAltEn] = useState('');
  const [listMode, setListMode] = useState<'grid' | 'detail'>(initialUiPrefs.listMode ?? 'grid');
  const [mediaViewMode, setMediaViewMode] = useState<'xl' | 'medium' | 'list' | 'details'>(
    initialUiPrefs.mediaViewMode ?? 'medium'
  );
  const [mediaSort, setMediaSort] = useState<'newest' | 'oldest' | 'name_asc' | 'name_desc'>(
    initialUiPrefs.mediaSort ?? 'newest'
  );
  const [mediaSearch, setMediaSearch] = useState('');

  const saveUiPrefs = (next: {
    listMode?: 'grid' | 'detail';
    mediaViewMode?: 'xl' | 'medium' | 'list' | 'details';
    mediaSort?: 'newest' | 'oldest' | 'name_asc' | 'name_desc';
  }) => {
    const merged = {
      listMode: next.listMode ?? listMode,
      mediaViewMode: next.mediaViewMode ?? mediaViewMode,
      mediaSort: next.mediaSort ?? mediaSort,
    };
    if (next.listMode) setListMode(next.listMode);
    if (next.mediaViewMode) setMediaViewMode(next.mediaViewMode);
    if (next.mediaSort) setMediaSort(next.mediaSort);
    fetch('/api/admin/content', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        table: 'site_settings',
        action: 'upsert',
        data: {
          key: 'admin_ui_prefs',
          value_id: JSON.stringify(merged),
          value_en: '',
        },
      }),
    }).catch(() => { });
  };
  const [translatingKeys, setTranslatingKeys] = useState<Record<string, boolean>>({});
  const translateTimersRef = useRef<Record<string, number>>({});
  const lastRowResultRef = useRef<unknown>(null);

  useEffect(() => {
    setHero(initialData.hero);
    setAbout(initialData.about);
    setServices(initialData.services);
    setProjects(initialData.projects);
    setExperiences(initialData.experiences);
    setCertifications(initialData.certifications);
    setTools(initialData.tools);
    setContacts(initialData.contacts);
    setMedia(initialData.media);
    setFeedbacks(initialData.feedbacks);
    setSettings(initialData.settings);
  }, [initialData]);

  // Realtime auto-refresh for Overview metrics & chart while on dashboard view
  useEffect(() => {
    if (view !== 'dashboard') return;
    const interval = window.setInterval(() => {
      router.refresh();
    }, 15000);
    return () => window.clearInterval(interval);
  }, [view, router]);

  const scheduleAutoTranslate = (
    pairKey: string,
    text: string,
    from: 'id' | 'en',
    to: 'id' | 'en',
    onTranslated: (translated: string) => void
  ) => {
    if (translateTimersRef.current[pairKey]) {
      window.clearTimeout(translateTimersRef.current[pairKey]);
    }
    if (!text.trim()) return;
    translateTimersRef.current[pairKey] = window.setTimeout(async () => {
      setTranslatingKeys((prev) => ({ ...prev, [pairKey]: true }));
      try {
        let translated: string | null = null;
        const res = await fetch('/api/admin/translate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text, from, to }),
        });
        if (res.ok) {
          const json = (await res.json()) as { translatedText?: string | null };
          if (json.translatedText && json.translatedText.trim().toLowerCase() !== text.trim().toLowerCase()) {
            translated = json.translatedText;
          }
        }
        // Browser fallback directly to MyMemory if server worker IP was rate-limited
        if (!translated) {
          const lines = text.split('\n');
          const outLines: string[] = [];
          for (const line of lines) {
            const t = line.trim();
            if (!t) {
              outLines.push(line);
              continue;
            }
            const mmRes = await fetch(
              `https://api.mymemory.translated.net/get?q=${encodeURIComponent(t)}&langpair=${from}|${to}`
            );
            if (mmRes.ok) {
              const mmJson = (await mmRes.json()) as {
                responseData?: { translatedText?: string };
                responseStatus?: number;
              };
              const mmText = mmJson?.responseData?.translatedText?.trim();
              if (
                mmJson?.responseStatus === 200 &&
                mmText &&
                !mmText.toUpperCase().includes('MYMEMORY WARNING')
              ) {
                outLines.push(mmText);
                continue;
              }
            }
            outLines.push(line);
          }
          const joined = outLines.join('\n');
          if (joined.trim().toLowerCase() !== text.trim().toLowerCase()) {
            translated = joined;
          }
        }
        if (translated) {
          onTranslated(translated);
        }
      } catch {
        // Ignore silent translate network error
      } finally {
        setTranslatingKeys((prev) => {
          const next = { ...prev };
          delete next[pairKey];
          return next;
        });
      }
    }, 650);
  };

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 3200);
  };

  const apiCall = async (payload: Record<string, unknown>) => {
    setSaving(true);
    lastRowResultRef.current = null;
    try {
      const res = await fetch('/api/admin/content', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) {
        showToast(json.error || 'Gagal menyimpan perubahan.');
        return false;
      }
      lastRowResultRef.current = json.row ?? null;
      router.refresh();
      return true;
    } catch {
      showToast('Koneksi gagal.');
      return false;
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    document.cookie = 'kevin_dev_preview=; path=/; max-age=0';
    if (isSupabaseConfigured()) {
      const supabase = createClient();
      await supabase.auth.signOut();
    }
    router.replace(`${initialData.adminBasePath}/login`);
    router.refresh();
  };

  const handleUploadFile = async (
    file: File,
    kind: 'image' | 'html',
    onSuccess?: (url: string, path: string) => void
  ) => {
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('kind', kind);
      fd.append('alt_id', uploadAltId || file.name);
      fd.append('alt_en', uploadAltEn || file.name);
      const res = await fetch('/api/admin/upload', { method: 'POST', body: fd });
      const json = await res.json();
      if (!res.ok) {
        showToast(json.error || 'Gagal mengunggah file.');
        return;
      }
      if (kind === 'image') {
        setMedia((prev) => [
          {
            id: crypto.randomUUID(),
            path: json.path,
            url: json.url,
            alt_id: uploadAltId || file.name,
            alt_en: uploadAltEn || file.name,
            created_at: new Date().toISOString(),
          },
          ...prev,
        ]);
        setUploadAltId('');
        setUploadAltEn('');
      }
      onSuccess?.(json.url, json.path);
      showToast('File berhasil diunggah.');
    } catch {
      showToast('Gagal mengunggah file.');
    } finally {
      setSaving(false);
    }
  };

  const filteredFeedbacks = useMemo(() => {
    if (feedbackFilter === 'Semua') return feedbacks;
    return feedbacks.filter((f) => f.category === feedbackFilter);
  }, [feedbacks, feedbackFilter]);

  const totalViews = useMemo(
    () => initialData.traffic.daily.reduce((sum, d) => sum + d.views, 0),
    [initialData.traffic.daily]
  );

  const totalClicks = useMemo(
    () => initialData.traffic.clicks.reduce((sum, c) => sum + c.clicks, 0),
    [initialData.traffic.clicks]
  );

  const unreadFeedbackCount = useMemo(
    () => feedbacks.filter((f) => !f.is_read).length,
    [feedbacks]
  );

  const publishedCounts = useMemo(() => {
    const pubServices = services.filter((s) => s.is_published).length;
    const pubProjects = projects.filter((p) => p.is_published).length;
    const pubExp = experiences.filter((e) => e.is_published).length;
    const pubCerts = certifications.filter((c) => c.is_published).length;
    const pubContacts = contacts.filter((c) => c.is_published).length;
    const totalPub = pubServices + pubProjects + pubExp + pubCerts + pubContacts + tools.length;
    const totalAll = services.length + projects.length + experiences.length + certifications.length + contacts.length + tools.length;
    const needsConfirm = projects.filter((p) => p.needs_confirmation).length;
    return {
      pubServices,
      pubProjects,
      pubExp,
      totalPub,
      totalAll,
      needsConfirm,
    };
  }, [services, projects, experiences, certifications, contacts, tools]);

  const feedbackCounts = useMemo(() => {
    return {
      pujian: feedbacks.filter((f) => f.category === 'Pujian').length,
      saran: feedbacks.filter((f) => f.category === 'Saran').length,
      kritik: feedbacks.filter((f) => f.category === 'Kritik').length,
    };
  }, [feedbacks]);

  const selectView = (next: AdminView) => {
    setView(next);
    setMobileMenuOpen(false);
  };

  const getNavLabel = (id: AdminView, base: string) => {
    if (id === 'services') return `${base} (${services.length})`;
    if (id === 'projects') return `${base} (${projects.length})`;
    if (id === 'experience') return `${base} (${experiences.length})`;
    return base;
  };

  return (
    <div className="admin-apple-font min-h-screen md:h-screen md:overflow-hidden w-full flex flex-col md:flex-row bg-background text-on-background text-[13px]">
      {/* Desktop Sidebar (Fixed height, independent nav scroll, pinned top & bottom) */}
      <aside className="hidden md:flex w-56 shrink-0 h-full bg-surface border-r border-outline-variant flex-col p-3 overflow-hidden">
        <div className="shrink-0 flex items-center gap-2 px-2 pt-1 pb-3">
          <img
            src="/assets/kevin-logo.png"
            alt="Kevin Hutomo Logo"
            className="w-6 h-6 object-contain kevin-brand-logo"
          />
          <span className="font-headline text-[15px] font-bold text-primary tracking-tight">
            kevin<span className="text-on-surface-variant font-normal">admin</span>
          </span>
        </div>

        <nav aria-label="Admin Navigation" className="flex-1 min-h-0 overflow-y-auto thin-scroll pr-1 flex flex-col gap-0.5">
          <button
            type="button"
            onClick={() => selectView('dashboard')}
            className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-md font-label text-[13px] text-left transition-colors ${view === 'dashboard'
              ? 'bg-surface-container text-primary font-semibold'
              : 'text-on-surface-variant hover:text-primary hover:bg-surface-container-low'
              }`}
          >
            <span className="material-symbols-outlined text-[17px]" aria-hidden="true">
              grid_view
            </span>
            <span>Dashboard</span>
          </button>

          {/* Content Collapsible Group */}
          <div className="mt-2">
            <button
              type="button"
              onClick={() => setContentMenuOpen((v) => !v)}
              className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-md text-on-surface hover:bg-surface-container-low transition-colors"
            >
              <span className="flex items-center gap-2.5">
                <span className="material-symbols-outlined text-[17px] text-on-surface-variant" aria-hidden="true">
                  edit_note
                </span>
                <span className="font-label text-[13px] font-semibold">Content</span>
              </span>
              <span className="material-symbols-outlined text-[16px] text-on-surface-variant" aria-hidden="true">
                {contentMenuOpen ? 'expand_less' : 'expand_more'}
              </span>
            </button>
            {contentMenuOpen && (
              <div className="mt-0.5 pl-7 flex flex-col gap-0.5">
                {CONTENT_NAV.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => selectView(item.id)}
                    className={`w-full text-left py-1.5 px-2 rounded-sm text-[12.5px] transition-colors ${view === item.id
                      ? 'bg-surface-container text-primary font-medium'
                      : 'text-on-surface-variant hover:text-primary'
                      }`}
                  >
                    {getNavLabel(item.id, item.label)}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Insights Collapsible Group */}
          <div className="mt-2">
            <button
              type="button"
              onClick={() => setInsightsMenuOpen((v) => !v)}
              className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-md text-on-surface hover:bg-surface-container-low transition-colors"
            >
              <span className="flex items-center gap-2.5">
                <span className="material-symbols-outlined text-[17px] text-on-surface-variant" aria-hidden="true">
                  bar_chart
                </span>
                <span className="font-label text-[13px] font-semibold">Insights</span>
              </span>
              <span className="material-symbols-outlined text-[16px] text-on-surface-variant" aria-hidden="true">
                {insightsMenuOpen ? 'expand_less' : 'expand_more'}
              </span>
            </button>
            {insightsMenuOpen && (
              <div className="mt-0.5 pl-7 flex flex-col gap-0.5">
                {INSIGHTS_NAV.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => selectView(item.id)}
                    className={`w-full flex items-center justify-between py-1.5 px-2 rounded-sm text-[12.5px] transition-colors ${view === item.id
                      ? 'bg-surface-container text-primary font-medium'
                      : 'text-on-surface-variant hover:text-primary'
                      }`}
                  >
                    <span>{item.label}</span>
                    {item.id === 'feedback' && unreadFeedbackCount > 0 && (
                      <span className="rounded-full bg-primary px-1.5 py-0.2 font-mono text-[10px] text-on-primary">
                        {unreadFeedbackCount}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => selectView('media')}
            className={`mt-1.5 w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-md text-[13px] transition-colors ${view === 'media'
              ? 'bg-surface-container text-primary font-semibold'
              : 'text-on-surface-variant hover:text-primary hover:bg-surface-container-low'
              }`}
          >
            <span className="material-symbols-outlined text-[17px]" aria-hidden="true">
              perm_media
            </span>
            <span>Media Library</span>
          </button>

          <button
            type="button"
            onClick={() => selectView('settings')}
            className={`w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-md text-[13px] transition-colors ${view === 'settings'
              ? 'bg-surface-container text-primary font-semibold'
              : 'text-on-surface-variant hover:text-primary hover:bg-surface-container-low'
              }`}
          >
            <span className="material-symbols-outlined text-[17px]" aria-hidden="true">
              tune
            </span>
            <span>SEO &amp; Settings</span>
          </button>
        </nav>

        <div className="shrink-0 pt-3 mt-2 border-t border-outline-variant flex flex-col gap-0.5">
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-md text-[12.5px] text-on-surface-variant hover:text-primary hover:bg-surface-container-low"
          >
            <span className="material-symbols-outlined text-[17px]" aria-hidden="true">
              open_in_new
            </span>
            <span>Preview Public Site</span>
          </a>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-md text-[12.5px] text-on-surface-variant hover:text-error hover:bg-surface-container-low text-left"
          >
            <span className="material-symbols-outlined text-[17px]" aria-hidden="true">
              logout
            </span>
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Mobile Sticky Header */}
      <header className="md:hidden sticky top-0 z-30 flex items-center justify-between border-b border-outline-variant bg-surface px-4 py-2.5">
        <div className="flex items-center gap-2">
          <img
            src="/assets/kevin-logo.png"
            alt="Logo"
            className="w-5 h-5 object-contain kevin-brand-logo"
          />
          <span className="font-headline text-sm font-bold text-primary">kevinadmin</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={(e) => toggleTheme(e)}
            aria-label="Toggle theme"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-outline-variant bg-surface-container-low text-primary"
          >
            <span className="material-symbols-outlined text-base" aria-hidden="true">
              {theme === 'dark' ? 'light_mode' : 'dark_mode'}
            </span>
          </button>
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label="Toggle navigation"
            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-outline-variant bg-surface-container-low text-primary"
          >
            <span className="material-symbols-outlined text-base" aria-hidden="true">
              {mobileMenuOpen ? 'close' : 'menu'}
            </span>
          </button>
        </div>
      </header>

      {/* Mobile Slide-Down Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-b border-outline-variant bg-surface p-3 flex flex-col gap-0.5 text-[13px]">
          {(['dashboard', ...CONTENT_NAV.map((c) => c.id), ...INSIGHTS_NAV.map((i) => i.id), 'media', 'settings'] as AdminView[]).map(
            (id) => (
              <button
                key={id}
                type="button"
                onClick={() => selectView(id)}
                className={`w-full text-left px-3 py-1.5 rounded-md ${view === id ? 'bg-surface-container text-primary font-semibold' : 'text-on-surface-variant'
                  }`}
              >
                {getNavLabel(id, VIEW_TITLES[id])}
              </button>
            )
          )}
          <button
            type="button"
            onClick={handleLogout}
            className="mt-1 w-full text-left px-3 py-1.5 rounded-md text-error border-t border-outline-variant pt-2"
          >
            Logout
          </button>
        </div>
      )}

      {/* Right Column: Pinned Top Header + Independently Scrollable Content */}
      <div className="flex-1 min-w-0 flex flex-col md:h-full md:overflow-hidden">
        {/* Top Header (Pinned) */}
        <header className="shrink-0 flex items-center justify-between gap-3 px-4 md:px-5 py-3 border-b border-outline-variant bg-background">
          <h1 className="font-headline text-2xl font-bold text-primary tracking-tight">
            {VIEW_TITLES[view]}
          </h1>
          <div className="hidden md:flex items-center gap-2">
            <button
              type="button"
              onClick={(e) => toggleTheme(e)}
              aria-label="Toggle color theme"
              className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-surface border border-outline-variant text-on-surface hover:border-outline transition-colors"
            >
              <span className="material-symbols-outlined text-base" aria-hidden="true">
                {theme === 'dark' ? 'light_mode' : 'dark_mode'}
              </span>
            </button>
            <button
              type="button"
              onClick={() => selectView('projects')}
              className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-sm bg-primary text-on-primary font-label text-xs font-semibold hover:bg-secondary transition-colors"
            >
              Add Content
            </button>
          </div>
        </header>

        {/* Main Content Area (Independent Scroll) */}
        <main className="flex-1 min-h-0 p-4 md:p-5 flex flex-col gap-4 overflow-y-auto thin-scroll">

          {/* VIEW: DASHBOARD (Matches Reference Screenshot) */}
          {view === 'dashboard' && (
            <div className="flex flex-col gap-4">
              {/* Time Range Segmented Filter */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div
                  role="tablist"
                  aria-label="Time range"
                  className="inline-flex items-center bg-surface border border-outline-variant rounded-md p-0.5 gap-0.5"
                >
                  {[
                    { id: 'yesterday', label: 'Yesterday' },
                    { id: '7d', label: 'Last 7 days' },
                    { id: '30d', label: 'Last 30 days' },
                    { id: '12m', label: 'Last 12 months' },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={timeRange === tab.id}
                      onClick={() => setTimeRange(tab.id as typeof timeRange)}
                      className={`px-3 py-1 rounded-sm font-label text-xs transition-colors ${timeRange === tab.id
                        ? 'bg-surface-container text-primary font-semibold'
                        : 'text-on-surface-variant hover:text-primary'
                        }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
                <span className="font-mono text-[11px] text-on-surface-variant">
                  ADMIN_PATH · SUPABASE RLS
                </span>
              </div>

              {/* Row 1: 4 Compact KPI Cards */}
              <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <article className="rounded-md bg-surface border border-outline-variant p-3.5 flex flex-col justify-between gap-2">
                  <div className="flex items-center justify-between">
                    <span className="font-label text-xs text-on-surface-variant">Page Views</span>
                    <span className="material-symbols-outlined text-[15px] text-on-surface-variant" aria-hidden="true">
                      visibility
                    </span>
                  </div>
                  <p className="font-headline text-2xl font-bold text-primary tabular-nums">{totalViews}</p>
                  <p className="font-label text-[11px] text-on-surface-variant">30 hari terakhir</p>
                </article>

                <article className="rounded-md bg-surface border border-outline-variant p-3.5 flex flex-col justify-between gap-2">
                  <div className="flex items-center justify-between">
                    <span className="font-label text-xs text-on-surface-variant">Avg. Rating</span>
                    <span className="material-symbols-outlined text-[15px] text-on-surface-variant" aria-hidden="true">
                      star
                    </span>
                  </div>
                  <p className="font-headline text-2xl font-bold text-primary tabular-nums">
                    {initialData.feedbackSummary.avg_rating.toFixed(1)} / 5.0
                  </p>
                  <p className="font-label text-[11px] text-status-open">
                    {initialData.feedbackSummary.total_reviews} ulasan masuk
                  </p>
                </article>

                <article className="rounded-md bg-surface border border-outline-variant p-3.5 flex flex-col justify-between gap-2">
                  <div className="flex items-center justify-between">
                    <span className="font-label text-xs text-on-surface-variant">Contact Clicks</span>
                    <span className="material-symbols-outlined text-[15px] text-on-surface-variant" aria-hidden="true">
                      ads_click
                    </span>
                  </div>
                  <p className="font-headline text-2xl font-bold text-primary tabular-nums">{totalClicks}</p>
                  <p className="font-label text-[11px] text-on-surface-variant">Semua saluran kontak</p>
                </article>

                <article className="rounded-md bg-surface border border-outline-variant p-3.5 flex flex-col justify-between gap-2">
                  <div className="flex items-center justify-between">
                    <span className="font-label text-xs text-on-surface-variant">Published Items</span>
                    <span className="material-symbols-outlined text-[15px] text-on-surface-variant" aria-hidden="true">
                      inventory_2
                    </span>
                  </div>
                  <p className="font-headline text-2xl font-bold text-primary tabular-nums">
                    {publishedCounts.totalPub} / {publishedCounts.totalAll}
                  </p>
                  <p className="font-label text-[11px] text-on-surface-variant">
                    {publishedCounts.needsConfirm} needs_confirmation
                  </p>
                </article>
              </section>

              {/* Row 2: Content Details (8 cols) + Feedback & Traffic (4 cols) */}
              <section className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-stretch">
                <article className="lg:col-span-8 rounded-md bg-surface border border-outline-variant p-4 flex flex-col gap-3">
                  <header className="flex items-center justify-between gap-2">
                    <h2 className="font-headline text-sm font-semibold text-primary">Content Details</h2>
                    <span className="font-mono text-[11px] text-on-surface-variant">
                      {initialData.userEmail}
                    </span>
                  </header>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="border-b border-outline-variant text-on-surface-variant">
                          <th className="pb-2 font-label font-medium">Section</th>
                          <th className="pb-2 font-label font-medium">Items</th>
                          <th className="pb-2 font-label font-medium">Published %</th>
                          <th className="pb-2 font-label font-medium text-right">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-outline-variant">
                        {[
                          {
                            name: 'Services',
                            count: services.length,
                            pub: publishedCounts.pubServices,
                            status: 'Tayang',
                            warn: false,
                          },
                          {
                            name: 'Projects',
                            count: projects.length,
                            pub: publishedCounts.pubProjects,
                            status:
                              publishedCounts.needsConfirm > 0
                                ? `${publishedCounts.needsConfirm} needs_confirmation`
                                : 'Tayang',
                            warn: publishedCounts.needsConfirm > 0,
                          },
                          {
                            name: 'Experience',
                            count: experiences.length,
                            pub: publishedCounts.pubExp,
                            status: 'Tayang',
                            warn: false,
                          },
                          {
                            name: 'Tools & Stack',
                            count: tools.length,
                            pub: tools.length,
                            status: 'Tayang',
                            warn: false,
                          },
                        ].map((row) => {
                          const pct = row.count ? Math.round((row.pub / row.count) * 100) : 0;
                          return (
                            <tr key={row.name}>
                              <td className="py-2.5 text-primary font-medium">{row.name}</td>
                              <td className="py-2.5">
                                <div className="flex flex-col gap-1 w-24">
                                  <span className="text-on-surface tabular-nums">{row.count}</span>
                                  <div className="h-1 w-full rounded-full bg-surface-container-high overflow-hidden">
                                    <div
                                      className="h-full bg-primary rounded-full"
                                      style={{ width: `${pct}%` }}
                                    />
                                  </div>
                                </div>
                              </td>
                              <td className="py-2.5 text-on-surface tabular-nums">{pct}%</td>
                              <td className="py-2.5 text-right">
                                <span
                                  className={`font-mono text-[11px] ${row.warn ? 'text-on-surface-variant' : 'text-status-open'
                                    }`}
                                >
                                  {row.status}
                                </span>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </article>

                <article className="lg:col-span-4 rounded-md bg-surface border border-outline-variant p-4 flex flex-col justify-between gap-3">
                  <div className="flex flex-col gap-3 text-xs">
                    <h2 className="font-headline text-sm font-semibold text-primary">
                      Feedback &amp; Traffic
                    </h2>
                    <div className="flex flex-col gap-1">
                      <span className="text-on-surface-variant font-medium">
                        Feedbacks ({feedbacks.length})
                      </span>
                      <div className="flex justify-between">
                        <span className="text-on-surface-variant">Pujian</span>
                        <span className="text-primary tabular-nums">{feedbackCounts.pujian}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-on-surface-variant">Saran</span>
                        <span className="text-primary tabular-nums">{feedbackCounts.saran}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-on-surface-variant">Kritik</span>
                        <span className="text-primary tabular-nums">{feedbackCounts.kritik}</span>
                      </div>
                    </div>
                    <div className="flex flex-col gap-1 pt-2 border-t border-outline-variant">
                      <span className="text-on-surface-variant font-medium">Quick Actions</span>
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        <button
                          type="button"
                          onClick={() => selectView('feedback')}
                          className="rounded-sm border border-outline-variant px-2 py-1 text-[11px] text-primary hover:border-primary"
                        >
                          Buka Feedback
                        </button>
                        <a
                          href="/api/admin/content?export=1"
                          className="rounded-sm border border-outline-variant px-2 py-1 text-[11px] text-primary hover:border-primary"
                        >
                          Backup JSON
                        </a>
                      </div>
                    </div>
                  </div>
                  <footer className="pt-2 border-t border-outline-variant flex items-center justify-between text-xs">
                    <span className="font-semibold text-primary">Average Rating</span>
                    <span className="font-headline font-bold text-primary tabular-nums">
                      {initialData.feedbackSummary.avg_rating.toFixed(1)} / 5.0
                    </span>
                  </footer>
                </article>
              </section>

              {/* Row 3: Overview Spline Area Chart */}
              <section className="rounded-md bg-surface border border-outline-variant p-4 flex flex-col gap-3">
                <header className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <h2 className="font-headline text-sm font-semibold text-primary">Overview</h2>
                    <span className="inline-flex items-center gap-1 rounded-full border border-status-open/30 bg-status-open/10 px-2 py-0.5 font-mono text-[10px] text-status-open">
                      <span className="h-1.5 w-1.5 rounded-full bg-status-open animate-pulse" />
                      Realtime
                    </span>
                  </div>
                  <div
                    role="tablist"
                    aria-label="Overview metric"
                    className="grid grid-cols-3 border border-outline-variant rounded-md overflow-hidden text-left"
                  >
                    <button
                      type="button"
                      role="tab"
                      aria-selected={chartMetric === 'views'}
                      onClick={() => setChartMetric('views')}
                      className={`px-3 py-1.5 border-r border-outline-variant ${chartMetric === 'views' ? 'bg-surface-container' : 'hover:bg-surface-container-low'
                        }`}
                    >
                      <span className="block text-[11px] text-on-surface-variant">Page Views</span>
                      <span className="block font-headline text-sm font-bold text-primary tabular-nums">
                        {totalViews}
                      </span>
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={chartMetric === 'clicks'}
                      onClick={() => setChartMetric('clicks')}
                      className={`px-3 py-1.5 border-r border-outline-variant ${chartMetric === 'clicks' ? 'bg-surface-container' : 'hover:bg-surface-container-low'
                        }`}
                    >
                      <span className="block text-[11px] text-on-surface-variant">Contact Clicks</span>
                      <span className="block font-headline text-sm font-bold text-primary tabular-nums">
                        {totalClicks}
                      </span>
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={chartMetric === 'feedback'}
                      onClick={() => setChartMetric('feedback')}
                      className={`px-3 py-1.5 ${chartMetric === 'feedback' ? 'bg-surface-container' : 'hover:bg-surface-container-low'
                        }`}
                    >
                      <span className="block text-[11px] text-on-surface-variant">Feedbacks</span>
                      <span className="block font-headline text-sm font-bold text-primary tabular-nums">
                        {feedbacks.length}
                      </span>
                    </button>
                  </div>
                </header>

                {(() => {
                  const now = new Date();
                  const dayBuckets: { key: string; label: string; value: number }[] = [];

                  const countByDay = new Map<string, number>();
                  if (chartMetric === 'views') {
                    for (const d of initialData.traffic.daily) {
                      const key = String(d.day).slice(0, 10);
                      countByDay.set(key, (countByDay.get(key) ?? 0) + Number(d.views || 0));
                    }
                  } else if (chartMetric === 'clicks') {
                    for (const iso of initialData.traffic.clickDates ?? []) {
                      const key = String(iso).slice(0, 10);
                      countByDay.set(key, (countByDay.get(key) ?? 0) + 1);
                    }
                  } else {
                    for (const fb of feedbacks) {
                      const key = String(fb.created_at).slice(0, 10);
                      countByDay.set(key, (countByDay.get(key) ?? 0) + 1);
                    }
                  }

                  if (timeRange === '12m') {
                    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
                    for (let m = 11; m >= 0; m--) {
                      const d = new Date(now.getFullYear(), now.getMonth() - m, 1);
                      const prefix = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
                      let sum = 0;
                      countByDay.forEach((v, k) => {
                        if (k.startsWith(prefix)) sum += v;
                      });
                      dayBuckets.push({
                        key: prefix,
                        label: monthNames[d.getMonth()],
                        value: sum,
                      });
                    }
                  } else {
                    const numDays = timeRange === 'yesterday' ? 2 : timeRange === '7d' ? 7 : 30;
                    for (let i = numDays - 1; i >= 0; i--) {
                      const d = new Date(now);
                      d.setDate(now.getDate() - i);
                      const key = d.toISOString().slice(0, 10);
                      const label = `${d.getDate()}/${d.getMonth() + 1}`;
                      dayBuckets.push({
                        key,
                        label,
                        value: countByDay.get(key) ?? 0,
                      });
                    }
                  }

                  const maxRaw = Math.max(0, ...dayBuckets.map((b) => b.value));
                  const niceMax = maxRaw <= 4 ? 4 : Math.ceil(maxRaw / 4) * 4;
                  const yTicks = [niceMax, (niceMax * 3) / 4, niceMax / 2, niceMax / 4, 0];

                  const xStart = 48;
                  const xEnd = 944;
                  const yTop = 14;
                  const yBottom = 150;
                  const pts = dayBuckets.map((b, i) => {
                    const x =
                      dayBuckets.length === 1
                        ? (xStart + xEnd) / 2
                        : xStart + (i * (xEnd - xStart)) / (dayBuckets.length - 1);
                    const y = yBottom - (b.value / niceMax) * (yBottom - yTop);
                    return { x, y, ...b };
                  });

                  const buildSmoothPath = (points: typeof pts) => {
                    if (points.length === 0) return '';
                    if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
                    let d = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
                    for (let i = 0; i < points.length - 1; i++) {
                      const p0 = points[i];
                      const p1 = points[i + 1];
                      const cx = ((p0.x + p1.x) / 2).toFixed(1);
                      d += ` C ${cx} ${p0.y.toFixed(1)}, ${cx} ${p1.y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
                    }
                    return d;
                  };

                  const linePath = buildSmoothPath(pts);
                  const areaPath =
                    pts.length > 0
                      ? `${linePath} L ${pts[pts.length - 1].x.toFixed(1)} ${yBottom} L ${pts[0].x.toFixed(1)} ${yBottom} Z`
                      : '';

                  const labelStep = pts.length > 14 ? Math.ceil(pts.length / 10) : 1;

                  return (
                    <div className="w-full pt-1">
                      <svg
                        viewBox="0 0 960 175"
                        className="w-full h-36 overflow-visible"
                        role="img"
                        aria-label="Realtime overview trend chart"
                      >
                        <defs>
                          <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="currentColor" stopOpacity="0.18" />
                            <stop offset="100%" stopColor="currentColor" stopOpacity="0.01" />
                          </linearGradient>
                        </defs>
                        <g className="text-on-surface-variant font-mono" fontSize="10">
                          {yTicks.map((tick, idx) => {
                            const y = yTop + idx * ((yBottom - yTop) / 4);
                            return (
                              <g key={idx}>
                                <line x1="48" y1={y} x2="944" y2={y} stroke="#2B2A2A" strokeWidth="1" />
                                <text x="38" y={y + 4} textAnchor="end" fill="#77767B">
                                  {tick}
                                </text>
                              </g>
                            );
                          })}
                        </g>
                        {areaPath && <path d={areaPath} fill="url(#areaGrad)" className="text-primary" />}
                        {linePath && (
                          <path
                            d={linePath}
                            fill="none"
                            stroke="#C9C6C7"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                          />
                        )}
                        {pts.map((p) => (
                          <circle
                            key={p.key}
                            cx={p.x}
                            cy={p.y}
                            r={p.value > 0 ? 3 : 2}
                            fill={p.value > 0 ? '#FFFFFF' : '#525252'}
                          >
                            <title>{`${p.label}: ${p.value}`}</title>
                          </circle>
                        ))}
                        <g className="font-mono" fontSize="10" fill="#77767B">
                          {pts.map((p, i) =>
                            i % labelStep === 0 || i === pts.length - 1 ? (
                              <text key={p.key} x={p.x} y="168" textAnchor="middle">
                                {p.label}
                              </text>
                            ) : null
                          )}
                        </g>
                      </svg>
                    </div>
                  );
                })()}
              </section>
            </div>
          )}

          {/* VIEW: HERO & ABOUT (ID & EN Side-by-Side) */}
          {view === 'hero' && (
            <div className="flex flex-col gap-gutter-xl">
              <section className="rounded-lg border border-outline-variant bg-surface p-gutter-lg flex flex-col gap-4">
                <h2 className="font-headline text-headline-md text-primary">Hero Section</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <label className="flex flex-col gap-1 text-mono-sm font-mono text-secondary">
                    NAMA LENGKAP
                    <input
                      value={hero.name}
                      onChange={(e) => setHero({ ...hero, name: e.target.value })}
                      className="rounded-md border border-outline-variant bg-surface-container-low px-3 py-2 text-body-md text-primary font-body"
                    />
                  </label>
                  <label className="flex flex-col gap-1 text-mono-sm font-mono text-secondary">
                    PHOTO URL
                    <input
                      value={hero.photo_url ?? ''}
                      onChange={(e) => setHero({ ...hero, photo_url: e.target.value })}
                      className="rounded-md border border-outline-variant bg-surface-container-low px-3 py-2 text-body-md text-primary font-body"
                    />
                  </label>
                  <label className="flex flex-col gap-1 text-mono-sm font-mono text-secondary">
                    TITLE (ID)
                    <input
                      value={hero.title_id ?? ''}
                      onChange={(e) => {
                        const val = e.target.value;
                        setHero((prev) => ({ ...prev, title_id: val }));
                        scheduleAutoTranslate('hero-title', val, 'id', 'en', (t) =>
                          setHero((prev) => ({ ...prev, title_en: t }))
                        );
                      }}
                      className="rounded-md border border-outline-variant bg-surface-container-low px-3 py-2 text-body-md text-primary font-body"
                    />
                  </label>
                  <label className="flex flex-col gap-1 text-mono-sm font-mono text-secondary">
                    TITLE (EN)
                    <input
                      value={hero.title_en ?? ''}
                      onChange={(e) => {
                        const val = e.target.value;
                        setHero((prev) => ({ ...prev, title_en: val }));
                        scheduleAutoTranslate('hero-title', val, 'en', 'id', (t) =>
                          setHero((prev) => ({ ...prev, title_id: t }))
                        );
                      }}
                      className="rounded-md border border-outline-variant bg-surface-container-low px-3 py-2 text-body-md text-primary font-body"
                    />
                  </label>
                  <label className="flex flex-col gap-1 text-mono-sm font-mono text-secondary">
                    TAGLINE (ID)
                    <textarea
                      rows={3}
                      value={hero.tagline_id ?? ''}
                      onChange={(e) => {
                        const val = e.target.value;
                        setHero((prev) => ({ ...prev, tagline_id: val }));
                        scheduleAutoTranslate('hero-tagline', val, 'id', 'en', (t) =>
                          setHero((prev) => ({ ...prev, tagline_en: t }))
                        );
                      }}
                      className="rounded-md border border-outline-variant bg-surface-container-low px-3 py-2 text-body-md text-primary font-body"
                    />
                  </label>
                  <label className="flex flex-col gap-1 text-mono-sm font-mono text-secondary">
                    TAGLINE (EN)
                    <textarea
                      rows={3}
                      value={hero.tagline_en ?? ''}
                      onChange={(e) => {
                        const val = e.target.value;
                        setHero((prev) => ({ ...prev, tagline_en: val }));
                        scheduleAutoTranslate('hero-tagline', val, 'en', 'id', (t) =>
                          setHero((prev) => ({ ...prev, tagline_id: t }))
                        );
                      }}
                      className="rounded-md border border-outline-variant bg-surface-container-low px-3 py-2 text-body-md text-primary font-body"
                    />
                  </label>
                </div>
                <button
                  type="button"
                  disabled={saving}
                  onClick={async () => {
                    const ok = await apiCall({ table: 'hero', action: 'singleton', data: hero });
                    if (ok) showToast('Hero berhasil disimpan.');
                  }}
                  className="btn-metallic self-start rounded-full px-6 py-2.5 text-label-lg"
                >
                  Simpan Hero
                </button>
              </section>

              <section className="rounded-lg border border-outline-variant bg-surface p-gutter-lg flex flex-col gap-4">
                <h2 className="font-headline text-headline-md text-primary">About Me</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <label className="flex flex-col gap-1 text-mono-sm font-mono text-secondary">
                    BIO (ID)
                    <textarea
                      rows={6}
                      value={about.body_id ?? ''}
                      onChange={(e) => {
                        const val = e.target.value;
                        setAbout((prev) => ({ ...prev, body_id: val }));
                        scheduleAutoTranslate('about-bio', val, 'id', 'en', (t) =>
                          setAbout((prev) => ({ ...prev, body_en: t }))
                        );
                      }}
                      className="rounded-md border border-outline-variant bg-surface-container-low px-3 py-2 text-body-md text-primary font-body"
                    />
                  </label>
                  <label className="flex flex-col gap-1 text-mono-sm font-mono text-secondary">
                    BIO (EN)
                    <textarea
                      rows={6}
                      value={about.body_en ?? ''}
                      onChange={(e) => {
                        const val = e.target.value;
                        setAbout((prev) => ({ ...prev, body_en: val }));
                        scheduleAutoTranslate('about-bio', val, 'en', 'id', (t) =>
                          setAbout((prev) => ({ ...prev, body_id: t }))
                        );
                      }}
                      className="rounded-md border border-outline-variant bg-surface-container-low px-3 py-2 text-body-md text-primary font-body"
                    />
                  </label>
                </div>
                <button
                  type="button"
                  disabled={saving}
                  onClick={async () => {
                    const ok = await apiCall({ table: 'about', action: 'singleton', data: about });
                    if (ok) showToast('About berhasil disimpan.');
                  }}
                  className="btn-metallic self-start rounded-full px-6 py-2.5 text-label-lg"
                >
                  Simpan About
                </button>
              </section>
            </div>
          )}

          {/* VIEW: SERVICES */}
          {view === 'services' && (
            <div className="flex flex-col gap-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setModalState({
                      table: 'services',
                      item: {
                        title_id: '',
                        title_en: '',
                        description_id: '',
                        description_en: '',
                        sort_order: services.length + 1,
                        is_published: true,
                      },
                    })
                  }
                  className="btn-metallic rounded-full px-5 py-2 text-label-md"
                >
                  + Tambah Layanan
                </button>
                <div className="inline-flex items-center gap-1 rounded-full border border-outline-variant bg-surface p-0.5">
                  <button
                    type="button"
                    onClick={() => saveUiPrefs({ listMode: 'grid' })}
                    className={`rounded-full px-3 py-1 font-mono text-[11px] transition-colors ${listMode === 'grid' ? 'bg-primary text-on-primary font-semibold' : 'text-on-surface-variant hover:text-primary'
                      }`}
                  >
                    Kartu
                  </button>
                  <button
                    type="button"
                    onClick={() => saveUiPrefs({ listMode: 'detail' })}
                    className={`rounded-full px-3 py-1 font-mono text-[11px] transition-colors ${listMode === 'detail' ? 'bg-primary text-on-primary font-semibold' : 'text-on-surface-variant hover:text-primary'
                      }`}
                  >
                    List Detail
                  </button>
                </div>
              </div>

              {listMode === 'detail' ? (
                <div className="rounded-lg border border-outline-variant bg-surface overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-outline-variant bg-surface-container-low font-mono text-[11px] text-secondary">
                      <tr>
                        <th className="px-3 py-2.5 w-12">#</th>
                        <th className="px-3 py-2.5 w-24">Status</th>
                        <th className="px-3 py-2.5">Judul Layanan</th>
                        <th className="px-3 py-2.5">Deskripsi</th>
                        <th className="px-3 py-2.5 text-right w-28">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-outline-variant">
                      {services.map((s) => (
                        <tr key={s.id} className="hover:bg-surface-container-low/50">
                          <td className="px-3 py-2.5 font-mono text-secondary">{s.sort_order}</td>
                          <td className="px-3 py-2.5 font-mono">{s.is_published ? 'Tayang' : 'Draf'}</td>
                          <td className="px-3 py-2.5 font-medium text-primary">{s.title_id}</td>
                          <td className="px-3 py-2.5 text-on-surface-variant max-w-md truncate">{s.description_id}</td>
                          <td className="px-3 py-2.5 text-right whitespace-nowrap space-x-3">
                            <button type="button" onClick={() => setModalState({ table: 'services', item: { ...s } })} className="text-primary hover:underline">Edit</button>
                            <button type="button" onClick={async () => { if (await apiCall({ table: 'services', action: 'delete', id: s.id })) { setServices((prev) => prev.filter((x) => x.id !== s.id)); showToast('Layanan dihapus.'); } }} className="text-error hover:underline">Hapus</button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {services.map((s) => (
                    <div
                      key={s.id}
                      className="rounded-lg border border-outline-variant bg-surface p-4 flex flex-col justify-between gap-3"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-mono-sm text-secondary">
                            #{s.sort_order} · {s.is_published ? 'Tayang' : 'Draf'}
                          </span>
                        </div>
                        <h3 className="mt-1 font-headline text-headline-sm text-primary">{s.title_id}</h3>
                        <p className="text-body-md text-on-surface-variant">{s.description_id}</p>
                      </div>
                      <div className="flex items-center gap-3 pt-2 border-t border-outline-variant">
                        <button
                          type="button"
                          onClick={() => setModalState({ table: 'services', item: { ...s } })}
                          className="text-label-md text-primary hover:underline"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            if (await apiCall({ table: 'services', action: 'delete', id: s.id })) {
                              setServices((prev) => prev.filter((x) => x.id !== s.id));
                              showToast('Layanan dihapus.');
                            }
                          }}
                          className="text-label-md text-error hover:underline"
                        >
                          Hapus
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* VIEW: PROJECTS */}
          {view === 'projects' && (
            <div className="flex flex-col gap-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setModalState({
                      table: 'projects',
                      item: {
                        title_id: '',
                        title_en: '',
                        description_id: '',
                        description_en: '',
                        category: 'web',
                        demo_url: '',
                        code_url: '',
                        preview_type: 'html',
                        preview_file_url: '',
                        preview_images: [],
                        image_url: '',
                        needs_confirmation: false,
                        sort_order: projects.length + 1,
                        is_published: true,
                      },
                    })
                  }
                  className="btn-metallic rounded-full px-5 py-2 text-label-md"
                >
                  + Tambah Karya
                </button>
                <div className="inline-flex items-center gap-1 rounded-full border border-outline-variant bg-surface p-0.5">
                  <button
                    type="button"
                    onClick={() => saveUiPrefs({ listMode: 'grid' })}
                    className={`rounded-full px-3 py-1 font-mono text-[11px] transition-colors ${listMode === 'grid' ? 'bg-primary text-on-primary font-semibold' : 'text-on-surface-variant hover:text-primary'
                      }`}
                  >
                    Kartu
                  </button>
                  <button
                    type="button"
                    onClick={() => saveUiPrefs({ listMode: 'detail' })}
                    className={`rounded-full px-3 py-1 font-mono text-[11px] transition-colors ${listMode === 'detail' ? 'bg-primary text-on-primary font-semibold' : 'text-on-surface-variant hover:text-primary'
                      }`}
                  >
                    List Detail
                  </button>
                </div>
              </div>

              {listMode === 'detail' ? (
                <div className="rounded-lg border border-outline-variant bg-surface overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-outline-variant bg-surface-container-low font-mono text-[11px] text-secondary">
                      <tr>
                        <th className="px-3 py-2.5 w-12">#</th>
                        <th className="px-3 py-2.5 w-24">Status</th>
                        <th className="px-3 py-2.5 w-24">Mode</th>
                        <th className="px-3 py-2.5">Judul Karya</th>
                        <th className="px-3 py-2.5">Deskripsi</th>
                        <th className="px-3 py-2.5 text-right w-28">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-outline-variant">
                      {projects.map((p) => (
                        <tr key={p.id} className="hover:bg-surface-container-low/50">
                          <td className="px-3 py-2.5 font-mono text-secondary">{p.sort_order}</td>
                          <td className="px-3 py-2.5 font-mono">{p.is_published ? 'Tayang' : 'Draf'}</td>
                          <td className="px-3 py-2.5 font-mono text-secondary">{p.preview_type}</td>
                          <td className="px-3 py-2.5 font-medium text-primary">{p.title_id}</td>
                          <td className="px-3 py-2.5 text-on-surface-variant max-w-md truncate">{p.description_id}</td>
                          <td className="px-3 py-2.5 text-right whitespace-nowrap space-x-3">
                            <button type="button" onClick={() => setModalState({ table: 'projects', item: { ...p } })} className="text-primary hover:underline">Edit</button>
                            <button type="button" onClick={async () => { if (await apiCall({ table: 'projects', action: 'delete', id: p.id })) { setProjects((prev) => prev.filter((x) => x.id !== p.id)); showToast('Karya dihapus.'); } }} className="text-error hover:underline">Hapus</button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {projects.map((p) => (
                    <div
                      key={p.id}
                      className="rounded-lg border border-outline-variant bg-surface p-4 flex flex-col justify-between gap-3"
                    >
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-mono-sm text-secondary">
                            #{p.sort_order} · {p.is_published ? 'Tayang' : 'Draf'} · {p.preview_type}
                          </span>
                          {p.needs_confirmation && (
                            <span className="rounded-full border border-error/50 bg-error/10 px-2 py-0.5 font-mono text-[11px] text-error">
                              needs_confirmation
                            </span>
                          )}
                        </div>
                        <h3 className="mt-1 font-headline text-headline-sm text-primary">{p.title_id}</h3>
                        <p className="text-body-md text-on-surface-variant">{p.description_id}</p>
                      </div>
                      <div className="flex items-center gap-3 pt-2 border-t border-outline-variant">
                        <button
                          type="button"
                          onClick={() => setModalState({ table: 'projects', item: { ...p } })}
                          className="text-label-md text-primary hover:underline"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            if (await apiCall({ table: 'projects', action: 'delete', id: p.id })) {
                              setProjects((prev) => prev.filter((x) => x.id !== p.id));
                              showToast('Karya dihapus.');
                            }
                          }}
                          className="text-label-md text-error hover:underline"
                        >
                          Hapus
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* VIEW: EXPERIENCE */}
          {view === 'experience' && (
            <div className="flex flex-col gap-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setModalState({
                      table: 'experiences',
                      item: {
                        role_id: '',
                        role_en: '',
                        company: '',
                        start_date: '',
                        end_date: '',
                        is_current: false,
                        bullets_id: [],
                        bullets_en: [],
                        sort_order: experiences.length + 1,
                        is_published: true,
                      },
                    })
                  }
                  className="btn-metallic rounded-full px-5 py-2 text-label-md"
                >
                  + Tambah Pengalaman
                </button>
                <div className="inline-flex items-center gap-1 rounded-full border border-outline-variant bg-surface p-0.5">
                  <button
                    type="button"
                    onClick={() => saveUiPrefs({ listMode: 'grid' })}
                    className={`rounded-full px-3 py-1 font-mono text-[11px] transition-colors ${listMode === 'grid' ? 'bg-primary text-on-primary font-semibold' : 'text-on-surface-variant hover:text-primary'
                      }`}
                  >
                    Kartu
                  </button>
                  <button
                    type="button"
                    onClick={() => saveUiPrefs({ listMode: 'detail' })}
                    className={`rounded-full px-3 py-1 font-mono text-[11px] transition-colors ${listMode === 'detail' ? 'bg-primary text-on-primary font-semibold' : 'text-on-surface-variant hover:text-primary'
                      }`}
                  >
                    List Detail
                  </button>
                </div>
              </div>

              {listMode === 'detail' ? (
                <div className="rounded-lg border border-outline-variant bg-surface overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-outline-variant bg-surface-container-low font-mono text-[11px] text-secondary">
                      <tr>
                        <th className="px-3 py-2.5 w-12">#</th>
                        <th className="px-3 py-2.5 w-24">Status</th>
                        <th className="px-3 py-2.5">Jabatan</th>
                        <th className="px-3 py-2.5">Perusahaan</th>
                        <th className="px-3 py-2.5">Periode</th>
                        <th className="px-3 py-2.5 text-right w-28">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-outline-variant">
                      {experiences.map((exp) => (
                        <tr key={exp.id} className="hover:bg-surface-container-low/50">
                          <td className="px-3 py-2.5 font-mono text-secondary">{exp.sort_order}</td>
                          <td className="px-3 py-2.5 font-mono">{exp.is_published ? 'Tayang' : 'Draf'}</td>
                          <td className="px-3 py-2.5 font-medium text-primary">{exp.role_id}</td>
                          <td className="px-3 py-2.5 text-on-surface-variant">{exp.company}</td>
                          <td className="px-3 py-2.5 font-mono text-secondary">
                            {exp.start_date} – {exp.is_current ? 'Sekarang' : exp.end_date}
                          </td>
                          <td className="px-3 py-2.5 text-right whitespace-nowrap space-x-3">
                            <button type="button" onClick={() => setModalState({ table: 'experiences', item: { ...exp } })} className="text-primary hover:underline">Edit</button>
                            <button type="button" onClick={async () => { if (await apiCall({ table: 'experiences', action: 'delete', id: exp.id })) { setExperiences((prev) => prev.filter((x) => x.id !== exp.id)); showToast('Pengalaman dihapus.'); } }} className="text-error hover:underline">Hapus</button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {experiences.map((exp) => (
                    <div
                      key={exp.id}
                      className="rounded-lg border border-outline-variant bg-surface p-4 flex flex-col justify-between gap-3"
                    >
                      <div>
                        <span className="font-mono text-mono-sm text-secondary">
                          #{exp.sort_order} · {exp.is_published ? 'Tayang' : 'Draf'}
                        </span>
                        <h3 className="mt-1 font-headline text-headline-sm text-primary">{exp.role_id}</h3>
                        <p className="text-body-md text-on-surface-variant">{exp.company}</p>
                      </div>
                      <div className="flex items-center gap-3 pt-2 border-t border-outline-variant">
                        <button
                          type="button"
                          onClick={() => setModalState({ table: 'experiences', item: { ...exp } })}
                          className="text-label-md text-primary hover:underline"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            if (await apiCall({ table: 'experiences', action: 'delete', id: exp.id })) {
                              setExperiences((prev) => prev.filter((x) => x.id !== exp.id));
                              showToast('Pengalaman dihapus.');
                            }
                          }}
                          className="text-label-md text-error hover:underline"
                        >
                          Hapus
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* VIEW: CERTIFICATIONS */}
          {view === 'certifications' && (
            <div className="flex flex-col gap-4">
              <button
                type="button"
                onClick={() =>
                  setModalState({
                    table: 'certifications',
                    item: {
                      title_id: '',
                      title_en: '',
                      status_id: 'Tersertifikasi',
                      status_en: 'Certified',
                      sort_order: certifications.length + 1,
                      is_published: true,
                    },
                  })
                }
                className="btn-metallic self-start rounded-full px-5 py-2 text-label-md"
              >
                + Tambah Sertifikasi
              </button>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {certifications.map((c) => (
                  <div
                    key={c.id}
                    className="rounded-lg border border-outline-variant bg-surface p-4 flex items-center justify-between gap-3"
                  >
                    <div>
                      <h3 className="font-headline text-headline-sm text-primary">{c.title_id}</h3>
                      <p className="font-mono text-mono-sm text-status-open">{c.status_id}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => setModalState({ table: 'certifications', item: { ...c } })}
                        className="text-label-md text-primary hover:underline"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          if (await apiCall({ table: 'certifications', action: 'delete', id: c.id })) {
                            setCertifications((prev) => prev.filter((x) => x.id !== c.id));
                            showToast('Sertifikasi dihapus.');
                          }
                        }}
                        className="text-label-md text-error hover:underline"
                      >
                        Hapus
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* VIEW: TOOLS */}
          {view === 'tools' && (
            <div className="flex flex-col gap-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setModalState({
                      table: 'tools',
                      item: {
                        name: '',
                        category: 'data',
                        role_id: '',
                        role_en: '',
                        sort_order: tools.length + 1,
                      },
                    })
                  }
                  className="btn-metallic rounded-full px-5 py-2 text-label-md"
                >
                  + Tambah Tool
                </button>
                <div className="inline-flex items-center gap-1 rounded-full border border-outline-variant bg-surface p-0.5">
                  <button
                    type="button"
                    onClick={() => saveUiPrefs({ listMode: 'grid' })}
                    className={`rounded-full px-3 py-1 font-mono text-[11px] transition-colors ${listMode === 'grid' ? 'bg-primary text-on-primary font-semibold' : 'text-on-surface-variant hover:text-primary'
                      }`}
                  >
                    Kartu
                  </button>
                  <button
                    type="button"
                    onClick={() => saveUiPrefs({ listMode: 'detail' })}
                    className={`rounded-full px-3 py-1 font-mono text-[11px] transition-colors ${listMode === 'detail' ? 'bg-primary text-on-primary font-semibold' : 'text-on-surface-variant hover:text-primary'
                      }`}
                  >
                    List Detail
                  </button>
                </div>
              </div>

              {listMode === 'detail' ? (
                <div className="rounded-lg border border-outline-variant bg-surface overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-outline-variant bg-surface-container-low font-mono text-[11px] text-secondary">
                      <tr>
                        <th className="px-3 py-2.5 w-12">#</th>
                        <th className="px-3 py-2.5 w-28">Kategori</th>
                        <th className="px-3 py-2.5">Nama Tool</th>
                        <th className="px-3 py-2.5">Peran</th>
                        <th className="px-3 py-2.5 text-right w-28">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-outline-variant">
                      {tools.map((t) => (
                        <tr key={t.id} className="hover:bg-surface-container-low/50">
                          <td className="px-3 py-2.5 font-mono text-secondary">{t.sort_order}</td>
                          <td className="px-3 py-2.5 font-mono text-secondary">{t.category}</td>
                          <td className="px-3 py-2.5 font-medium text-primary">{t.name}</td>
                          <td className="px-3 py-2.5 text-on-surface-variant">{t.role_id}</td>
                          <td className="px-3 py-2.5 text-right whitespace-nowrap space-x-3">
                            <button type="button" onClick={() => setModalState({ table: 'tools', item: { ...t } })} className="text-primary hover:underline">Edit</button>
                            <button type="button" onClick={async () => { if (await apiCall({ table: 'tools', action: 'delete', id: t.id })) { setTools((prev) => prev.filter((x) => x.id !== t.id)); showToast('Tool dihapus.'); } }} className="text-error hover:underline">Hapus</button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {tools.map((t) => (
                    <div
                      key={t.id}
                      className="rounded-lg border border-outline-variant bg-surface p-4 flex flex-col justify-between gap-3"
                    >
                      <div>
                        <span className="font-mono text-mono-sm text-secondary">{t.category}</span>
                        <h3 className="mt-1 font-headline text-headline-sm text-primary">{t.name}</h3>
                        <p className="text-body-md text-on-surface-variant">{t.role_id}</p>
                      </div>
                      <div className="flex items-center gap-3 pt-2 border-t border-outline-variant">
                        <button
                          type="button"
                          onClick={() => setModalState({ table: 'tools', item: { ...t } })}
                          className="text-label-md text-primary hover:underline"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            if (await apiCall({ table: 'tools', action: 'delete', id: t.id })) {
                              setTools((prev) => prev.filter((x) => x.id !== t.id));
                              showToast('Tool dihapus.');
                            }
                          }}
                          className="text-label-md text-error hover:underline"
                        >
                          Hapus
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* VIEW: CONTACT */}
          {view === 'contact' && (
            <div className="flex flex-col gap-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setModalState({
                      table: 'contacts',
                      item: {
                        type: 'whatsapp',
                        label: '',
                        url: '',
                        sort_order: contacts.length + 1,
                        is_published: true,
                      },
                    })
                  }
                  className="btn-metallic rounded-full px-5 py-2 text-label-md"
                >
                  + Tambah Kontak
                </button>
                <div className="inline-flex items-center gap-1 rounded-full border border-outline-variant bg-surface p-0.5">
                  <button
                    type="button"
                    onClick={() => saveUiPrefs({ listMode: 'grid' })}
                    className={`rounded-full px-3 py-1 font-mono text-[11px] transition-colors ${listMode === 'grid' ? 'bg-primary text-on-primary font-semibold' : 'text-on-surface-variant hover:text-primary'
                      }`}
                  >
                    Kartu
                  </button>
                  <button
                    type="button"
                    onClick={() => saveUiPrefs({ listMode: 'detail' })}
                    className={`rounded-full px-3 py-1 font-mono text-[11px] transition-colors ${listMode === 'detail' ? 'bg-primary text-on-primary font-semibold' : 'text-on-surface-variant hover:text-primary'
                      }`}
                  >
                    List Detail
                  </button>
                </div>
              </div>

              {listMode === 'detail' ? (
                <div className="rounded-lg border border-outline-variant bg-surface overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-outline-variant bg-surface-container-low font-mono text-[11px] text-secondary">
                      <tr>
                        <th className="px-3 py-2.5 w-12">#</th>
                        <th className="px-3 py-2.5 w-24">Saluran</th>
                        <th className="px-3 py-2.5">Label Tampil</th>
                        <th className="px-3 py-2.5">URL Tujuan</th>
                        <th className="px-3 py-2.5 text-right w-28">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-outline-variant">
                      {contacts.map((c) => (
                        <tr key={c.id} className="hover:bg-surface-container-low/50">
                          <td className="px-3 py-2.5 font-mono text-secondary">{c.sort_order}</td>
                          <td className="px-3 py-2.5 font-mono uppercase text-secondary">{c.type}</td>
                          <td className="px-3 py-2.5 font-medium text-primary">{c.label}</td>
                          <td className="px-3 py-2.5 font-mono text-on-surface-variant max-w-md truncate">{c.url}</td>
                          <td className="px-3 py-2.5 text-right whitespace-nowrap space-x-3">
                            <button type="button" onClick={() => setModalState({ table: 'contacts', item: { ...c } })} className="text-primary hover:underline">Edit</button>
                            <button type="button" onClick={async () => { if (await apiCall({ table: 'contacts', action: 'delete', id: c.id })) { setContacts((prev) => prev.filter((x) => x.id !== c.id)); showToast('Kontak dihapus.'); } }} className="text-error hover:underline">Hapus</button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {contacts.map((c) => (
                    <div
                      key={c.id}
                      className="rounded-lg border border-outline-variant bg-surface p-4 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <span className="font-mono text-mono-sm uppercase text-secondary">{c.type}</span>
                        <h3 className="font-headline text-headline-sm text-primary truncate">{c.label}</h3>
                        <p className="text-body-md text-on-surface-variant truncate">{c.url}</p>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <button
                          type="button"
                          onClick={() => setModalState({ table: 'contacts', item: { ...c } })}
                          className="text-label-md text-primary hover:underline"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            if (await apiCall({ table: 'contacts', action: 'delete', id: c.id })) {
                              setContacts((prev) => prev.filter((x) => x.id !== c.id));
                              showToast('Kontak dihapus.');
                            }
                          }}
                          className="text-label-md text-error hover:underline"
                        >
                          Hapus
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* VIEW: FEEDBACK */}
          {view === 'feedback' && (
            <div className="flex flex-col gap-4">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-wrap gap-2">
                  {(['Semua', 'Saran', 'Kritik', 'Pujian'] as const).map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setFeedbackFilter(cat)}
                      className={`rounded-full px-4 py-1.5 font-mono text-mono-sm border ${feedbackFilter === cat
                        ? 'bg-primary text-on-primary border-primary font-semibold'
                        : 'border-outline-variant bg-surface text-on-surface-variant'
                        }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
                <span className="font-mono text-mono-sm text-primary">
                  Rata-rata: {initialData.feedbackSummary.avg_rating.toFixed(1)} / 5.0 (
                  {initialData.feedbackSummary.total_reviews} ulasan)
                </span>
              </div>

              {filteredFeedbacks.length === 0 ? (
                <div className="rounded-lg border border-outline-variant bg-surface p-8 text-center text-body-md text-on-surface-variant">
                  Belum ada masukan pada kategori ini.
                </div>
              ) : (
                <div className="flex flex-col gap-3">
                  {filteredFeedbacks.map((fb) => (
                    <div
                      key={fb.id}
                      className={`rounded-lg border p-4 flex flex-col gap-2 ${fb.is_read
                        ? 'border-outline-variant bg-surface'
                        : 'border-primary/60 bg-surface-container-low'
                        }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="font-headline text-headline-sm text-primary">
                            {fb.sender_name}
                          </span>
                          <span className="rounded-full border border-outline-variant px-2.5 py-0.5 font-mono text-mono-sm text-secondary">
                            {fb.category}
                          </span>
                          <span className="font-mono text-mono-sm text-primary">★ {fb.rating}/5</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={async () => {
                              const nextRead = !fb.is_read;
                              if (
                                await apiCall({
                                  table: 'feedbacks',
                                  action: 'upsert',
                                  id: fb.id,
                                  data: { is_read: nextRead },
                                })
                              ) {
                                setFeedbacks((prev) =>
                                  prev.map((x) => (x.id === fb.id ? { ...x, is_read: nextRead } : x))
                                );
                              }
                            }}
                            className="font-mono text-mono-sm text-primary hover:underline"
                          >
                            {fb.is_read ? 'Tandai Belum Dibaca' : 'Tandai Dibaca'}
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              if (await apiCall({ table: 'feedbacks', action: 'delete', id: fb.id })) {
                                setFeedbacks((prev) => prev.filter((x) => x.id !== fb.id));
                                showToast('Masukan dihapus.');
                              }
                            }}
                            className="font-mono text-mono-sm text-error hover:underline"
                          >
                            Hapus
                          </button>
                        </div>
                      </div>
                      <p className="text-body-md text-on-surface-variant">{fb.message}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* VIEW: TRAFFIC & CLICKS */}
          {(view === 'traffic' || view === 'clicks') && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg">
              <div className="rounded-lg border border-outline-variant bg-surface p-gutter-lg">
                <h2 className="font-headline text-headline-sm text-primary">Kunjungan Harian (30 Hari)</h2>
                <ul className="mt-4 divide-y divide-outline-variant">
                  {initialData.traffic.daily.length === 0 ? (
                    <li className="py-3 text-body-md text-on-surface-variant">Belum ada data trafik.</li>
                  ) : (
                    initialData.traffic.daily.map((d) => (
                      <li key={d.day} className="py-2 flex justify-between font-mono text-mono-sm">
                        <span className="text-on-surface-variant">{d.day}</span>
                        <span className="text-primary">{d.views} views</span>
                      </li>
                    ))
                  )}
                </ul>
              </div>

              <div className="rounded-lg border border-outline-variant bg-surface p-gutter-lg">
                <h2 className="font-headline text-headline-sm text-primary">
                  {view === 'clicks' ? 'Click Events' : 'Halaman Populer & Sumber'}
                </h2>
                <ul className="mt-4 divide-y divide-outline-variant">
                  {(view === 'clicks'
                    ? initialData.traffic.clicks.map((c) => ({ k: c.event_type, v: `${c.clicks} klik` }))
                    : initialData.traffic.topPages.map((p) => ({ k: p.path, v: `${p.views} views` }))
                  ).map((row) => (
                    <li key={row.k} className="py-2 flex justify-between font-mono text-mono-sm">
                      <span className="text-on-surface-variant">{row.k}</span>
                      <span className="text-primary">{row.v}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {/* VIEW: MEDIA (Compact Upload + Windows File Explorer Views) */}
          {view === 'media' && (() => {
            const q = mediaSearch.trim().toLowerCase();
            const filteredMedia = media
              .filter((m) =>
                !q ||
                m.path.toLowerCase().includes(q) ||
                (m.alt_id ?? '').toLowerCase().includes(q) ||
                (m.alt_en ?? '').toLowerCase().includes(q)
              )
              .slice()
              .sort((a, b) => {
                if (mediaSort === 'oldest') return a.created_at.localeCompare(b.created_at);
                if (mediaSort === 'name_asc') return a.path.localeCompare(b.path);
                if (mediaSort === 'name_desc') return b.path.localeCompare(a.path);
                return b.created_at.localeCompare(a.created_at);
              });

            return (
              <div className="flex flex-col gap-3">
                {/* Compact Single-Row Upload Bar */}
                <div className="rounded-lg border border-outline-variant bg-surface px-3 py-2 flex flex-wrap items-center gap-2">
                  <input
                    type="text"
                    placeholder="Alt (ID)"
                    value={uploadAltId}
                    onChange={(e) => {
                      const val = e.target.value;
                      setUploadAltId(val);
                      scheduleAutoTranslate('media-alt', val, 'id', 'en', (t) => setUploadAltEn(t));
                    }}
                    className="min-w-[130px] flex-1 rounded border border-outline-variant bg-surface-container-low px-2.5 py-1.5 text-xs text-primary"
                  />
                  <input
                    type="text"
                    placeholder="Alt (EN)"
                    value={uploadAltEn}
                    onChange={(e) => {
                      const val = e.target.value;
                      setUploadAltEn(val);
                      scheduleAutoTranslate('media-alt', val, 'en', 'id', (t) => setUploadAltId(t));
                    }}
                    className="min-w-[130px] flex-1 rounded border border-outline-variant bg-surface-container-low px-2.5 py-1.5 text-xs text-primary"
                  />
                  <label className="btn-metallic cursor-pointer inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 font-mono text-[11px] shrink-0">
                    <span className="material-symbols-outlined text-sm" aria-hidden="true">upload_file</span>
                    <span>+ Unggah Foto</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleUploadFile(file, 'image');
                        e.target.value = '';
                      }}
                      className="sr-only"
                    />
                  </label>
                </div>

                {/* Windows File Explorer Style Toolbar */}
                <div className="rounded-lg border border-outline-variant bg-surface px-3 py-2 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      type="search"
                      placeholder="Cari file..."
                      value={mediaSearch}
                      onChange={(e) => setMediaSearch(e.target.value)}
                      className="w-44 rounded border border-outline-variant bg-surface-container-low px-2.5 py-1 text-xs text-primary"
                    />
                    <select
                      value={mediaSort}
                      onChange={(e) => saveUiPrefs({ mediaSort: e.target.value as typeof mediaSort })}
                      aria-label="Urutkan media"
                      className="rounded border border-outline-variant bg-surface-container-low px-2.5 py-1 font-mono text-[11px] text-primary"
                    >
                      <option value="newest">Terbaru</option>
                      <option value="oldest">Terlama</option>
                      <option value="name_asc">Nama (A–Z)</option>
                      <option value="name_desc">Nama (Z–A)</option>
                    </select>
                    <span className="font-mono text-[11px] text-secondary">
                      {filteredMedia.length} item
                    </span>
                  </div>

                  <div className="inline-flex items-center gap-1 rounded-full border border-outline-variant bg-surface-container-low p-0.5">
                    {(
                      [
                        { id: 'xl', label: 'Extra Large' },
                        { id: 'medium', label: 'Medium' },
                        { id: 'list', label: 'List' },
                        { id: 'details', label: 'Details' },
                      ] as const
                    ).map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => saveUiPrefs({ mediaViewMode: m.id })}
                        className={`rounded-full px-2.5 py-1 font-mono text-[10px] transition-colors ${mediaViewMode === m.id
                            ? 'bg-primary text-on-primary font-semibold'
                            : 'text-on-surface-variant hover:text-primary'
                          }`}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Explorer Views */}
                {mediaViewMode === 'details' ? (
                  <div className="rounded-lg border border-outline-variant bg-surface overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="border-b border-outline-variant bg-surface-container-low font-mono text-[11px] text-secondary">
                        <tr>
                          <th className="px-3 py-2 w-16">Preview</th>
                          <th className="px-3 py-2">Nama File</th>
                          <th className="px-3 py-2">Alt Text (ID / EN)</th>
                          <th className="px-3 py-2 w-28">Tanggal</th>
                          <th className="px-3 py-2 text-right w-32">Aksi</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-outline-variant">
                        {filteredMedia.map((m) => (
                          <tr key={m.id} className="hover:bg-surface-container-low/50">
                            <td className="px-3 py-1.5">
                              <img src={m.url} alt={m.alt_id ?? m.path} className="h-8 w-12 rounded border border-outline-variant object-cover bg-surface-container-lowest" />
                            </td>
                            <td className="px-3 py-1.5 font-mono text-primary max-w-[220px] truncate">{m.path.split('/').pop() || m.path}</td>
                            <td className="px-3 py-1.5 text-on-surface-variant max-w-[260px] truncate">
                              {m.alt_id || '-'} / {m.alt_en || '-'}
                            </td>
                            <td className="px-3 py-1.5 font-mono text-secondary">
                              {String(m.created_at).slice(0, 10)}
                            </td>
                            <td className="px-3 py-1.5 text-right whitespace-nowrap space-x-3">
                              <button type="button" onClick={() => { navigator.clipboard.writeText(m.url); showToast('URL disalin.'); }} className="text-primary hover:underline">Salin URL</button>
                              <button type="button" onClick={async () => { if (await apiCall({ table: 'media', action: 'delete', id: m.id })) { setMedia((prev) => prev.filter((x) => x.id !== m.id)); showToast('Media dihapus.'); } }} className="text-error hover:underline">Hapus</button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : mediaViewMode === 'list' ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                    {filteredMedia.map((m) => (
                      <div
                        key={m.id}
                        className="rounded-md border border-outline-variant bg-surface px-2.5 py-2 flex items-center justify-between gap-2 hover:border-primary/60"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <img src={m.url} alt={m.alt_id ?? m.path} className="h-7 w-10 shrink-0 rounded border border-outline-variant object-cover bg-surface-container-lowest" />
                          <span className="font-mono text-[11px] text-primary truncate">{m.path.split('/').pop() || m.path}</span>
                        </div>
                        <div className="flex items-center gap-2 shrink-0 text-[11px]">
                          <button type="button" onClick={() => { navigator.clipboard.writeText(m.url); showToast('URL disalin.'); }} className="text-primary hover:underline">Salin</button>
                          <button type="button" onClick={async () => { if (await apiCall({ table: 'media', action: 'delete', id: m.id })) { setMedia((prev) => prev.filter((x) => x.id !== m.id)); showToast('Media dihapus.'); } }} className="text-error hover:underline">Hapus</button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div
                    className={`grid gap-3 ${mediaViewMode === 'xl'
                        ? 'grid-cols-1 sm:grid-cols-2'
                        : 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4'
                      }`}
                  >
                    {filteredMedia.map((m) => (
                      <div
                        key={m.id}
                        className="rounded-lg border border-outline-variant bg-surface overflow-hidden flex flex-col"
                      >
                        <div className="aspect-video bg-surface-container-lowest flex items-center justify-center overflow-hidden border-b border-outline-variant">
                          <img src={m.url} alt={m.alt_id ?? m.path} className="h-full w-full object-contain" />
                        </div>
                        <div className="p-2.5 flex items-center justify-between gap-2">
                          <span className="font-mono text-[11px] text-primary truncate">{m.path.split('/').pop() || m.path}</span>
                          <div className="flex items-center gap-2 shrink-0 text-xs">
                            <button
                              type="button"
                              onClick={() => {
                                navigator.clipboard.writeText(m.url);
                                showToast('URL disalin.');
                              }}
                              className="text-primary hover:underline"
                            >
                              Salin URL
                            </button>
                            <button
                              type="button"
                              onClick={async () => {
                                if (await apiCall({ table: 'media', action: 'delete', id: m.id })) {
                                  setMedia((prev) => prev.filter((x) => x.id !== m.id));
                                  showToast('Media dihapus.');
                                }
                              }}
                              className="text-error hover:underline"
                            >
                              Hapus
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })()}

          {/* VIEW: SETTINGS */}
          {view === 'settings' && (
            <div className="rounded-lg border border-outline-variant bg-surface p-gutter-lg flex flex-col gap-4 max-w-3xl">
              <h2 className="font-headline text-headline-md text-primary">SEO & Pengaturan Umum</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <label className="flex flex-col gap-1 font-mono text-mono-sm text-secondary">
                  SEO TITLE (ID)
                  <input
                    value={settings.seo_title?.value_id ?? ''}
                    onChange={(e) => {
                      const val = e.target.value;
                      setSettings((prev) => ({
                        ...prev,
                        seo_title: { ...prev.seo_title, value_id: val },
                      }));
                      scheduleAutoTranslate('seo-title', val, 'id', 'en', (t) =>
                        setSettings((prev) => ({
                          ...prev,
                          seo_title: { ...prev.seo_title, value_en: t },
                        }))
                      );
                    }}
                    className="rounded-md border border-outline-variant bg-surface-container-low px-3 py-2 text-body-md text-primary font-body"
                  />
                </label>
                <label className="flex flex-col gap-1 font-mono text-mono-sm text-secondary">
                  SEO TITLE (EN)
                  <input
                    value={settings.seo_title?.value_en ?? ''}
                    onChange={(e) => {
                      const val = e.target.value;
                      setSettings((prev) => ({
                        ...prev,
                        seo_title: { ...prev.seo_title, value_en: val },
                      }));
                      scheduleAutoTranslate('seo-title', val, 'en', 'id', (t) =>
                        setSettings((prev) => ({
                          ...prev,
                          seo_title: { ...prev.seo_title, value_id: t },
                        }))
                      );
                    }}
                    className="rounded-md border border-outline-variant bg-surface-container-low px-3 py-2 text-body-md text-primary font-body"
                  />
                </label>
              </div>
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  disabled={saving}
                  onClick={async () => {
                    const ok = await apiCall({
                      table: 'site_settings',
                      action: 'upsert',
                      data: {
                        key: 'seo_title',
                        value_id: settings.seo_title?.value_id ?? '',
                        value_en: settings.seo_title?.value_en ?? '',
                      },
                    });
                    if (ok) showToast('Pengaturan SEO disimpan.');
                  }}
                  className="btn-metallic rounded-full px-6 py-2.5 text-label-lg"
                >
                  Simpan Pengaturan
                </button>
                <a
                  href="/api/admin/content?export=1"
                  className="rounded-full border border-outline-variant bg-surface-container-low px-5 py-2.5 font-mono text-mono-sm text-primary hover:border-primary"
                >
                  Download Backup (JSON)
                </a>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Shared Add/Edit Modal + Optional Side Help Panel */}
      {modalState && modalState.item && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-background/85 backdrop-blur-md p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setModalState(null);
              setActiveHelpKey(null);
            }
          }}
        >
          <div className="flex flex-col lg:flex-row items-start justify-center gap-4 w-full max-w-5xl max-h-[88vh] transition-all duration-300 ease-out">
            <div className="w-full max-w-2xl mx-auto lg:mx-0 max-h-[88vh] overflow-y-auto thin-scroll rounded-xl border border-outline-variant bg-surface p-gutter-lg flex flex-col gap-4 transition-all duration-300 ease-out">
              <div className="flex items-center justify-between border-b border-outline-variant pb-3">
                <h2 className="font-headline text-headline-md text-primary uppercase">
                  {modalState.item.id ? 'Edit Item' : 'Tambah Item'} ({modalState.table})
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    setModalState(null);
                    setActiveHelpKey(null);
                  }}
                  className="text-on-surface-variant hover:text-primary"
                >
                  <span className="material-symbols-outlined">close</span>
                </button>
              </div>

              {(() => {
                const entries = Object.entries(modalState.item).filter(
                  ([k]) => !['id', 'created_at', 'updated_at'].includes(k)
                );
                const regularEntries = entries.filter(([, v]) => typeof v !== 'boolean');
                const boolEntries = entries.filter(([, v]) => typeof v === 'boolean');

                const renderHelpBtn = (key: string, label: string) => (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setActiveHelpKey((curr) => (curr === key ? null : key));
                    }}
                    aria-label={`Keterangan ${label}`}
                    title="Lihat keterangan fungsi"
                    className={`inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full border text-[10px] font-mono transition-colors ${activeHelpKey === key
                      ? 'border-primary bg-primary text-on-primary'
                      : 'border-outline-variant text-on-surface-variant hover:border-primary hover:text-primary'
                      }`}
                  >
                    ?
                  </button>
                );

                const itemRecord = modalState.item;
                const isProjectModal = modalState.table === 'projects';
                const hasSlideImages =
                  isProjectModal &&
                  Array.isArray(itemRecord.preview_images) &&
                  itemRecord.preview_images.length > 0;
                const hasCardImage =
                  isProjectModal &&
                  typeof itemRecord.image_url === 'string' &&
                  itemRecord.image_url.trim().length > 0;
                const hasImageChoice = hasSlideImages || hasCardImage;
                const hasHtmlChoice =
                  isProjectModal &&
                  ((typeof itemRecord.preview_file_url === 'string' &&
                    itemRecord.preview_file_url.trim().length > 0) ||
                    (typeof itemRecord.demo_url === 'string' &&
                      itemRecord.demo_url.trim().length > 0));
                const availablePreviewOptions: Array<{ value: 'html' | 'image'; label: string }> = [];
                if (hasHtmlChoice) {
                  availablePreviewOptions.push({
                    value: 'html',
                    label:
                      typeof itemRecord.preview_file_url === 'string' && itemRecord.preview_file_url
                        ? 'Mini Browser (File HTML)'
                        : 'Mini Browser (Link Website Live)',
                  });
                }
                if (hasImageChoice) {
                  availablePreviewOptions.push({
                    value: 'image',
                    label: hasSlideImages
                      ? `Slide Gambar (${(itemRecord.preview_images as string[]).length} gambar)`
                      : 'Slide Gambar (Thumbnail 16:9)',
                  });
                }

                const handleModalFieldChange = (key: string, nextVal: unknown, wasArray: boolean) => {
                  setModalState((prev) =>
                    prev && prev.item
                      ? { ...prev, item: { ...prev.item, [key]: nextVal } }
                      : prev
                  );

                  const isIdField = key.endsWith('_id');
                  const isEnField = key.endsWith('_en');
                  if (!isIdField && !isEnField) return;

                  const pairKey = key.replace(/_(id|en)$/, isIdField ? '_en' : '_id');
                  if (!(pairKey in itemRecord)) return;

                  const fromLang: 'id' | 'en' = isIdField ? 'id' : 'en';
                  const toLang: 'id' | 'en' = isIdField ? 'en' : 'id';
                  const textForTranslate = Array.isArray(nextVal)
                    ? nextVal.join('\n')
                    : String(nextVal ?? '');

                  scheduleAutoTranslate(
                    `modal-${modalState.table}-${key.replace(/_(id|en)$/, '')}`,
                    textForTranslate,
                    fromLang,
                    toLang,
                    (translated) => {
                      const finalVal = wasArray
                        ? translated.split('\n').map((s) => s.trim()).filter(Boolean)
                        : translated;
                      setModalState((prev) =>
                        prev && prev.item
                          ? { ...prev, item: { ...prev.item, [pairKey]: finalVal } }
                          : prev
                      );
                    }
                  );
                };

                return (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 items-start">
                    {regularEntries.map(([key, val]) => {
                      const meta = FIELD_META[key] ?? {
                        label: key,
                        desc: 'Isi sesuai kebutuhan konten website.',
                      };
                      const displayVal = Array.isArray(val) ? val.join('\n') : String(val ?? '');
                      const isLong =
                        key.includes('description') ||
                        key.includes('bullets') ||
                        key.includes('preview_images');
                      const translatePairId = `modal-${modalState.table}-${key.replace(/_(id|en)$/, '')}`;
                      const isTranslating = Boolean(translatingKeys[translatePairId]);

                      if (isProjectModal && key === 'preview_type') {
                        return (
                          <div key={key} className="flex flex-col gap-1.5">
                            <div className="flex items-center gap-1.5 min-h-[20px]">
                              <span className="font-label text-xs font-medium text-secondary">
                                {meta.label}
                              </span>
                              {renderHelpBtn(key, meta.label)}
                            </div>
                            {availablePreviewOptions.length > 1 ? (
                              <select
                                value={String(val ?? availablePreviewOptions[0].value)}
                                onChange={(e) =>
                                  setModalState({
                                    ...modalState,
                                    item: {
                                      ...modalState.item!,
                                      preview_type: e.target.value,
                                    },
                                  })
                                }
                                className="rounded-md border border-outline-variant bg-surface-container-low px-3 py-2 text-body-md text-primary font-body"
                              >
                                {availablePreviewOptions.map((opt) => (
                                  <option key={opt.value} value={opt.value}>
                                    {opt.label}
                                  </option>
                                ))}
                              </select>
                            ) : (
                              <div className="rounded-md border border-outline-variant bg-surface-container-low px-3 py-2 text-body-md text-primary font-body flex items-center justify-between gap-2">
                                <span>
                                  {availablePreviewOptions[0]?.label ??
                                    (val === 'image' ? 'Slide Gambar (otomatis)' : 'Mini Browser HTML (otomatis)')}
                                </span>
                                <span className="font-mono text-[10px] uppercase text-status-open">
                                  AUTO
                                </span>
                              </div>
                            )}
                            <span className="font-mono text-[10px] text-status-open leading-tight">
                              ●{' '}
                              {availablePreviewOptions.length > 1
                                ? 'Lebih dari 1 jenis file terpasang — pilih mode di dropdown'
                                : meta.autoBadge}
                            </span>
                          </div>
                        );
                      }

                      return (
                        <div
                          key={key}
                          className={`flex flex-col gap-1.5 ${isLong ? 'md:col-span-2' : ''}`}
                        >
                          <div className="flex items-center gap-1.5 min-h-[20px]">
                            <span className="font-label text-xs font-medium text-secondary">
                              {meta.label}
                            </span>
                            {renderHelpBtn(key, meta.label)}
                            {isTranslating && (
                              <span className="font-mono text-[10px] text-status-open">
                                Menerjemahkan...
                              </span>
                            )}
                          </div>
                          {isLong ? (
                            <textarea
                              rows={3}
                              value={displayVal}
                              onChange={(e) =>
                                handleModalFieldChange(
                                  key,
                                  Array.isArray(val)
                                    ? e.target.value.split('\n').filter(Boolean)
                                    : e.target.value,
                                  Array.isArray(val)
                                )
                              }
                              className="rounded-md border border-outline-variant bg-surface-container-low px-3 py-2 text-body-md text-primary font-body"
                            />
                          ) : (
                            <input
                              type={typeof val === 'number' ? 'number' : 'text'}
                              value={displayVal}
                              onChange={(e) =>
                                handleModalFieldChange(
                                  key,
                                  typeof val === 'number'
                                    ? Number(e.target.value)
                                    : e.target.value,
                                  false
                                )
                              }
                              className="rounded-md border border-outline-variant bg-surface-container-low px-3 py-2 text-body-md text-primary font-body"
                            />
                          )}
                          {meta.autoBadge && (
                            <span className="font-mono text-[10px] text-status-open leading-tight">
                              ● {meta.autoBadge}
                            </span>
                          )}
                        </div>
                      );
                    })}

                    {boolEntries.length > 0 && (
                      <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                        {boolEntries.map(([key, val]) => {
                          const meta = FIELD_META[key] ?? {
                            label: key,
                            desc: 'Isi sesuai kebutuhan konten website.',
                          };
                          return (
                            <div
                              key={key}
                              className="flex items-center justify-between gap-2 rounded-md border border-outline-variant/60 bg-surface-container-low/50 px-3 py-2.5"
                            >
                              <label className="flex items-center gap-2 text-xs text-primary cursor-pointer">
                                <input
                                  type="checkbox"
                                  checked={Boolean(val)}
                                  onChange={(e) =>
                                    setModalState({
                                      ...modalState,
                                      item: { ...modalState.item!, [key]: e.target.checked },
                                    })
                                  }
                                />
                                <span>{meta.label}</span>
                              </label>
                              {renderHelpBtn(key, meta.label)}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })()}

              {modalState.table === 'projects' && (() => {
                const currentSlideImages = Array.isArray(modalState.item.preview_images)
                  ? (modalState.item.preview_images as string[])
                  : [];
                const uploadedImagePool = Array.from(new Set(currentSlideImages));
                const hasCardThumb =
                  typeof modalState.item.image_url === 'string' &&
                  modalState.item.image_url.trim().length > 0;
                const hasHtmlFile =
                  typeof modalState.item.preview_file_url === 'string' &&
                  modalState.item.preview_file_url.trim().length > 0;
                const liveDemoUrl =
                  typeof modalState.item.demo_url === 'string' ? modalState.item.demo_url : '';
                const hasLiveDemoUrl = liveDemoUrl.trim().length > 0;

                return (
                  <div className="border-t border-outline-variant pt-4 flex flex-col gap-3">
                    {/* 1. Thumbnail 16:9 Image Upload + Replace/Delete + Pick Existing + Live Preview Position */}
                    <div className="flex flex-col gap-1.5">
                      <span className="font-mono text-mono-sm text-secondary">
                        Upload Thumbnail Kartu 16:9 (JPG, PNG, WebP)
                      </span>
                      <div className="flex items-center justify-between gap-3 rounded-md border border-dashed border-outline-variant bg-surface-container-low px-3 py-2">
                        <div className="flex items-center gap-3 min-w-0">
                          {hasCardThumb && !String(modalState.item.image_url).startsWith('live-thumb:') ? (
                            <img
                              src={String(modalState.item.image_url)}
                              alt="Thumbnail 16:9"
                              className="h-9 w-16 shrink-0 rounded border border-outline-variant object-cover"
                            />
                          ) : (
                            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-outline-variant bg-surface text-on-surface-variant">
                              <span className="material-symbols-outlined text-base" aria-hidden="true">
                                {String(modalState.item.image_url ?? '').startsWith('live-thumb:')
                                  ? 'web'
                                  : 'image'}
                              </span>
                            </span>
                          )}
                          <span className="text-xs text-primary truncate">
                            {String(modalState.item.image_url ?? '').startsWith('live-thumb:')
                              ? `Live Preview Website (Posisi: ${String(modalState.item.image_url).split(':')[1] === 'center'
                                ? 'Tengah'
                                : String(modalState.item.image_url).split(':')[1] === 'bottom'
                                  ? 'Bawah'
                                  : 'Atas'
                              })`
                              : hasCardThumb
                                ? String(modalState.item.image_url)
                                : 'Pilih gambar thumbnail 16:9'}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <label className="cursor-pointer rounded-full bg-surface-container px-3 py-1 font-mono text-[10px] uppercase text-primary border border-outline-variant hover:border-primary">
                            {hasCardThumb ? 'Replace' : 'Upload Foto'}
                            <input
                              type="file"
                              accept="image/jpeg,image/png,image/webp"
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) {
                                  handleUploadFile(file, 'image', (url) => {
                                    setModalState((prev) =>
                                      prev && prev.item
                                        ? { ...prev, item: { ...prev.item, image_url: url } }
                                        : prev
                                    );
                                  });
                                }
                                e.target.value = '';
                              }}
                              className="sr-only"
                            />
                          </label>
                          {hasCardThumb && (
                            <button
                              type="button"
                              onClick={() =>
                                setModalState((prev) =>
                                  prev && prev.item
                                    ? { ...prev, item: { ...prev.item, image_url: '' } }
                                    : prev
                                )
                              }
                              className="rounded-full border border-error/40 bg-error/10 px-2.5 py-1 font-mono text-[10px] uppercase text-error hover:bg-error/20"
                            >
                              Hapus
                            </button>
                          )}
                        </div>
                      </div>
                      {(hasHtmlFile || hasLiveDemoUrl) && (
                        <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-outline-variant bg-surface-container-low px-3 py-2">
                          <span className="font-mono text-[11px] text-secondary">
                            Tampilkan Live Preview Website/HTML sebagai Thumbnail (Posisi):
                          </span>
                          <div className="flex items-center gap-1.5">
                            {(
                              [
                                { id: 'top', label: 'Atas' },
                                { id: 'center', label: 'Tengah' },
                                { id: 'bottom', label: 'Bawah' },
                              ] as const
                            ).map((pos) => {
                              const val = `live-thumb:${pos.id}`;
                              const active = modalState.item?.image_url === val;
                              return (
                                <button
                                  key={pos.id}
                                  type="button"
                                  onClick={() =>
                                    setModalState((prev) =>
                                      prev && prev.item
                                        ? { ...prev, item: { ...prev.item, image_url: val } }
                                        : prev
                                    )
                                  }
                                  className={`rounded-full px-3 py-1 font-mono text-[10px] uppercase border transition-colors ${active
                                    ? 'bg-primary text-on-primary border-primary font-semibold'
                                    : 'bg-surface-container text-on-surface-variant border-outline-variant hover:text-primary'
                                    }`}
                                >
                                  {pos.label}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}
                      {uploadedImagePool.length > 0 && (
                        <select
                          value={hasCardThumb ? String(modalState.item.image_url) : ''}
                          onChange={(e) =>
                            setModalState((prev) =>
                              prev && prev.item
                                ? { ...prev, item: { ...prev.item, image_url: e.target.value } }
                                : prev
                            )
                          }
                          className="rounded-md border border-outline-variant bg-surface-container-low px-3 py-1.5 text-xs text-primary font-body"
                        >
                          <option value="">-- Atau pilih dari gambar yang di-upload di proyek ini ({uploadedImagePool.length}) --</option>
                          {uploadedImagePool.map((imgUrl, idx) => (
                            <option key={`${imgUrl}-${idx}`} value={imgUrl}>
                              {imgUrl.split('/').pop() || imgUrl}
                            </option>
                          ))}
                        </select>
                      )}
                    </div>

                    {/* 2. Multi-Image Slide Preview Upload + Replace/Delete */}
                    <div className="flex flex-col gap-1.5">
                      <span className="font-mono text-mono-sm text-secondary">
                        Upload Gambar Slide Preview (bisa pilih banyak gambar)
                      </span>
                      <div className="flex items-center justify-between gap-3 rounded-md border border-dashed border-outline-variant bg-surface-container-low px-3 py-2">
                        <span className="flex items-center gap-3 min-w-0">
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-outline-variant bg-surface text-on-surface-variant">
                            <span className="material-symbols-outlined text-base" aria-hidden="true">
                              collections
                            </span>
                          </span>
                          <span className="text-xs text-primary truncate">
                            {currentSlideImages.length > 0
                              ? `${currentSlideImages.length} gambar slide terpasang`
                              : 'Pilih gambar untuk mode Slide Gambar (JPG, PNG, WebP)'}
                          </span>
                        </span>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <label className="cursor-pointer rounded-full bg-surface-container px-3 py-1 font-mono text-[10px] uppercase text-primary border border-outline-variant hover:border-primary">
                            {currentSlideImages.length > 0 ? 'Tambah / Replace' : 'Upload Slide'}
                            <input
                              type="file"
                              multiple
                              accept="image/jpeg,image/png,image/webp"
                              onChange={async (e) => {
                                const files = Array.from(e.target.files ?? []);
                                for (const file of files) {
                                  await handleUploadFile(file, 'image', (url) => {
                                    setModalState((prev) => {
                                      if (!prev || !prev.item) return prev;
                                      const existing = Array.isArray(prev.item.preview_images)
                                        ? (prev.item.preview_images as string[])
                                        : [];
                                      const hasHtml = Boolean(prev.item.preview_file_url || prev.item.demo_url);
                                      return {
                                        ...prev,
                                        item: {
                                          ...prev.item,
                                          preview_type: hasHtml ? prev.item.preview_type : 'image',
                                          preview_images: [...existing, url],
                                        },
                                      };
                                    });
                                  });
                                }
                                e.target.value = '';
                              }}
                              className="sr-only"
                            />
                          </label>
                          {currentSlideImages.length > 0 && (
                            <button
                              type="button"
                              onClick={() =>
                                setModalState((prev) => {
                                  if (!prev || !prev.item) return prev;
                                  const hasHtml = Boolean(prev.item.preview_file_url || prev.item.demo_url);
                                  return {
                                    ...prev,
                                    item: {
                                      ...prev.item,
                                      preview_images: [],
                                      preview_type: hasHtml ? 'html' : prev.item.preview_type,
                                    },
                                  };
                                })
                              }
                              className="rounded-full border border-error/40 bg-error/10 px-2.5 py-1 font-mono text-[10px] uppercase text-error hover:bg-error/20"
                            >
                              Hapus Semua
                            </button>
                          )}
                        </div>
                      </div>
                      {currentSlideImages.length > 0 && (
                        <div className="flex flex-wrap gap-2 pt-1">
                          {currentSlideImages.map((imgUrl, idx) => (
                            <div
                              key={`${imgUrl}-${idx}`}
                              className="relative h-16 w-28 overflow-hidden rounded border border-outline-variant bg-surface-container-lowest"
                            >
                              <img src={imgUrl} alt="" className="h-full w-full object-cover" />
                              <label
                                title="Ganti slide ini"
                                className="absolute bottom-0.5 left-0.5 cursor-pointer rounded bg-background/85 px-1.5 py-0.5 font-mono text-[9px] uppercase text-primary hover:bg-background"
                              >
                                Replace
                                <input
                                  type="file"
                                  accept="image/jpeg,image/png,image/webp"
                                  onChange={(e) => {
                                    const file = e.target.files?.[0];
                                    if (file) {
                                      handleUploadFile(file, 'image', (url) => {
                                        setModalState((prev) => {
                                          if (!prev || !prev.item) return prev;
                                          const nextImgs = [...(prev.item.preview_images as string[])];
                                          nextImgs[idx] = url;
                                          return {
                                            ...prev,
                                            item: { ...prev.item, preview_images: nextImgs },
                                          };
                                        });
                                      });
                                    }
                                    e.target.value = '';
                                  }}
                                  className="sr-only"
                                />
                              </label>
                              <button
                                type="button"
                                aria-label="Hapus slide"
                                onClick={() =>
                                  setModalState((prev) => {
                                    if (!prev || !prev.item) return prev;
                                    const nextImgs = (prev.item.preview_images as string[]).filter(
                                      (_, i) => i !== idx
                                    );
                                    return {
                                      ...prev,
                                      item: { ...prev.item, preview_images: nextImgs },
                                    };
                                  })
                                }
                                className="absolute top-0.5 right-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-background/85 text-error hover:bg-background"
                              >
                                <span className="material-symbols-outlined text-[13px]">close</span>
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* 3. Optional HTML Preview Upload + Replace/Delete */}
                    <div className="flex flex-col gap-1.5">
                      <span className="font-mono text-mono-sm text-secondary">
                        Upload File Preview (.html) untuk Mini Browser (Opsional)
                      </span>
                      <div className="flex items-center justify-between gap-3 rounded-md border border-dashed border-outline-variant bg-surface-container-low px-3 py-2">
                        <span className="flex items-center gap-3 min-w-0">
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-outline-variant bg-surface text-on-surface-variant">
                            <span className="material-symbols-outlined text-base" aria-hidden="true">
                              html
                            </span>
                          </span>
                          <span className="text-xs text-primary truncate">
                            {hasHtmlFile
                              ? String(modalState.item.preview_file_url)
                              : 'Pilih file pratinjau .html (maks. 5MB)'}
                          </span>
                        </span>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <label className="cursor-pointer rounded-full bg-surface-container px-3 py-1 font-mono text-[10px] uppercase text-primary border border-outline-variant hover:border-primary">
                            {hasHtmlFile ? 'Replace' : 'Upload HTML'}
                            <input
                              type="file"
                              accept=".html,text/html"
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) {
                                  handleUploadFile(file, 'html', (url) => {
                                    setModalState((prev) => {
                                      if (!prev || !prev.item) return prev;
                                      const hasImg =
                                        Array.isArray(prev.item.preview_images) &&
                                        prev.item.preview_images.length > 0;
                                      return {
                                        ...prev,
                                        item: {
                                          ...prev.item,
                                          preview_type: hasImg ? prev.item.preview_type : 'html',
                                          preview_file_url: url,
                                        },
                                      };
                                    });
                                  });
                                }
                                e.target.value = '';
                              }}
                              className="sr-only"
                            />
                          </label>
                          {hasHtmlFile && (
                            <button
                              type="button"
                              onClick={() =>
                                setModalState((prev) => {
                                  if (!prev || !prev.item) return prev;
                                  const hasImg =
                                    Array.isArray(prev.item.preview_images) &&
                                    prev.item.preview_images.length > 0;
                                  const hasUrl =
                                    typeof prev.item.demo_url === 'string' &&
                                    prev.item.demo_url.trim().length > 0;
                                  return {
                                    ...prev,
                                    item: {
                                      ...prev.item,
                                      preview_file_url: '',
                                      preview_type: hasUrl ? 'html' : hasImg ? 'image' : prev.item.preview_type,
                                    },
                                  };
                                })
                              }
                              className="rounded-full border border-error/40 bg-error/10 px-2.5 py-1 font-mono text-[10px] uppercase text-error hover:bg-error/20"
                            >
                              Hapus
                            </button>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* 4. Live Running Website URL (Copy-Paste) */}
                    <div className="flex flex-col gap-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-mono-sm text-secondary">
                          Link Website Live (Copy-Paste URL Website yang Sudah Running)
                        </span>
                        <span className="font-mono text-[10px] text-status-open">
                          ● Alternatif Slide / HTML
                        </span>
                      </div>
                      <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 rounded-md border border-dashed border-outline-variant bg-surface-container-low px-3 py-2">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-outline-variant bg-surface text-on-surface-variant">
                          <span className="material-symbols-outlined text-base" aria-hidden="true">
                            language
                          </span>
                        </span>
                        <input
                          type="url"
                          placeholder="https://nama-website-anda.vercel.app"
                          value={liveDemoUrl}
                          onChange={(e) => {
                            const nextUrl = e.target.value;
                            setModalState((prev) => {
                              if (!prev || !prev.item) return prev;
                              const hasImg =
                                Array.isArray(prev.item.preview_images) &&
                                prev.item.preview_images.length > 0;
                              const hasFile =
                                typeof prev.item.preview_file_url === 'string' &&
                                prev.item.preview_file_url.trim().length > 0;
                              return {
                                ...prev,
                                item: {
                                  ...prev.item,
                                  demo_url: nextUrl,
                                  preview_type:
                                    nextUrl.trim() && !hasImg && !hasFile
                                      ? 'html'
                                      : !nextUrl.trim() && !hasFile && hasImg
                                        ? 'image'
                                        : prev.item.preview_type,
                                },
                              };
                            });
                          }}
                          className="min-w-0 flex-1 bg-transparent text-xs text-primary placeholder:text-on-surface-variant focus:outline-none"
                        />
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={async () => {
                              try {
                                const clip = (await navigator.clipboard.readText()).trim();
                                if (!clip) return;
                                const normalized = /^https?:\/\//i.test(clip) ? clip : `https://${clip}`;
                                setModalState((prev) => {
                                  if (!prev || !prev.item) return prev;
                                  const hasImg =
                                    Array.isArray(prev.item.preview_images) &&
                                    prev.item.preview_images.length > 0;
                                  return {
                                    ...prev,
                                    item: {
                                      ...prev.item,
                                      demo_url: normalized,
                                      preview_type: hasImg ? prev.item.preview_type : 'html',
                                    },
                                  };
                                });
                                showToast('URL website ditempel.');
                              } catch {
                                showToast('Izinkan akses clipboard atau tempel manual (Ctrl+V).');
                              }
                            }}
                            className="rounded-full bg-surface-container px-3 py-1 font-mono text-[10px] uppercase text-primary border border-outline-variant hover:border-primary"
                          >
                            Tempel
                          </button>
                          {hasLiveDemoUrl && (
                            <>
                              <a
                                href={liveDemoUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="rounded-full bg-surface-container px-2.5 py-1 font-mono text-[10px] uppercase text-primary border border-outline-variant hover:border-primary"
                              >
                                Buka
                              </a>
                              <button
                                type="button"
                                onClick={() =>
                                  setModalState((prev) => {
                                    if (!prev || !prev.item) return prev;
                                    const hasImg =
                                      Array.isArray(prev.item.preview_images) &&
                                      prev.item.preview_images.length > 0;
                                    const hasFile =
                                      typeof prev.item.preview_file_url === 'string' &&
                                      prev.item.preview_file_url.trim().length > 0;
                                    return {
                                      ...prev,
                                      item: {
                                        ...prev.item,
                                        demo_url: '',
                                        preview_type: !hasFile && hasImg ? 'image' : prev.item.preview_type,
                                      },
                                    };
                                  })
                                }
                                className="rounded-full border border-error/40 bg-error/10 px-2.5 py-1 font-mono text-[10px] uppercase text-error hover:bg-error/20"
                              >
                                Hapus
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })()}

              <div className="flex justify-end gap-3 pt-3 border-t border-outline-variant">
                <button
                  type="button"
                  onClick={() => {
                    setModalState(null);
                    setActiveHelpKey(null);
                  }}
                  className="rounded-full border border-outline-variant px-5 py-2 text-label-md text-on-surface-variant"
                >
                  Batal
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={async () => {
                    const { id, created_at, updated_at, ...cleanData } = modalState.item!;
                    void created_at;
                    void updated_at;
                    const targetTable = modalState.table;
                    const ok = await apiCall({
                      table: targetTable,
                      action: 'upsert',
                      id: typeof id === 'string' ? id : undefined,
                      data: cleanData,
                    });
                    if (ok) {
                      const saved = (lastRowResultRef.current as Record<string, unknown> | null) ?? {
                        ...cleanData,
                        ...(typeof id === 'string' ? { id } : {}),
                      };
                      const applyRowUpdate = <T extends { id: string }>(list: T[]): T[] => {
                        const savedId = String((saved as { id?: string }).id ?? id ?? '');
                        const exists = list.some((row) => row.id === savedId);
                        if (exists) {
                          return list.map((row) =>
                            row.id === savedId ? ({ ...row, ...saved } as T) : row
                          );
                        }
                        return [...list, saved as T];
                      };
                      if (targetTable === 'services') setServices((prev) => applyRowUpdate(prev));
                      if (targetTable === 'projects') setProjects((prev) => applyRowUpdate(prev));
                      if (targetTable === 'experiences') setExperiences((prev) => applyRowUpdate(prev));
                      if (targetTable === 'certifications') setCertifications((prev) => applyRowUpdate(prev));
                      if (targetTable === 'tools') setTools((prev) => applyRowUpdate(prev));
                      if (targetTable === 'contacts') setContacts((prev) => applyRowUpdate(prev));

                      setModalState(null);
                      setActiveHelpKey(null);
                      showToast('Data disimpan.');
                    }
                  }}
                  className="btn-metallic rounded-full px-6 py-2 text-label-md"
                >
                  Simpan
                </button>
              </div>
            </div>

            {/* Smooth Animated Side Help Panel triggered by "?" icon */}
            <div
              className={`transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] overflow-hidden shrink-0 ${activeHelpKey
                ? 'w-full lg:w-72 opacity-100 translate-x-0 scale-100'
                : 'w-0 h-0 lg:w-0 opacity-0 translate-x-4 scale-95 pointer-events-none'
                }`}
            >
              {activeHelpKey && (
                <aside className="w-full lg:w-72 rounded-xl border border-outline-variant bg-surface p-gutter-lg flex flex-col justify-between gap-4 shadow-2xl">
                  <div className="flex flex-col gap-3">
                    <div className="flex items-start justify-between gap-2 border-b border-outline-variant pb-3">
                      <div>
                        <span className="font-mono text-[10px] uppercase text-secondary">
                          KETERANGAN KOLOM
                        </span>
                        <h3 className="mt-1 font-headline text-headline-sm text-primary">
                          {FIELD_META[activeHelpKey]?.label ?? activeHelpKey}
                        </h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => setActiveHelpKey(null)}
                        aria-label="Tutup keterangan"
                        className="text-on-surface-variant hover:text-primary"
                      >
                        <span className="material-symbols-outlined text-base">close</span>
                      </button>
                    </div>

                    {FIELD_META[activeHelpKey]?.autoBadge ? (
                      <span className="self-start rounded-full border border-status-open/40 bg-status-open/10 px-2.5 py-0.5 font-mono text-[11px] text-status-open">
                        ● {FIELD_META[activeHelpKey].autoBadge}
                      </span>
                    ) : (
                      <span className="self-start rounded-full border border-outline-variant bg-surface-container px-2.5 py-0.5 font-mono text-[11px] text-on-surface-variant">
                        Diisi manual
                      </span>
                    )}

                    <p className="text-body-md text-on-surface-variant leading-relaxed">
                      {FIELD_META[activeHelpKey]?.desc ?? 'Isi sesuai kebutuhan konten website.'}
                    </p>

                    {FIELD_META[activeHelpKey]?.example && (
                      <div className="rounded-md border border-outline-variant bg-surface-container-low p-2.5 font-mono text-[11px] text-primary">
                        {FIELD_META[activeHelpKey].example}
                      </div>
                    )}
                  </div>

                  <span className="font-mono text-[10px] text-on-surface-variant border-t border-outline-variant pt-2">
                    Nama field: {activeHelpKey}
                  </span>
                </aside>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 rounded-full border border-outline-variant bg-surface-container-high px-5 py-2.5 font-mono text-mono-sm text-primary shadow-xl"
        >
          {toast}
        </div>
      )}
    </div>
  );
}

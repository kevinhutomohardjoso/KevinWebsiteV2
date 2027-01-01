import type { Lang } from './supabase/types';

/**
 * Picks localized field (`<field>_id` or `<field>_en`) with automatic fallback
 * to the other language so no UI string ever renders blank.
 */
export function pick<T extends object>(
  row: T | null | undefined,
  field: string,
  lang: Lang
): string {
  if (!row) return '';
  const record = row as Record<string, unknown>;
  const primary = record[`${field}_${lang}`];
  const fallback = record[`${field}_${lang === 'id' ? 'en' : 'id'}`];
  if (typeof primary === 'string' && primary.trim().length > 0) {
    return primary;
  }
  if (typeof fallback === 'string' && fallback.trim().length > 0) {
    return fallback;
  }
  return '';
}

/**
 * Formats project / repository titles cleanly in uppercase without raw separators (`_`, `-`, `*`).
 */
export function formatCleanTitle(raw: string): string {
  return raw
    .replace(/[_*-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toUpperCase();
}

export const UI_LABELS: Record<
  Lang,
  {
    eyebrow: string;
    navServices: string;
    navProjects: string;
    navExperience: string;
    navAbout: string;
    navContact: string;
    servicesHeading: string;
    servicesSub: string;
    projectsHeading: string;
    projectsAll: string;
    projectsWeb: string;
    projectsOpenViewer: string;
    projectsNeedsConfirmation: string;
    experienceHeading: string;
    experiencePresent: string;
    certificationsHeading: string;
    githubHeading: string;
    githubSub: string;
    softwareHeading: string;
    softwareData: string;
    softwareDesign: string;
    feedbackHeading: string;
    feedbackSub: string;
    feedbackAvgLabel: string;
    feedbackReviewsUnit: string;
    feedbackNameLabel: string;
    feedbackNamePlaceholder: string;
    feedbackCategoryLabel: string;
    feedbackRatingLabel: string;
    feedbackMessageLabel: string;
    feedbackMessagePlaceholder: string;
    feedbackSubmit: string;
    feedbackSubmitting: string;
    feedbackSuccess: string;
    contactHeadingLabel: string;
    backToTop: string;
    backToHome: string;
    aboutHeading: string;
    replayIntro: string;
    skipIntroHint: string;
    viewerReload: string;
    viewerOpenTab: string;
    viewerClose: string;
    viewerPrev: string;
    viewerNext: string;
    viewerNoPreview: string;
    contactModalTitle: string;
    copyright: string;
  }
> = {
  id: {
    eyebrow: '/KEVIN H.HARJOSO',
    navServices: 'Layanan',
    navProjects: 'Karya',
    navExperience: 'Pengalaman',
    navAbout: 'Tentang',
    navContact: 'Kontak',
    servicesHeading: 'LAYANAN & KOMPETENSI',
    servicesSub: 'Dukungan administrasi, pengolahan data, desain, hingga pengembangan web.',
    projectsHeading: 'KARYA PILIHAN',
    projectsAll: 'SEMUA',
    projectsWeb: 'WEB',
    projectsOpenViewer: 'Buka Pratinjau',
    projectsNeedsConfirmation: 'Deskripsi perlu konfirmasi',
    experienceHeading: 'PENGALAMAN KERJA',
    experiencePresent: 'Sekarang',
    certificationsHeading: 'SERTIFIKASI',
    githubHeading: 'REPOSITORI PUBLIK GITHUB',
    githubSub: 'Repositori publik di GitHub kevinhutomohardjoso.',
    softwareHeading: 'PERANGKAT LUNAK',
    softwareData: 'Data, Dokumen & Formulir',
    softwareDesign: 'Desain, Web & Pengembangan',
    feedbackHeading: 'RATING, KRITIK & SARAN',
    feedbackSub: 'Masukan Anda membantu meningkatkan kualitas layanan dan portofolio ini.',
    feedbackAvgLabel: 'Rata-rata Rating',
    feedbackReviewsUnit: 'ulasan',
    feedbackNameLabel: 'Nama (Opsional)',
    feedbackNamePlaceholder: 'Anonim',
    feedbackCategoryLabel: 'Kategori',
    feedbackRatingLabel: 'Rating Bintang',
    feedbackMessageLabel: 'Pesan',
    feedbackMessagePlaceholder: 'Tulis saran, kritik, atau pujian Anda di sini...',
    feedbackSubmit: 'Kirim Masukan',
    feedbackSubmitting: 'Mengirim...',
    feedbackSuccess: 'Terima kasih! Masukan Anda telah tersimpan.',
    contactHeadingLabel: 'HUBUNGI SAYA',
    backToTop: 'Kembali ke Atas',
    backToHome: 'Kembali ke Home',
    aboutHeading: 'TENTANG SAYA',
    replayIntro: 'Replay Intro',
    skipIntroHint: 'Klik di mana saja untuk lewati',
    viewerReload: 'Muat Ulang',
    viewerOpenTab: 'Buka Tab Baru',
    viewerClose: 'Tutup',
    viewerPrev: 'Sebelumnya',
    viewerNext: 'Berikutnya',
    viewerNoPreview: 'Pratinjau langsung belum tersedia. Anda dapat melihat kode sumber di GitHub.',
    contactModalTitle: 'PILIH SALURAN KONTAK',
    copyright: '© 2026 Kevin Hutomo Hardjoso.',
  },
  en: {
    eyebrow: '/KEVIN H.HARJOSO',
    navServices: 'Services',
    navProjects: 'Projects',
    navExperience: 'Experience',
    navAbout: 'About',
    navContact: 'Contact',
    servicesHeading: 'SERVICES & COMPETENCIES',
    servicesSub: 'Administration, data processing, graphic design, and web development support.',
    projectsHeading: 'SELECTED WORK',
    projectsAll: 'ALL',
    projectsWeb: 'WEB',
    projectsOpenViewer: 'Open Preview',
    projectsNeedsConfirmation: 'Description pending confirmation',
    experienceHeading: 'WORK EXPERIENCE',
    experiencePresent: 'Present',
    certificationsHeading: 'CERTIFICATIONS',
    githubHeading: 'PUBLIC GITHUB REPOSITORIES',
    githubSub: 'Public repositories on GitHub kevinhutomohardjoso.',
    softwareHeading: 'SOFTWARE & TOOLS',
    softwareData: 'Data, Documents & Forms',
    softwareDesign: 'Design, Web & Development',
    feedbackHeading: 'RATING & FEEDBACK',
    feedbackSub: 'Your feedback helps improve the quality of these services and portfolio.',
    feedbackAvgLabel: 'Average Rating',
    feedbackReviewsUnit: 'reviews',
    feedbackNameLabel: 'Name (Optional)',
    feedbackNamePlaceholder: 'Anonymous',
    feedbackCategoryLabel: 'Category',
    feedbackRatingLabel: 'Star Rating',
    feedbackMessageLabel: 'Message',
    feedbackMessagePlaceholder: 'Write your suggestion, critique, or praise here...',
    feedbackSubmit: 'Submit Feedback',
    feedbackSubmitting: 'Sending...',
    feedbackSuccess: 'Thank you! Your feedback has been recorded.',
    contactHeadingLabel: 'GET IN TOUCH',
    backToTop: 'Back to Top',
    backToHome: 'Back to Home',
    aboutHeading: 'ABOUT ME',
    replayIntro: 'Replay Intro',
    skipIntroHint: 'Click anywhere to skip',
    viewerReload: 'Reload',
    viewerOpenTab: 'Open in New Tab',
    viewerClose: 'Close',
    viewerPrev: 'Previous',
    viewerNext: 'Next',
    viewerNoPreview: 'Live preview is not available yet. You can inspect the source code on GitHub.',
    contactModalTitle: 'CHOOSE CONTACT CHANNEL',
    copyright: '© 2026 Kevin Hutomo Hardjoso.',
  },
};

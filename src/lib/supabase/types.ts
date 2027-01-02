export type Lang = 'id' | 'en';

export interface HeroRow {
  id: number;
  name: string;
  title_id: string | null;
  title_en: string | null;
  tagline_id: string | null;
  tagline_en: string | null;
  cta_contact_id: string | null;
  cta_contact_en: string | null;
  cta_work_id: string | null;
  cta_work_en: string | null;
  photo_url: string | null;
  photo_alt_id: string | null;
  photo_alt_en: string | null;
}

export interface AboutRow {
  id: number;
  body_id: string | null;
  body_en: string | null;
  photo_url: string | null;
  photo_alt_id: string | null;
  photo_alt_en: string | null;
}

export interface ToolRow {
  id: string;
  name: string;
  category: 'data' | 'design_web';
  role_id: string | null;
  role_en: string | null;
  sort_order: number;
}

export interface ServiceRow {
  id: string;
  title_id: string | null;
  title_en: string | null;
  description_id: string | null;
  description_en: string | null;
  sort_order: number;
  is_published: boolean;
}

export interface ProjectRow {
  id: string;
  title_id: string | null;
  title_en: string | null;
  description_id: string | null;
  description_en: string | null;
  category: string;
  demo_url: string | null;
  code_url: string | null;
  preview_type: 'html' | 'image';
  preview_file_url: string | null;
  preview_images: string[];
  image_url: string | null;
  image_alt_id: string | null;
  image_alt_en: string | null;
  needs_confirmation: boolean;
  sort_order: number;
  is_published: boolean;
}

export interface ExperienceRow {
  id: string;
  role_id: string | null;
  role_en: string | null;
  company: string | null;
  start_date: string | null;
  end_date: string | null;
  is_current: boolean;
  bullets_id: string[];
  bullets_en: string[];
  sort_order: number;
  is_published: boolean;
}

export interface CertificationRow {
  id: string;
  title_id: string | null;
  title_en: string | null;
  status_id: string | null;
  status_en: string | null;
  sort_order: number;
  is_published: boolean;
}

export interface ContactRow {
  id: string;
  type: 'whatsapp' | 'email' | 'telegram' | 'github' | 'instagram' | 'youtube';
  label: string;
  url: string;
  sort_order: number;
  is_published: boolean;
}

export interface FeedbackSummary {
  avg_rating: number;
  total_reviews: number;
}

export interface CompetencyItem {
  num: string;
  title: string;
  desc: string;
}

export interface CompetencyGroup {
  title: string;
  subtitle: string;
  items: CompetencyItem[];
}

export interface GithubRepoItem {
  id: string;
  title: string;
  description: string;
  html_url: string;
  language: string | null;
}

export interface PublicPortfolioData {
  hero: HeroRow;
  about: AboutRow;
  tools: ToolRow[];
  services: ServiceRow[];
  projects: ProjectRow[];
  experiences: ExperienceRow[];
  certifications: CertificationRow[];
  contacts: ContactRow[];
  feedbackSummary: FeedbackSummary;
  settings: Record<string, { value_id: string | null; value_en: string | null }>;
  competencies: {
    id: CompetencyGroup[];
    en: CompetencyGroup[];
  };
  githubRepos?: GithubRepoItem[];
}

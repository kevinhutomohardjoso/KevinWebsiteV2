import { DEFAULT_PORTFOLIO_DATA } from './default-data';
import { createServerSupabaseClient } from './supabase/server';
import type {
  AboutRow,
  CertificationRow,
  CompetencyGroup,
  ContactRow,
  ExperienceRow,
  FeedbackSummary,
  HeroRow,
  ProjectRow,
  PublicPortfolioData,
  ServiceRow,
  ToolRow,
} from './supabase/types';

function parseCompetencies(raw: string | null | undefined, fallback: CompetencyGroup[]): CompetencyGroup[] {
  if (!raw) return fallback;
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : fallback;
  } catch {
    return fallback;
  }
}

export async function getPublicPortfolioData(): Promise<PublicPortfolioData> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return DEFAULT_PORTFOLIO_DATA;
  }

  try {
    const [
      heroRes,
      aboutRes,
      toolsRes,
      servicesRes,
      projectsRes,
      experiencesRes,
      certificationsRes,
      contactsRes,
      settingsRes,
      feedbackRes,
    ] = await Promise.all([
      supabase.from('hero').select('*').eq('id', 1).maybeSingle(),
      supabase.from('about').select('*').eq('id', 1).maybeSingle(),
      supabase.from('tools').select('*').order('sort_order', { ascending: true }),
      supabase.from('services').select('*').eq('is_published', true).order('sort_order', { ascending: true }),
      supabase.from('projects').select('*').eq('is_published', true).order('sort_order', { ascending: true }),
      supabase.from('experiences').select('*').eq('is_published', true).order('sort_order', { ascending: true }),
      supabase.from('certifications').select('*').eq('is_published', true).order('sort_order', { ascending: true }),
      supabase.from('contacts').select('*').eq('is_published', true).order('sort_order', { ascending: true }),
      supabase.from('site_settings').select('key, value_id, value_en'),
      supabase.rpc('feedback_summary'),
    ]);

    const settingsMap: Record<string, { value_id: string | null; value_en: string | null }> = {
      ...DEFAULT_PORTFOLIO_DATA.settings,
    };

    if (Array.isArray(settingsRes.data)) {
      for (const row of settingsRes.data) {
        if (row.key) {
          settingsMap[row.key] = { value_id: row.value_id, value_en: row.value_en };
        }
      }
    }

    const fbRow = Array.isArray(feedbackRes.data) ? feedbackRes.data[0] : feedbackRes.data;
    const feedbackSummary: FeedbackSummary = fbRow
      ? {
          avg_rating: Number(fbRow.avg_rating ?? 0),
          total_reviews: Number(fbRow.total_reviews ?? 0),
        }
      : DEFAULT_PORTFOLIO_DATA.feedbackSummary;

    const compSetting = settingsMap.competencies_matrix;

    return {
      hero: (heroRes.data as HeroRow | null) ?? DEFAULT_PORTFOLIO_DATA.hero,
      about: (aboutRes.data as AboutRow | null) ?? DEFAULT_PORTFOLIO_DATA.about,
      tools:
        toolsRes.data && toolsRes.data.length > 0
          ? (toolsRes.data as ToolRow[])
          : DEFAULT_PORTFOLIO_DATA.tools,
      services:
        servicesRes.data && servicesRes.data.length > 0
          ? (servicesRes.data as ServiceRow[])
          : DEFAULT_PORTFOLIO_DATA.services,
      projects:
        projectsRes.data && projectsRes.data.length > 0
          ? (projectsRes.data as ProjectRow[])
          : DEFAULT_PORTFOLIO_DATA.projects,
      experiences:
        experiencesRes.data && experiencesRes.data.length > 0
          ? (experiencesRes.data as ExperienceRow[])
          : DEFAULT_PORTFOLIO_DATA.experiences,
      certifications:
        certificationsRes.data && certificationsRes.data.length > 0
          ? (certificationsRes.data as CertificationRow[])
          : DEFAULT_PORTFOLIO_DATA.certifications,
      contacts:
        contactsRes.data && contactsRes.data.length > 0
          ? (contactsRes.data as ContactRow[])
          : DEFAULT_PORTFOLIO_DATA.contacts,
      feedbackSummary,
      settings: settingsMap,
      competencies: {
        id: parseCompetencies(compSetting?.value_id, DEFAULT_PORTFOLIO_DATA.competencies.id),
        en: parseCompetencies(compSetting?.value_en, DEFAULT_PORTFOLIO_DATA.competencies.en),
      },
    };
  } catch {
    return DEFAULT_PORTFOLIO_DATA;
  }
}

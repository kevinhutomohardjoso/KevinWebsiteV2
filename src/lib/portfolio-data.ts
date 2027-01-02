import { DEFAULT_PORTFOLIO_DATA } from './default-data';
import { createPublicSupabaseClient } from './supabase/server';
import type {
  AboutRow,
  CertificationRow,
  CompetencyGroup,
  ContactRow,
  ExperienceRow,
  FeedbackSummary,
  GithubRepoItem,
  HeroRow,
  ProjectRow,
  PublicPortfolioData,
  ServiceRow,
  ToolRow,
} from './supabase/types';

let cachedGithubRepos: { items: GithubRepoItem[]; fetchedAt: number } | null = null;
const GITHUB_CACHE_TTL_MS = 5 * 60 * 1000;

async function fetchPublicGithubRepos(): Promise<GithubRepoItem[]> {
  if (
    cachedGithubRepos &&
    Date.now() - cachedGithubRepos.fetchedAt < GITHUB_CACHE_TTL_MS
  ) {
    return cachedGithubRepos.items;
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 3000);
  try {
    const res = await fetch(
      'https://api.github.com/users/kevinhutomohardjoso/repos?sort=updated&per_page=15',
      {
        headers: {
          Accept: 'application/vnd.github+json',
          'User-Agent': 'Portfolio-Kevin-V2',
        },
        signal: controller.signal,
      }
    );
    if (!res.ok) return cachedGithubRepos?.items ?? [];
    const json = (await res.json()) as Array<{
      id: number;
      name: string;
      description: string | null;
      html_url: string;
      language: string | null;
      fork?: boolean;
      private?: boolean;
    }>;
    if (!Array.isArray(json)) return cachedGithubRepos?.items ?? [];
    const items = json
      .filter((r) => !r.fork && !r.private)
      .map((r) => ({
        id: `gh-${r.id}`,
        title: r.name,
        description: r.description || `Repositori publik GitHub ${r.name}.`,
        html_url: r.html_url,
        language: r.language,
      }));
    cachedGithubRepos = { items, fetchedAt: Date.now() };
    return items;
  } catch {
    return cachedGithubRepos?.items ?? [];
  } finally {
    clearTimeout(timer);
  }
}

function parseCompetencies(raw: string | null | undefined, fallback: CompetencyGroup[]): CompetencyGroup[] {
  if (!raw) return fallback;
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : fallback;
  } catch {
    return fallback;
  }
}

export async function getPublicPortfolioData(options?: {
  includeGithub?: boolean;
}): Promise<PublicPortfolioData> {
  const includeGithub = options?.includeGithub ?? true;
  const supabase = createPublicSupabaseClient();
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
      githubRepos,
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
      includeGithub ? fetchPublicGithubRepos() : Promise.resolve([]),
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
      githubRepos,
    };
  } catch {
    return DEFAULT_PORTFOLIO_DATA;
  }
}

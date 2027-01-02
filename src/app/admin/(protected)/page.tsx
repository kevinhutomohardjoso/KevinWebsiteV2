import { getAdminBasePath, requireAdmin } from '@/lib/admin-auth';
import { DEFAULT_PORTFOLIO_DATA } from '@/lib/default-data';
import {
  AdminDashboardClient,
  type AdminDataset,
  type FeedbackRow,
  type MediaRow,
} from '@/components/admin/AdminDashboardClient';
import type {
  AboutRow,
  CertificationRow,
  ContactRow,
  ExperienceRow,
  HeroRow,
  ProjectRow,
  ServiceRow,
  ToolRow,
} from '@/lib/supabase/types';

export default async function AdminDashboardPage() {
  const auth = await requireAdmin();
  const adminBasePath = getAdminBasePath();

  if (!auth) {
    return null;
  }

  const { user, supabase } = auth;

  if (!supabase) {
    const devDataset: AdminDataset = {
      userEmail: user.email || 'kevin@local-preview',
      adminBasePath,
      hero: DEFAULT_PORTFOLIO_DATA.hero,
      about: DEFAULT_PORTFOLIO_DATA.about,
      services: DEFAULT_PORTFOLIO_DATA.services,
      projects: DEFAULT_PORTFOLIO_DATA.projects,
      experiences: DEFAULT_PORTFOLIO_DATA.experiences,
      certifications: DEFAULT_PORTFOLIO_DATA.certifications,
      tools: DEFAULT_PORTFOLIO_DATA.tools,
      contacts: DEFAULT_PORTFOLIO_DATA.contacts,
      media: [
        {
          id: 'm1',
          path: 'assets/kevin-cutiut.png',
          url: '/assets/kevin-cutiut.png',
          alt_id: 'Foto cutout Kevin Hutomo Hardjoso',
          alt_en: 'Cutout portrait of Kevin Hutomo Hardjoso',
          created_at: '2026-12-31T00:00:00.000Z',
        },
        {
          id: 'm2',
          path: 'assets/kevin-logo.png',
          url: '/assets/kevin-logo.png',
          alt_id: 'Logo resmi Kevin Hutomo Hardjoso',
          alt_en: 'Official logo of Kevin Hutomo Hardjoso',
          created_at: '2026-12-31T00:00:00.000Z',
        },
      ],
      feedbacks: [],
      feedbackSummary: DEFAULT_PORTFOLIO_DATA.feedbackSummary,
      settings: DEFAULT_PORTFOLIO_DATA.settings,
      traffic: { daily: [], topPages: [], sources: [], clicks: [] },
    };
    return <AdminDashboardClient initialData={devDataset} />;
  }

  const [
    heroRes,
    aboutRes,
    servicesRes,
    projectsRes,
    experiencesRes,
    certificationsRes,
    toolsRes,
    contactsRes,
    mediaRes,
    feedbacksRes,
    fbSummaryRes,
    settingsRes,
    dailyRes,
    topPagesRes,
    sourcesRes,
    clicksRes,
    clickEventsRes,
  ] = await Promise.all([
    supabase.from('hero').select('*').eq('id', 1).maybeSingle(),
    supabase.from('about').select('*').eq('id', 1).maybeSingle(),
    supabase.from('services').select('*').order('sort_order', { ascending: true }),
    supabase.from('projects').select('*').order('sort_order', { ascending: true }),
    supabase.from('experiences').select('*').order('sort_order', { ascending: true }),
    supabase.from('certifications').select('*').order('sort_order', { ascending: true }),
    supabase.from('tools').select('*').order('sort_order', { ascending: true }),
    supabase.from('contacts').select('*').order('sort_order', { ascending: true }),
    supabase.from('media').select('*').order('created_at', { ascending: false }),
    supabase.from('feedbacks').select('*').order('created_at', { ascending: false }),
    supabase.rpc('feedback_summary'),
    supabase.from('site_settings').select('*'),
    supabase.rpc('traffic_daily', { days: 365 }),
    supabase.rpc('traffic_top_pages', { days: 30, lim: 10 }),
    supabase.rpc('traffic_sources', { days: 30 }),
    supabase.rpc('traffic_clicks', { days: 30 }),
    supabase
      .from('click_events')
      .select('created_at')
      .order('created_at', { ascending: false })
      .limit(1000),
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

  const fbRow = Array.isArray(fbSummaryRes.data) ? fbSummaryRes.data[0] : fbSummaryRes.data;

  const dataset: AdminDataset = {
    userEmail: user.email || 'Admin',
    adminBasePath,
    hero: (heroRes.data as HeroRow | null) ?? DEFAULT_PORTFOLIO_DATA.hero,
    about: (aboutRes.data as AboutRow | null) ?? DEFAULT_PORTFOLIO_DATA.about,
    services: (servicesRes.data as ServiceRow[] | null) ?? [],
    projects: (projectsRes.data as ProjectRow[] | null) ?? [],
    experiences: (experiencesRes.data as ExperienceRow[] | null) ?? [],
    certifications: (certificationsRes.data as CertificationRow[] | null) ?? [],
    tools: (toolsRes.data as ToolRow[] | null) ?? [],
    contacts: (contactsRes.data as ContactRow[] | null) ?? [],
    media: (mediaRes.data as MediaRow[] | null) ?? [],
    feedbacks: (feedbacksRes.data as FeedbackRow[] | null) ?? [],
    feedbackSummary: {
      avg_rating: Number(fbRow?.avg_rating ?? 0),
      total_reviews: Number(fbRow?.total_reviews ?? 0),
    },
    settings: settingsMap,
    traffic: {
      daily: Array.isArray(dailyRes.data) ? dailyRes.data : [],
      topPages: Array.isArray(topPagesRes.data) ? topPagesRes.data : [],
      sources: Array.isArray(sourcesRes.data) ? sourcesRes.data : [],
      clicks: Array.isArray(clicksRes.data) ? clicksRes.data : [],
      clickDates: Array.isArray(clickEventsRes.data)
        ? clickEventsRes.data.map((r: { created_at: string }) => r.created_at)
        : [],
    },
  };

  return <AdminDashboardClient initialData={dataset} />;
}

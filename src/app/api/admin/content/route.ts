import { revalidatePath } from 'next/cache';
import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/admin-auth';

const ALLOWED_TABLES = new Set([
  'hero',
  'about',
  'site_settings',
  'services',
  'projects',
  'experiences',
  'certifications',
  'tools',
  'contacts',
  'media',
  'feedbacks',
]);

export async function GET(req: NextRequest) {
  const auth = await requireAdmin();
  if (!auth || !auth.supabase) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { supabase } = auth;
  const exportJson = req.nextUrl.searchParams.get('export') === '1';

  const [
    heroRes,
    aboutRes,
    settingsRes,
    servicesRes,
    projectsRes,
    experiencesRes,
    certificationsRes,
    toolsRes,
    contactsRes,
    mediaRes,
    feedbacksRes,
  ] = await Promise.all([
    supabase.from('hero').select('*').eq('id', 1).maybeSingle(),
    supabase.from('about').select('*').eq('id', 1).maybeSingle(),
    supabase.from('site_settings').select('*'),
    supabase.from('services').select('*').order('sort_order', { ascending: true }),
    supabase.from('projects').select('*').order('sort_order', { ascending: true }),
    supabase.from('experiences').select('*').order('sort_order', { ascending: true }),
    supabase.from('certifications').select('*').order('sort_order', { ascending: true }),
    supabase.from('tools').select('*').order('sort_order', { ascending: true }),
    supabase.from('contacts').select('*').order('sort_order', { ascending: true }),
    supabase.from('media').select('*').order('created_at', { ascending: false }),
    supabase.from('feedbacks').select('*').order('created_at', { ascending: false }),
  ]);

  const payload = {
    exported_at: new Date().toISOString(),
    hero: heroRes.data,
    about: aboutRes.data,
    site_settings: settingsRes.data ?? [],
    services: servicesRes.data ?? [],
    projects: projectsRes.data ?? [],
    experiences: experiencesRes.data ?? [],
    certifications: certificationsRes.data ?? [],
    tools: toolsRes.data ?? [],
    contacts: contactsRes.data ?? [],
    media: mediaRes.data ?? [],
    feedbacks: feedbacksRes.data ?? [],
  };

  if (exportJson) {
    return new NextResponse(JSON.stringify(payload, null, 2), {
      status: 200,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Content-Disposition': `attachment; filename="portfolio-kevin-backup-${new Date().toISOString().slice(0, 10)}.json"`,
        'X-Robots-Tag': 'noindex, nofollow',
      },
    });
  }

  return NextResponse.json(payload);
}

export async function POST(req: NextRequest) {
  const auth = await requireAdmin();
  if (!auth || !auth.supabase) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  let body: { table?: string; action?: string; id?: string; data?: Record<string, unknown> };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload' }, { status: 400 });
  }

  const { table, action, id, data } = body;
  if (!table || !ALLOWED_TABLES.has(table)) {
    return NextResponse.json({ error: 'Invalid table' }, { status: 400 });
  }

  const { supabase } = auth;

  try {
    let savedRow: unknown = null;
    if (action === 'delete') {
      if (!id) {
        return NextResponse.json({ error: 'Missing id' }, { status: 400 });
      }
      const { error } = await supabase.from(table).delete().eq('id', id);
      if (error) throw error;
    } else if (action === 'upsert') {
      if (!data) {
        return NextResponse.json({ error: 'Missing data' }, { status: 400 });
      }
      if (table === 'site_settings') {
        const { data: upserted, error } = await supabase
          .from('site_settings')
          .upsert(data, { onConflict: 'key' })
          .select()
          .maybeSingle();
        if (error) throw error;
        savedRow = upserted;
      } else if (id) {
        const { data: updated, error } = await supabase
          .from(table)
          .update(data)
          .eq('id', id)
          .select()
          .maybeSingle();
        if (error) throw error;
        savedRow = updated;
      } else {
        const { data: inserted, error } = await supabase
          .from(table)
          .insert(data)
          .select()
          .maybeSingle();
        if (error) throw error;
        savedRow = inserted;
      }
    } else if (action === 'singleton' && (table === 'hero' || table === 'about')) {
      if (!data) {
        return NextResponse.json({ error: 'Missing data' }, { status: 400 });
      }
      const { data: upserted, error } = await supabase
        .from(table)
        .upsert({ id: 1, ...data }, { onConflict: 'id' })
        .select()
        .maybeSingle();
      if (error) throw error;
      savedRow = upserted;
    } else {
      return NextResponse.json({ error: 'Unsupported action' }, { status: 400 });
    }

    revalidatePath('/');
    revalidatePath('/about');
    return NextResponse.json({ ok: true, row: savedRow });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Database operation failed';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

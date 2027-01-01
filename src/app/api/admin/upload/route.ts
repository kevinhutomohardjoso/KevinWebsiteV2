import { randomUUID } from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/admin-auth';

const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

export async function POST(req: NextRequest) {
  const auth = await requireAdmin();
  if (!auth || !auth.supabase) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const formData = await req.formData();
  const file = formData.get('file');
  const altId = String(formData.get('alt_id') ?? '').trim();
  const altEn = String(formData.get('alt_en') ?? '').trim();
  const kind = String(formData.get('kind') ?? 'image');

  if (!(file instanceof File)) {
    return NextResponse.json({ error: 'File wajib dipilih.' }, { status: 400 });
  }

  if (file.size > MAX_FILE_SIZE) {
    return NextResponse.json({ error: 'Ukuran file maksimal 5MB.' }, { status: 400 });
  }

  const isHtmlPreview = kind === 'html' && (file.type === 'text/html' || file.name.endsWith('.html'));
  if (!isHtmlPreview && !ALLOWED_IMAGE_TYPES.has(file.type)) {
    return NextResponse.json(
      { error: 'Format file harus JPG, PNG, WebP (atau .html untuk pratinjau proyek).' },
      { status: 400 }
    );
  }

  const ext = isHtmlPreview
    ? 'html'
    : file.type === 'image/png'
    ? 'png'
    : file.type === 'image/webp'
    ? 'webp'
    : 'jpg';

  const folder = isHtmlPreview ? 'previews' : 'images';
  const filePath = `${folder}/${randomUUID()}.${ext}`;
  const buffer = new Uint8Array(await file.arrayBuffer());

  const { supabase } = auth;
  const { error: uploadErr } = await supabase.storage
    .from('media')
    .upload(filePath, buffer, {
      contentType: file.type || (isHtmlPreview ? 'text/html' : 'image/png'),
      upsert: false,
    });

  if (uploadErr) {
    return NextResponse.json({ error: uploadErr.message }, { status: 500 });
  }

  const { data: pub } = supabase.storage.from('media').getPublicUrl(filePath);
  const publicUrl = pub.publicUrl;

  if (!isHtmlPreview) {
    await supabase.from('media').insert({
      path: filePath,
      url: publicUrl,
      alt_id: altId || file.name,
      alt_en: altEn || file.name,
    });
  }

  return NextResponse.json({ ok: true, path: filePath, url: publicUrl }, { status: 201 });
}

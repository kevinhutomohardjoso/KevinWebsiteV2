import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase/server';

const ALLOWED_CATEGORIES = new Set(['Saran', 'Kritik', 'Pujian']);

// Simple per-instance rate limiter (5 submissions per 10 minutes per client key)
const rateLimitMap = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(key: string): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(key);
  if (!entry || entry.resetAt <= now) {
    rateLimitMap.set(key, { count: 1, resetAt: now + 10 * 60 * 1000 });
    return true;
  }
  if (entry.count >= 5) {
    return false;
  }
  entry.count += 1;
  return true;
}

export async function GET() {
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json({ avg_rating: 0, total_reviews: 0 });
  }
  const { data, error } = await supabase.rpc('feedback_summary');
  if (error) {
    return NextResponse.json({ avg_rating: 0, total_reviews: 0 }, { status: 200 });
  }
  const row = Array.isArray(data) ? data[0] : data;
  return NextResponse.json({
    avg_rating: Number(row?.avg_rating ?? 0),
    total_reviews: Number(row?.total_reviews ?? 0),
  });
}

export async function POST(req: NextRequest) {
  const clientKey =
    req.headers.get('cf-connecting-ip') ??
    req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ??
    'local-client';

  if (!checkRateLimit(clientKey)) {
    return NextResponse.json(
      { error: 'Terlalu banyak kiriman dalam waktu singkat. Coba lagi beberapa menit lagi.' },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Format JSON tidak valid.' }, { status: 400 });
  }

  const payload = body as Record<string, unknown>;
  const rawName = typeof payload.sender_name === 'string' ? payload.sender_name.trim() : '';
  const sender_name = rawName.length > 0 ? rawName.slice(0, 80) : 'Anonim';
  const category = typeof payload.category === 'string' ? payload.category.trim() : '';
  const rating = Number(payload.rating);
  const message = typeof payload.message === 'string' ? payload.message.trim() : '';

  if (!ALLOWED_CATEGORIES.has(category)) {
    return NextResponse.json(
      { error: 'Kategori harus Saran, Kritik, atau Pujian.' },
      { status: 400 }
    );
  }

  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return NextResponse.json(
      { error: 'Rating harus berupa angka 1 sampai 5.' },
      { status: 400 }
    );
  }

  if (message.length < 3 || message.length > 2000) {
    return NextResponse.json(
      { error: 'Pesan harus berisi 3 hingga 2000 karakter.' },
      { status: 400 }
    );
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json(
      {
        ok: true,
        offline: true,
        summary: { avg_rating: rating, total_reviews: 1 },
      },
      { status: 201 }
    );
  }

  const { error: insertError } = await supabase.from('feedbacks').insert({
    sender_name,
    category,
    rating,
    message,
  });

  if (insertError) {
    return NextResponse.json(
      { error: 'Gagal menyimpan masukan ke database.' },
      { status: 500 }
    );
  }

  const { data: summaryData } = await supabase.rpc('feedback_summary');
  const row = Array.isArray(summaryData) ? summaryData[0] : summaryData;

  return NextResponse.json(
    {
      ok: true,
      summary: {
        avg_rating: Number(row?.avg_rating ?? rating),
        total_reviews: Number(row?.total_reviews ?? 1),
      },
    },
    { status: 201 }
  );
}

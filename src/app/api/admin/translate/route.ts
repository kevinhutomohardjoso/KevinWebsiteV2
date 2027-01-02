import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/admin-auth';

async function fetchWithTimeout(url: string, init: RequestInit, ms = 6000): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function translateViaMyMemory(
  text: string,
  from: 'id' | 'en',
  to: 'id' | 'en'
): Promise<string | null> {
  try {
    const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${from}|${to}`;
    const res = await fetchWithTimeout(url, { headers: { Accept: 'application/json' } });
    if (!res.ok) return null;
    const json = (await res.json()) as {
      responseData?: { translatedText?: string };
      responseStatus?: number;
    };
    const translated = json?.responseData?.translatedText;
    if (
      json.responseStatus === 200 &&
      typeof translated === 'string' &&
      translated.trim().length > 0 &&
      !translated.toUpperCase().includes('MYMEMORY WARNING')
    ) {
      return translated.trim();
    }
    return null;
  } catch {
    return null;
  }
}

async function translateViaLingva(
  text: string,
  from: 'id' | 'en',
  to: 'id' | 'en'
): Promise<string | null> {
  try {
    const url = `https://lingva.ml/api/v1/${from}/${to}/${encodeURIComponent(text)}`;
    const res = await fetchWithTimeout(url, { headers: { Accept: 'application/json' } });
    if (!res.ok) return null;
    const json = (await res.json()) as { translation?: string };
    if (typeof json?.translation === 'string' && json.translation.trim().length > 0) {
      return json.translation.trim();
    }
    return null;
  } catch {
    return null;
  }
}

async function translateViaGoogle(
  text: string,
  from: 'id' | 'en',
  to: 'id' | 'en'
): Promise<string | null> {
  try {
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${from}&tl=${to}&dt=t&q=${encodeURIComponent(text)}`;
    const res = await fetchWithTimeout(url, {
      headers: {
        Accept: 'application/json',
        'User-Agent': 'Mozilla/5.0',
      },
    });
    if (!res.ok) return null;
    const ct = res.headers.get('content-type') || '';
    if (!ct.includes('json') && !ct.includes('javascript')) return null;
    const json = (await res.json()) as Array<Array<[string, ...unknown[]]>>;
    if (!Array.isArray(json) || !Array.isArray(json[0])) return null;
    const joined = json[0]
      .map((seg) => (Array.isArray(seg) && typeof seg[0] === 'string' ? seg[0] : ''))
      .join('')
      .trim();
    return joined.length > 0 ? joined : null;
  } catch {
    return null;
  }
}

async function translateLine(text: string, from: 'id' | 'en', to: 'id' | 'en'): Promise<string | null> {
  const trimmed = text.trim();
  if (!trimmed) return text;

  const mResult = await translateViaMyMemory(trimmed, from, to);
  if (mResult && mResult.toLowerCase() !== trimmed.toLowerCase()) {
    return mResult;
  }

  const lResult = await translateViaLingva(trimmed, from, to);
  if (lResult && lResult.toLowerCase() !== trimmed.toLowerCase()) {
    return lResult;
  }

  const gResult = await translateViaGoogle(trimmed, from, to);
  if (gResult && gResult.toLowerCase() !== trimmed.toLowerCase()) {
    return gResult;
  }

  return null;
}

export async function POST(req: NextRequest) {
  const auth = await requireAdmin();
  if (!auth) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  let body: { text?: string; from?: 'id' | 'en'; to?: 'id' | 'en' };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const text = typeof body.text === 'string' ? body.text : '';
  const from = body.from === 'en' ? 'en' : 'id';
  const to = body.to === 'id' ? 'id' : 'en';

  if (!text.trim() || from === to) {
    return NextResponse.json({ translatedText: null });
  }

  try {
    if (text.includes('\n')) {
      const lines = text.split('\n');
      const translatedLines = await Promise.all(
        lines.map(async (line) => {
          if (!line.trim()) return line;
          const res = await translateLine(line, from, to);
          return res ?? line;
        })
      );
      const joined = translatedLines.join('\n');
      return NextResponse.json({
        translatedText: joined.trim().toLowerCase() !== text.trim().toLowerCase() ? joined : null,
      });
    }
    const translatedText = await translateLine(text, from, to);
    return NextResponse.json({ translatedText });
  } catch {
    return NextResponse.json({ translatedText: null });
  }
}

import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/admin-auth';

async function translateLine(text: string, from: 'id' | 'en', to: 'id' | 'en'): Promise<string> {
  const trimmed = text.trim();
  if (!trimmed) return text;
  const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(trimmed)}&langpair=${from}|${to}`;
  const res = await fetch(url, {
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(5000),
  });
  if (!res.ok) return text;
  const json = (await res.json()) as {
    responseData?: { translatedText?: string };
    responseStatus?: number;
  };
  const translated = json?.responseData?.translatedText;
  if (typeof translated === 'string' && translated.trim().length > 0) {
    return translated;
  }
  return text;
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
    return NextResponse.json({ translatedText: text });
  }

  try {
    // Preserve multi-line structure (e.g. About bio paragraphs or Experience bullets)
    if (text.includes('\n')) {
      const lines = text.split('\n');
      const translatedLines = await Promise.all(
        lines.map((line) => (line.trim() ? translateLine(line, from, to) : Promise.resolve(line)))
      );
      return NextResponse.json({ translatedText: translatedLines.join('\n') });
    }
    const translatedText = await translateLine(text, from, to);
    return NextResponse.json({ translatedText });
  } catch {
    return NextResponse.json({ translatedText: text });
  }
}

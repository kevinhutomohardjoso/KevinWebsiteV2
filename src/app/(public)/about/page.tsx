import { Suspense } from 'react';
import type { Metadata } from 'next';
import { getPublicPortfolioData } from '@/lib/portfolio-data';
import { AboutClient } from '@/components/sections/AboutClient';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const data = await getPublicPortfolioData({ includeGithub: false });
  const title = 'Tentang — kevinhardjoso portfolio';
  const description =
    data.settings.seo_description?.value_id ||
    'Profil, pengalaman, dan perangkat lunak Kevin Hutomo Hardjoso.';

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: 'profile',
      images: ['/assets/kevin-cutiut.png'],
    },
  };
}

async function AboutContent() {
  const data = await getPublicPortfolioData({ includeGithub: false });
  return <AboutClient data={data} />;
}

export default function AboutPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-background" />}>
      <AboutContent />
    </Suspense>
  );
}

import { Suspense } from 'react';
import type { Metadata } from 'next';
import { getPublicPortfolioData } from '@/lib/portfolio-data';
import { HomeClient } from '@/components/sections/HomeClient';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const data = await getPublicPortfolioData();
  const rawSeoTitle = data.settings.seo_title?.value_id?.trim();
  const title =
    !rawSeoTitle || rawSeoTitle.startsWith('Kevin Hutomo Hardjoso —')
      ? 'kevinhardjoso portfolio'
      : rawSeoTitle;
  const description =
    data.settings.seo_description?.value_id ||
    'Portofolio Kevin Hutomo Hardjoso — Freelancer Administrasi, Data & Operasional.';

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: 'website',
      locale: 'id_ID',
      alternateLocale: ['en_US'],
      images: ['/assets/kevin-cutiut.png'],
    },
  };
}

async function HomeContent() {
  const data = await getPublicPortfolioData();
  return <HomeClient data={data} />;
}

export default function HomePage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-background" />}>
      <HomeContent />
    </Suspense>
  );
}

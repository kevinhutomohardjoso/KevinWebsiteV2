import type { Metadata } from 'next';
import { getPublicPortfolioData } from '@/lib/portfolio-data';
import { HomeClient } from '@/components/sections/HomeClient';

export async function generateMetadata(): Promise<Metadata> {
  const data = await getPublicPortfolioData();
  const title =
    data.settings.seo_title?.value_id ||
    'Kevin Hutomo Hardjoso — Freelancer Administrasi, Data & Operasional';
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

export default async function HomePage() {
  const data = await getPublicPortfolioData();
  return <HomeClient data={data} />;
}

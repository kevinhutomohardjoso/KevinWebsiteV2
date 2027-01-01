'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { pick, UI_LABELS } from '@/lib/i18n';
import type { PublicPortfolioData } from '@/lib/supabase/types';
import { useThemeLang } from '@/components/effects/ThemeLangContext';
import { SiteHeader } from '@/components/ui/SiteHeader';
import { SiteFooter } from '@/components/ui/SiteFooter';
import { ToolSvgIcon } from '@/components/ui/SoftwareIcons';
import { ContactModal } from '@/components/ui/ContactModal';

export function AboutClient({ data }: { data: PublicPortfolioData }) {
  const { lang } = useThemeLang();
  const labels = UI_LABELS[lang];
  const [contactOpen, setContactOpen] = useState(false);

  const heroStatus = pick(data.settings.hero_status, 'value', lang) || 'Tersedia untuk proyek';
  const heroLocation = pick(data.settings.hero_location, 'value', lang) || 'Indonesia';
  const bioParagraphs = pick(data.about, 'body', lang)
    .split('\n\n')
    .filter((p) => p.trim().length > 0);

  const dataTools = useMemo(
    () => data.tools.filter((t) => t.category === 'data'),
    [data.tools]
  );
  const designTools = useMemo(
    () => data.tools.filter((t) => t.category === 'design_web'),
    [data.tools]
  );

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const revealTargets = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]'));
    let io: IntersectionObserver | null = null;
    if (revealTargets.length) {
      if (prefersReduced || !('IntersectionObserver' in window)) {
        revealTargets.forEach((el) => el.classList.add('is-revealed'));
      } else {
        io = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (entry.isIntersecting) {
                entry.target.classList.add('is-revealed');
                io?.unobserve(entry.target);
              }
            });
          },
          { threshold: 0.08, rootMargin: '0px 0px -30px 0px' }
        );
        revealTargets.forEach((el) => {
          if (el.getBoundingClientRect().top < window.innerHeight * 0.95) {
            el.classList.add('is-revealed');
          } else {
            io?.observe(el);
          }
        });
      }
    }

    const tiltCleanups: Array<() => void> = [];
    if (!prefersReduced) {
      document.querySelectorAll<HTMLElement>('[data-tilt-card]').forEach((card) => {
        card.style.transition = 'transform 0.22s ease-out, border-color 0.2s ease';
        const onMove = (e: MouseEvent) => {
          if (window.innerWidth < 768) return;
          const rect = card.getBoundingClientRect();
          const px = (e.clientX - rect.left) / rect.width - 0.5;
          const py = (e.clientY - rect.top) / rect.height - 0.5;
          card.style.transform = `perspective(900px) rotateX(${(-py * 7).toFixed(
            2
          )}deg) rotateY(${(px * 9).toFixed(2)}deg) scale3d(1.015,1.015,1.015)`;
        };
        const onLeave = () => {
          card.style.transform = '';
        };
        card.addEventListener('mousemove', onMove);
        card.addEventListener('mouseleave', onLeave);
        tiltCleanups.push(() => {
          card.removeEventListener('mousemove', onMove);
          card.removeEventListener('mouseleave', onLeave);
        });
      });
    }

    return () => {
      io?.disconnect();
      tiltCleanups.forEach((fn) => fn());
    };
  }, []);

  return (
    <div className="bg-grid-pattern bg-background text-on-background flex flex-col">
      <SiteHeader variant="about" />

      <main className="flex-1">
        {/* ABOUT HERO SPLIT */}
        <section className="pt-gutter-lg pb-gutter-xl border-b border-outline-variant">
          <div className="w-full max-w-[1680px] mx-auto px-gutter-md md:px-gutter-lg grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
            {/* Left: Portrait Card + Metadata Table */}
            <div className="lg:col-span-5 flex flex-col gap-gutter-md" data-reveal>
              <div
                data-tilt-card
                className="rounded-xl bg-surface-container-low border border-outline-variant pt-gutter-sm px-gutter-xs pb-0 flex items-end justify-center overflow-hidden relative min-h-[360px] md:min-h-[440px] will-change-transform"
              >
                <img
                  src="/assets/kevin-logo.png"
                  alt=""
                  aria-hidden="true"
                  className="pointer-events-none select-none absolute inset-0 m-auto w-[72%] h-[72%] object-contain opacity-[0.12] z-0 kevin-brand-logo"
                />
                <img
                  src={data.about.photo_url || '/assets/kevin-cutiut.png'}
                  alt={pick(data.about, 'photo_alt', lang) || data.hero.name}
                  className="relative z-10 w-full max-w-[380px] h-auto object-contain object-bottom"
                />
              </div>

              <div className="rounded-lg bg-surface-container-low border border-outline-variant divide-y divide-outline-variant">
                <div className="px-gutter-md py-3 flex items-center justify-between gap-4">
                  <span className="font-mono text-mono-sm text-on-surface-variant uppercase">
                    {lang === 'id' ? 'LOKASI' : 'LOCATION'}
                  </span>
                  <span className="text-body-md text-primary text-right">{heroLocation}</span>
                </div>
                <div className="px-gutter-md py-3 flex items-center justify-between gap-4">
                  <span className="font-mono text-mono-sm text-on-surface-variant uppercase">
                    {lang === 'id' ? 'BIDANG' : 'FIELD'}
                  </span>
                  <span className="text-body-md text-primary text-right">
                    {lang === 'id'
                      ? 'Administrasi, Data & Operasional'
                      : 'Administration, Data & Operations'}
                  </span>
                </div>
                <div className="px-gutter-md py-3 flex items-center justify-between gap-4">
                  <span className="font-mono text-mono-sm text-on-surface-variant uppercase">
                    STATUS
                  </span>
                  <span className="inline-flex items-center gap-2 text-body-md text-primary">
                    <span className="h-2 w-2 rounded-full bg-status-open" aria-hidden="true" />
                    {heroStatus}
                  </span>
                </div>
              </div>
            </div>

            {/* Right: Back to Home + Display Name + Bio + CTAs */}
            <div className="lg:col-span-7 flex flex-col gap-gutter-md" data-reveal>
              <div className="flex items-center justify-between gap-4">
                <span className="font-mono text-mono-sm text-on-surface-variant uppercase">
                  {labels.eyebrow}
                </span>
                <Link
                  href="/"
                  className="inline-flex items-center gap-2 rounded-full border border-outline-variant bg-surface-container-low px-4 py-1.5 text-label-md text-primary hover:border-primary transition-colors"
                >
                  <span className="material-symbols-outlined text-base" aria-hidden="true">
                    arrow_back
                  </span>
                  {labels.backToHome}
                </Link>
              </div>

              <h1 className="font-display text-display-xl-mobile md:text-display-xl text-primary uppercase tracking-tight">
                {data.hero.name}
              </h1>

              <div className="flex flex-col gap-4 text-body-lg text-on-surface-variant max-w-2xl">
                {bioParagraphs.map((para, i) => (
                  <p key={i}>{para}</p>
                ))}
              </div>

              <div className="mt-2 flex flex-wrap items-center gap-gutter-sm">
                <Link
                  href="/#projects"
                  className="btn-metallic inline-flex items-center gap-2 rounded-full px-gutter-lg py-3 font-label text-label-lg"
                >
                  <span>{pick(data.hero, 'cta_work', lang)}</span>
                  <span className="material-symbols-outlined text-base" aria-hidden="true">
                    arrow_outward
                  </span>
                </Link>
                <button
                  type="button"
                  onClick={() => setContactOpen(true)}
                  className="inline-flex items-center gap-2 rounded-full border border-outline-variant bg-surface-container-low px-gutter-lg py-3 font-label text-label-lg text-primary hover:border-primary transition-colors"
                >
                  <span>{pick(data.hero, 'cta_contact', lang)}</span>
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* PERANGKAT LUNAK (Grouped 4 + 4 with Monochrome SVG Icons) */}
        <section className="py-gutter-xl md:py-section">
          <div className="w-full max-w-[1680px] mx-auto px-gutter-md md:px-gutter-lg flex flex-col gap-gutter-xl">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-gutter-sm">
              <div>
                <span className="font-mono text-mono-sm text-on-surface-variant uppercase">
                  {labels.eyebrow}
                </span>
                <h2 className="font-display text-display-lg-mobile md:text-display-lg text-primary uppercase mt-1">
                  {labels.softwareHeading}
                </h2>
              </div>
              <span className="font-mono text-mono-sm text-secondary uppercase tracking-widest">
                {lang === 'id' ? 'KATEGORI ALAT KERJA' : 'TOOL CATEGORIES'}
              </span>
            </div>

            <div>
              <h3 className="font-mono text-mono-sm text-on-surface-variant uppercase tracking-widest mb-gutter-md">
                {labels.softwareData}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md">
                {dataTools.map((tool) => (
                  <div
                    key={tool.id}
                    className="rounded-lg bg-surface-container-low border border-outline-variant p-gutter-md flex items-center gap-4 hover:border-primary/60 transition-colors"
                  >
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md border border-outline-variant bg-surface text-primary">
                      <ToolSvgIcon name={tool.name} />
                    </div>
                    <div className="min-w-0">
                      <h4 className="font-headline text-headline-sm text-primary truncate">
                        {tool.name}
                      </h4>
                      <p className="text-body-md text-on-surface-variant truncate">
                        {pick(tool, 'role', lang)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 className="font-mono text-mono-sm text-on-surface-variant uppercase tracking-widest mb-gutter-md">
                {labels.softwareDesign}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md">
                {designTools.map((tool) => (
                  <div
                    key={tool.id}
                    className="rounded-lg bg-surface-container-low border border-outline-variant p-gutter-md flex items-center gap-4 hover:border-primary/60 transition-colors"
                  >
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md border border-outline-variant bg-surface text-primary">
                      <ToolSvgIcon name={tool.name} />
                    </div>
                    <div className="min-w-0">
                      <h4 className="font-headline text-headline-sm text-primary truncate">
                        {tool.name}
                      </h4>
                      <p className="text-body-md text-on-surface-variant truncate">
                        {pick(tool, 'role', lang)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
      <ContactModal
        open={contactOpen}
        onClose={() => setContactOpen(false)}
        contacts={data.contacts}
      />
    </div>
  );
}

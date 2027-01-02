'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { formatCleanTitle, pick, UI_LABELS } from '@/lib/i18n';
import type { ProjectRow, PublicPortfolioData } from '@/lib/supabase/types';
import { useThemeLang } from '@/components/effects/ThemeLangContext';
import { WelcomeIntroOverlay } from '@/components/effects/WelcomeIntroOverlay';
import { trackClickEvent } from '@/components/effects/TrafficTracker';
import { SiteHeader } from '@/components/ui/SiteHeader';
import { SiteFooter } from '@/components/ui/SiteFooter';
import { ToolSvgIcon } from '@/components/ui/SoftwareIcons';
import { ProjectViewerModal } from '@/components/ui/ProjectViewerModal';
import { ContactModal } from '@/components/ui/ContactModal';
import { FeedbackSection } from './FeedbackSection';

const SERVICE_ICONS = [
  'folder_managed',
  'analytics',
  'database',
  'draw',
  'web',
  'directions_car',
];

const SERVICE_TAGS = [
  ['Word', 'Google Workspace'],
  ['Excel', 'Google Sheets'],
  ['Google Forms', 'Excel'],
  ['CorelDRAW', 'Illustrator'],
  ['Web & Admin', 'Vercel'],
  ['Car', 'Delivery'],
];

const PROJECT_ICONS: Record<string, string> = {
  'WEBSITE RT V3': 'web',
  'WEBSITE FAHMI MITSUBISHI': 'directions_car',
  TURNAMENPUBGV2: 'sports_esports',
  'WEBSITE PERSONAL KEVIN': 'code',
};

function ProjectLiveThumbnail({
  project,
  position,
  title,
}: {
  project: ProjectRow;
  position: 'top' | 'center' | 'bottom';
  title: string;
}) {
  const [htmlDoc, setHtmlDoc] = useState<string | null>(null);
  const htmlUrl = project.preview_file_url?.trim() || '';
  const liveUrl = project.demo_url?.trim() || '';
  const isHtmlFile = Boolean(
    htmlUrl && (htmlUrl.toLowerCase().includes('.html') || htmlUrl.includes('/previews/'))
  );

  useEffect(() => {
    if (!isHtmlFile) {
      setHtmlDoc(null);
      return;
    }
    let cancelled = false;
    fetch(htmlUrl)
      .then((r) => (r.ok ? r.text() : null))
      .then((txt) => {
        if (!cancelled && txt) setHtmlDoc(txt);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [htmlUrl, isHtmlFile]);

  const offsetStyle: React.CSSProperties =
    position === 'center'
      ? { top: '-120%' }
      : position === 'bottom'
      ? { top: '-240%' }
      : { top: '0%' };

  const targetSrc = htmlUrl || liveUrl;
  if (!targetSrc) return null;

  return (
    <div
      style={{ isolation: 'isolate', transform: 'translateZ(0)' }}
      className="pointer-events-none absolute inset-0 overflow-hidden bg-surface-container-lowest"
    >
      {isHtmlFile && htmlDoc ? (
        <iframe
          srcDoc={`<style>*{scrollbar-width:none !important;-ms-overflow-style:none !important}*::-webkit-scrollbar{display:none !important;width:0 !important;height:0 !important}html,body{overflow:hidden !important}</style>${htmlDoc}`}
          title={title}
          tabIndex={-1}
          scrolling="no"
          sandbox="allow-scripts allow-same-origin"
          style={{ ...offsetStyle, overflow: 'hidden', colorScheme: 'dark' }}
          className="pointer-events-none absolute left-0 h-[1000%] w-[400%] origin-top-left scale-[0.25] border-0 bg-surface-container-lowest overflow-hidden"
        />
      ) : (
        <iframe
          src={targetSrc}
          title={title}
          tabIndex={-1}
          loading="lazy"
          scrolling="no"
          sandbox="allow-scripts allow-same-origin"
          style={{ ...offsetStyle, overflow: 'hidden', colorScheme: 'dark' }}
          className="pointer-events-none absolute left-0 h-[1000%] w-[400%] origin-top-left scale-[0.25] border-0 bg-surface-container-lowest overflow-hidden"
        />
      )}
    </div>
  );
}

function formatPeriod(
  start: string | null,
  end: string | null,
  isCurrent: boolean,
  presentLabel: string,
  lang: 'id' | 'en'
): string {
  const fmt = (iso: string | null) => {
    if (!iso) return '';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso;
    return d.toLocaleDateString(lang === 'id' ? 'id-ID' : 'en-US', {
      month: 'long',
      year: 'numeric',
    });
  };
  const s = fmt(start);
  const e = isCurrent ? presentLabel : fmt(end);
  return [s, e].filter(Boolean).join(' – ');
}

function useInertiaWheelScrollX() {
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const track = ref.current;
    if (!track) return;

    let targetLeft = track.scrollLeft;
    let currentLeft = track.scrollLeft;
    let rafId: number | null = null;
    let blurTimer: number | null = null;
    let isDown = false;
    let startX = 0;
    let startScrollLeft = 0;

    const setScrollingBlur = () => {
      track.classList.add('is-scrolling-x');
      if (blurTimer) window.clearTimeout(blurTimer);
      blurTimer = window.setTimeout(() => {
        track.classList.remove('is-scrolling-x');
      }, 150);
    };

    const tick = () => {
      const diff = targetLeft - currentLeft;
      if (Math.abs(diff) < 0.6) {
        currentLeft = targetLeft;
        track.scrollLeft = currentLeft;
        rafId = null;
        return;
      }
      currentLeft += diff * 0.14;
      track.scrollLeft = currentLeft;
      setScrollingBlur();
      rafId = requestAnimationFrame(tick);
    };

    const ensureAnimating = () => {
      if (!rafId) {
        currentLeft = track.scrollLeft;
        rafId = requestAnimationFrame(tick);
      }
    };

    const onWheel = (e: WheelEvent) => {
      if (window.innerWidth < 768) return;
      if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
      const maxScroll = track.scrollWidth - track.clientWidth;
      if (maxScroll <= 2) return;
      const atStart = targetLeft <= 1 && e.deltaY < 0;
      const atEnd = targetLeft >= maxScroll - 1 && e.deltaY > 0;
      if (atStart || atEnd) return;
      e.preventDefault();
      targetLeft = Math.max(0, Math.min(maxScroll, targetLeft + e.deltaY * 1.15));
      setScrollingBlur();
      ensureAnimating();
    };

    const onScroll = () => {
      if (!rafId && !isDown) {
        targetLeft = track.scrollLeft;
        currentLeft = track.scrollLeft;
      }
    };

    const onMouseDown = (e: MouseEvent) => {
      if (e.button !== 0 || window.innerWidth < 768) return;
      isDown = true;
      track.classList.add('is-dragging');
      startX = e.pageX - track.offsetLeft;
      startScrollLeft = track.scrollLeft;
      targetLeft = startScrollLeft;
      currentLeft = startScrollLeft;
    };

    const onMouseUp = () => {
      if (!isDown) return;
      isDown = false;
      track.classList.remove('is-dragging');
    };

    const onMouseMove = (e: MouseEvent) => {
      if (!isDown) return;
      e.preventDefault();
      const maxScroll = track.scrollWidth - track.clientWidth;
      const x = e.pageX - track.offsetLeft;
      targetLeft = Math.max(0, Math.min(maxScroll, startScrollLeft - (x - startX) * 1.2));
      setScrollingBlur();
      ensureAnimating();
    };

    track.addEventListener('wheel', onWheel, { passive: false });
    track.addEventListener('scroll', onScroll, { passive: true });
    track.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mouseup', onMouseUp);
    track.addEventListener('mouseleave', onMouseUp);
    track.addEventListener('mousemove', onMouseMove);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      if (blurTimer) window.clearTimeout(blurTimer);
      track.removeEventListener('wheel', onWheel);
      track.removeEventListener('scroll', onScroll);
      track.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mouseup', onMouseUp);
      track.removeEventListener('mouseleave', onMouseUp);
      track.removeEventListener('mousemove', onMouseMove);
    };
  }, []);

  return ref;
}

export function HomeClient({ data }: { data: PublicPortfolioData }) {
  const { lang, hasShownIntro } = useThemeLang();
  const labels = UI_LABELS[lang];

  const [projectFilter, setProjectFilter] = useState<'all' | 'web'>('all');
  const [activeProject, setActiveProject] = useState<ProjectRow | null>(null);
  const [contactOpen, setContactOpen] = useState(false);
  const [introDone, setIntroDone] = useState(() => hasShownIntro);
  const [clientGithubRepos, setClientGithubRepos] = useState(() => data.githubRepos ?? []);

  useEffect(() => {
    if (data.githubRepos && data.githubRepos.length > 0) {
      setClientGithubRepos(data.githubRepos);
      return;
    }
    let cancelled = false;
    fetch('https://api.github.com/users/kevinhutomohardjoso/repos?sort=updated&per_page=15', {
      headers: { Accept: 'application/vnd.github+json' },
    })
      .then((r) => (r.ok ? r.json() : []))
      .then(
        (
          repos: Array<{
            id: number;
            name: string;
            description: string | null;
            html_url: string;
            language: string | null;
            fork?: boolean;
            private?: boolean;
          }>
        ) => {
          if (cancelled || !Array.isArray(repos)) return;
          setClientGithubRepos(
            repos
              .filter((r) => !r.fork && !r.private)
              .map((r) => ({
                id: `gh-${r.id}`,
                title: r.name,
                description: r.description || `Repositori publik GitHub ${r.name}.`,
                html_url: r.html_url,
                language: r.language,
              }))
          );
        }
      )
      .catch(() => { });
    return () => {
      cancelled = true;
    };
  }, [data.githubRepos]);

  const servicesTrackRef = useInertiaWheelScrollX();
  const projectsTrackRef = useInertiaWheelScrollX();

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // 1. Hero Parallax (data-parallax-speed)
    let parallaxRaf = 0;
    if (!prefersReduced) {
      const layers = Array.from(document.querySelectorAll<HTMLElement>('[data-parallax-speed]'));
      const heroEl = document.getElementById('hero');
      if (layers.length && heroEl) {
        let currentY = 0;
        const tick = () => {
          const maxScroll = heroEl.offsetHeight || 900;
          const targetY = Math.min(window.scrollY || window.pageYOffset || 0, maxScroll);
          currentY += (targetY - currentY) * 0.12;
          if (Math.abs(targetY - currentY) > 0.05 || currentY > 0.05) {
            layers.forEach((el) => {
              const speed = parseFloat(el.dataset.parallaxSpeed || '1') || 1;
              el.style.transform = `translate3d(0, ${(currentY * (1 - speed)).toFixed(2)}px, 0)`;
            });
          }
          parallaxRaf = requestAnimationFrame(tick);
        };
        parallaxRaf = requestAnimationFrame(tick);
      }
    }

    // 2. Floating Hero Particles
    const particlesEl = document.getElementById('hero-particles');
    if (particlesEl && !prefersReduced && particlesEl.childElementCount === 0) {
      for (let i = 0; i < 16; i++) {
        const dot = document.createElement('span');
        dot.className = 'hero-particle';
        const size = 2 + (i % 3);
        dot.style.width = `${size}px`;
        dot.style.height = `${size}px`;
        dot.style.left = `${(i * 6.3 + 4) % 94}%`;
        dot.style.top = `${(i * 11.7 + 10) % 86}%`;
        dot.style.animationDuration = `${6 + (i % 5) * 1.6}s`;
        dot.style.animationDelay = `${(i % 6) * -1.1}s`;
        particlesEl.appendChild(dot);
      }
    }

    // 3. Sticky Stacking (Mobile: Services, Projects, Experience + sticky headers; Desktop: Experience)
    const stackHeaders = Array.from(document.querySelectorAll<HTMLElement>('[data-stack-header]'));
    const stackGroups = Array.from(document.querySelectorAll<HTMLElement>('[data-stack-group]'));
    let stackRaf = 0;
    const updateStack = () => {
      const isMobile = window.innerWidth < 768;
      if (isMobile) {
        const headerHidden = document.documentElement.classList.contains('header-hidden');
        const headerOffset = headerHidden ? 0 : 56;
        stackHeaders.forEach((sh) => {
          const rect = sh.getBoundingClientRect();
          const section = sh.closest('section');
          const secRect = section ? section.getBoundingClientRect() : null;
          const inSection =
            !secRect ||
            (secRect.top <= headerOffset + 4 && secRect.bottom > headerOffset + rect.height + 24);
          sh.classList.toggle('is-stuck', rect.top <= headerOffset + 4 && inSection);
        });
      } else {
        stackHeaders.forEach((sh) => sh.classList.remove('is-stuck'));
      }

      if (prefersReduced) {
        stackGroups.forEach((group) => {
          group.querySelectorAll<HTMLElement>('[data-stack-card]').forEach((c) => {
            c.style.transform = '';
          });
        });
        return;
      }

      stackGroups.forEach((group) => {
        const desktopOnly = group.dataset.stackDesktop === 'true';
        const cards = Array.from(group.querySelectorAll<HTMLElement>('[data-stack-card]'));
        if (!isMobile && !desktopOnly) {
          cards.forEach((c) => {
            c.style.transform = '';
          });
          return;
        }
        cards.forEach((card, i) => {
          const next = cards[i + 1];
          if (!next) {
            card.style.transform = 'translate3d(0,0,0) scale(1)';
            return;
          }
          const cardRect = card.getBoundingClientRect();
          const nextRect = next.getBoundingClientRect();
          const cardHeight = card.offsetHeight || cardRect.height;
          const stickyTop = parseFloat(getComputedStyle(card).top) || (isMobile ? 120 : 96);
          const overlap = Math.max(
            0,
            Math.min(
              1,
              (cardRect.top + cardHeight - nextRect.top) / Math.max(1, cardHeight - (isMobile ? 20 : 24))
            )
          );
          const depth = cardRect.top <= stickyTop + (isMobile ? 6 : 2) ? overlap : 0;
          const scale = 1 - depth * (isMobile ? 0.035 : 0.03);
          card.style.transform = `translate3d(0,0,0) scale(${scale.toFixed(4)})`;
        });
      });
    };
    const scheduleStackUpdate = () => {
      if (stackRaf) return;
      stackRaf = requestAnimationFrame(() => {
        stackRaf = 0;
        updateStack();
      });
    };
    window.addEventListener('scroll', scheduleStackUpdate, { passive: true });
    window.addEventListener('resize', scheduleStackUpdate, { passive: true });
    updateStack();

    // 4. Staggered Scroll Reveal & Competency Accordion Slide
    document.querySelectorAll<HTMLElement>('.comp-accordion > li').forEach((li, idx) => {
      li.style.setProperty('--slide-delay', `${(idx % 6) * 140}ms`);
    });
    const revealTargets = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]'));
    let io: IntersectionObserver | null = null;
    if (revealTargets.length) {
      if (prefersReduced || !('IntersectionObserver' in window)) {
        revealTargets.forEach((el) => el.classList.add('is-revealed'));
      } else {
        io = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              const target = entry.target as HTMLElement;
              if (entry.isIntersecting) {
                target.classList.add('is-revealed');
                if (!target.classList.contains('comp-accordion')) {
                  io?.unobserve(target);
                }
              } else if (target.classList.contains('comp-accordion')) {
                target.classList.remove('is-revealed');
              }
            });
          },
          { threshold: 0.08, rootMargin: '0px 0px -20px 0px' }
        );
        revealTargets.forEach((el) => {
          if (el.getBoundingClientRect().top < window.innerHeight * 0.95) {
            el.classList.add('is-revealed');
            if (el.classList.contains('comp-accordion')) {
              io?.observe(el);
            }
          } else {
            io?.observe(el);
          }
        });
      }
    }

    // 5. 3D Pointer Tilt Cards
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

    // 6. Scroll-driven word illumination ([data-scroll-glow-text])
    const glowEls = Array.from(document.querySelectorAll<HTMLElement>('[data-scroll-glow-text]'));
    const updateWordGlow = () => {
      if (prefersReduced) return;
      const vh = window.innerHeight || 800;
      glowEls.forEach((el) => {
        const rect = el.getBoundingClientRect();
        const start = vh * 0.94;
        const end = vh * 0.42;
        const progress = Math.min(1, Math.max(0, (start - rect.top) / (start - end)));
        const spans = el.querySelectorAll<HTMLElement>('.glow-word');
        const total = spans.length || 1;
        spans.forEach((sp, i) => {
          sp.style.opacity = i / total <= progress ? '1' : '0.65';
        });
      });
    };
    window.addEventListener('scroll', updateWordGlow, { passive: true });
    updateWordGlow();

    // 7. Smooth accordion expand/collapse (.comp-accordion details)
    const accordionCleanups: Array<() => void> = [];
    document.querySelectorAll<HTMLDetailsElement>('.comp-accordion details').forEach((details) => {
      const summary = details.querySelector('summary');
      const body = details.querySelector<HTMLElement>('p');
      if (!summary || !body) return;
      const onClick = (e: MouseEvent) => {
        e.preventDefault();
        if (details.open) {
          body.style.overflow = 'hidden';
          body.style.maxHeight = `${body.scrollHeight}px`;
          body.style.opacity = '1';
          body.style.transition =
            'max-height 0.28s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.22s ease';
          requestAnimationFrame(() => {
            body.style.maxHeight = '0px';
            body.style.opacity = '0';
          });
          window.setTimeout(() => {
            details.open = false;
            body.style.maxHeight = '';
            body.style.opacity = '';
            body.style.overflow = '';
            body.style.transition = '';
          }, 280);
        } else {
          details.open = true;
          body.style.overflow = 'hidden';
          body.style.maxHeight = '0px';
          body.style.opacity = '0';
          body.style.transition =
            'max-height 0.32s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.25s ease';
          requestAnimationFrame(() => {
            body.style.maxHeight = `${body.scrollHeight}px`;
            body.style.opacity = '1';
          });
          window.setTimeout(() => {
            body.style.maxHeight = '';
            body.style.opacity = '';
            body.style.overflow = '';
            body.style.transition = '';
          }, 330);
        }
      };
      summary.addEventListener('click', onClick);
      accordionCleanups.push(() => summary.removeEventListener('click', onClick));
    });

    return () => {
      if (parallaxRaf) cancelAnimationFrame(parallaxRaf);
      if (stackRaf) cancelAnimationFrame(stackRaf);
      window.removeEventListener('scroll', scheduleStackUpdate);
      window.removeEventListener('resize', scheduleStackUpdate);
      window.removeEventListener('scroll', updateWordGlow);
      io?.disconnect();
      tiltCleanups.forEach((fn) => fn());
      accordionCleanups.forEach((fn) => fn());
    };
  }, [lang, projectFilter]);

  const heroStatus = pick(data.settings.hero_status, 'value', lang) || 'TERSEDIA UNTUK PROYEK';
  const heroLocation = pick(data.settings.hero_location, 'value', lang) || 'INDONESIA';
  const contactHeading = pick(data.settings.contact_heading, 'value', lang);
  const competencies = data.competencies[lang] ?? data.competencies.id;

  const filteredProjects = useMemo(() => {
    if (projectFilter === 'all') return data.projects;
    return data.projects.filter((p) => p.category.toLowerCase() === 'web');
  }, [data.projects, projectFilter]);

  const githubProjects = useMemo(() => {
    const dbRepos = data.projects
      .filter((p) => Boolean(p.code_url))
      .map((p) => ({
        id: p.id,
        title: formatCleanTitle(pick(p, 'title', lang)),
        description: pick(p, 'description', lang),
        url: p.code_url || '#',
        badge: p.category.toUpperCase(),
      }));
    const seen = new Set(dbRepos.map((r) => r.url.toLowerCase().replace(/\/+$/, '')));
    const liveRepos = clientGithubRepos
      .filter((gh) => !seen.has(gh.html_url.toLowerCase().replace(/\/+$/, '')))
      .map((gh) => ({
        id: gh.id,
        title: formatCleanTitle(gh.title),
        description: gh.description,
        url: gh.html_url,
        badge: (gh.language || 'REPO').toUpperCase(),
      }));
    return [...dbRepos, ...liveRepos];
  }, [data.projects, clientGithubRepos, lang]);

  const dataTools = useMemo(
    () => data.tools.filter((t) => t.category === 'data'),
    [data.tools]
  );

  const designTools = useMemo(
    () => data.tools.filter((t) => t.category === 'design_web'),
    [data.tools]
  );

  const whatsappContact = data.contacts.find((c) => c.type === 'whatsapp');
  const emailContact = data.contacts.find((c) => c.type === 'email');
  const telegramContact = data.contacts.find((c) => c.type === 'telegram');
  const socialContacts = data.contacts.filter((c) =>
    ['github', 'instagram', 'youtube'].includes(c.type)
  );

  const tickerText = useMemo(() => {
    const base = data.services.slice(0, 4).map((s) => pick(s, 'title', lang).toUpperCase());
    base.push(heroStatus.toUpperCase());
    return `${base.join(' // ')} //`;
  }, [data.services, heroStatus, lang]);

  return (
    <div className="bg-grid-pattern bg-background text-on-background flex flex-col">
      <WelcomeIntroOverlay onRevealed={() => setIntroDone(true)} />
      <SiteHeader variant="home" />

      <main
        className={introDone ? 'flex-1' : 'flex-1 main-preview-reveal'}
        onAnimationEnd={() => setIntroDone(true)}
      >
        {/* HERO SECTION */}
        <section
          id="hero"
          className="relative overflow-hidden pt-2 pb-gutter-md border-b border-outline-variant"
        >
          {/* Ambient radial glow & orbit rings */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden z-0">
            <div className="hero-ambient-glow absolute -top-24 left-1/2 -translate-x-1/2 w-[780px] h-[520px] rounded-full bg-[radial-gradient(circle,rgba(201,198,199,0.12)_0%,rgba(20,19,19,0)_70%)]" />
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[360px] md:w-[520px] h-[360px] md:h-[520px] rounded-full border border-outline-variant/40" />
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[540px] md:w-[700px] h-[540px] md:h-[700px] rounded-full border border-outline-variant/25" />
            <div id="hero-particles" className="absolute inset-0" />
          </div>

          <div className="w-full max-w-[1280px] mx-auto px-gutter-md md:px-gutter-lg relative z-10">
            {/* Mobile Status Pill */}
            <div className="flex lg:hidden justify-center mb-3">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-surface-container-low border border-outline-variant font-mono text-mono-sm text-primary uppercase">
                <span className="w-2 h-2 rounded-full bg-status-open" aria-hidden="true" />
                <span>{heroStatus}</span>
              </div>
            </div>

            {/* Monumental Display Name behind oversized cutout */}
            <div
              data-parallax-speed="0.45"
              className="text-center select-none pointer-events-none pt-0 relative z-0 will-change-transform max-w-[960px] mx-auto"
            >
              <h1 className="font-display text-display-xl-mobile md:text-[84px] lg:text-[90px] md:leading-[1.02] pb-2 uppercase tracking-tight bg-gradient-to-b from-primary via-primary to-on-surface-variant bg-clip-text text-transparent">
                {data.hero.name}
              </h1>
            </div>

            {/* 3-Column Hero Composition */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-md items-end -mt-8 sm:-mt-16 md:-mt-28 lg:-mt-44 relative z-20">
              {/* Left Column (Desktop): Role Cards + Brief Tagline */}
              <div
                data-parallax-speed="0.72"
                className="hidden lg:flex lg:col-span-4 flex-col gap-gutter-sm pb-gutter-sm order-1 will-change-transform"
              >
                <div
                  data-tilt-card
                  className="rounded-lg bg-surface-container-low/95 border border-outline-variant p-3.5 hover:border-outline will-change-transform"
                >
                  <span className="font-headline text-headline-sm text-primary uppercase block">
                    {data.hero.name}
                  </span>
                  <span className="font-mono text-mono-sm text-on-surface-variant block mt-1">
                    {pick(data.hero, 'title', lang)}
                  </span>
                </div>

                <div
                  data-tilt-card
                  className="rounded-lg bg-surface-container-low/95 border border-outline-variant p-3.5 hover:border-outline will-change-transform"
                >
                  <span className="font-headline text-headline-sm text-primary uppercase block">
                    {pick(data.services[1], 'title', lang) || 'LAPORAN & DASHBOARD'}
                  </span>
                  <span className="font-mono text-mono-sm text-on-surface-variant block mt-1">
                    {lang === 'id'
                      ? 'Excel, Google Sheets & sistem web'
                      : 'Excel, Google Sheets & web systems'}
                  </span>
                </div>

                <p className="text-body-md text-on-surface-variant text-pretty mt-1 max-w-prose">
                  {pick(data.hero, 'tagline', lang)}
                </p>
              </div>

              {/* Center Column: Oversized Kevin Cutout + Overlapping CTAs */}
              <div className="lg:col-span-4 flex flex-col items-center justify-end relative order-1 lg:order-2">
                <div
                  data-parallax-speed="0.85"
                  className="relative w-full max-w-[440px] lg:w-[540px] lg:max-w-none flex justify-center -mt-4 md:-mt-8 will-change-transform"
                >
                  <img
                    src={data.hero.photo_url || '/assets/kevin-cutiut.png'}
                    alt={pick(data.hero, 'photo_alt', lang) || data.hero.name}
                    className="w-full h-auto max-h-[360px] md:max-h-[460px] lg:max-h-[500px] object-contain object-bottom relative z-10 drop-shadow-[0_24px_48px_rgba(0,0,0,0.75)]"
                  />
                </div>

                {/* Mobile Tagline */}
                <p className="lg:hidden text-center text-body-md text-on-surface-variant mt-3 max-w-sm">
                  {pick(data.hero, 'tagline', lang)}
                </p>

                {/* Overlapping CTAs */}
                <div
                  data-parallax-speed="1.15"
                  className="relative z-30 -mt-2 lg:-mt-10 flex flex-wrap items-center justify-center gap-gutter-sm mt-3 lg:mt-[-40px] will-change-transform"
                >
                  <button
                    type="button"
                    onClick={() => {
                      trackClickEvent('hero_cta_contact', 'contact_modal', '/');
                      setContactOpen(true);
                    }}
                    className="btn-metallic inline-flex items-center justify-center gap-2 px-gutter-lg py-3 rounded-full font-label text-label-lg shadow-lg"
                  >
                    <span>{pick(data.hero, 'cta_contact', lang)}</span>
                  </button>
                  <a
                    href="#projects"
                    className="inline-flex items-center justify-center gap-2 px-gutter-lg py-3 rounded-full bg-surface-container-low/95 backdrop-blur-md border border-outline-variant text-primary font-label text-label-lg hover:border-outline transition-colors"
                  >
                    <span>{pick(data.hero, 'cta_work', lang)}</span>
                    <span className="material-symbols-outlined text-base" aria-hidden="true">
                      arrow_forward
                    </span>
                  </a>
                </div>
              </div>

              {/* Right Column (Desktop): Services Summary Card + Status */}
              <div
                data-parallax-speed="0.72"
                className="hidden lg:flex lg:col-span-4 flex-col gap-gutter-sm pb-gutter-sm order-3 will-change-transform"
              >
                <div className="rounded-lg bg-surface-container-low/95 border border-outline-variant p-3.5">
                  <ul className="flex flex-col gap-1.5 font-mono text-mono-sm text-on-surface-variant">
                    {data.services.slice(0, 6).map((s) => (
                      <li key={s.id} className="flex items-center gap-2">
                        <span className="text-primary">•</span>
                        <span>{pick(s, 'title', lang)}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-lg bg-surface-container-low/95 border border-outline-variant px-gutter-md py-3 flex flex-col items-end text-right gap-1">
                  <span className="inline-flex items-center gap-2 font-mono text-mono-sm text-primary uppercase">
                    <span className="w-2 h-2 rounded-full bg-status-open" aria-hidden="true" />
                    {heroStatus}
                  </span>
                  <span className="font-mono text-mono-sm text-on-surface-variant uppercase">
                    {heroLocation}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* TICKER BERJALAN */}
        <div className="marquee-ticker-wrap w-full overflow-hidden whitespace-nowrap bg-surface-container-low text-primary border-b border-outline-variant py-2.5 select-none">
          <div className="marquee-ticker-track font-mono text-mono-md uppercase tracking-widest">
            <span className="pr-8">{tickerText}</span>
            <span className="pr-8" aria-hidden="true">
              {tickerText}
            </span>
          </div>
        </div>

        {/* SECTION 1: LAYANAN */}
        <section id="services" className="py-gutter-xl md:py-section border-b border-outline-variant">
          <div className="w-full max-w-[1280px] mx-auto px-gutter-md md:px-gutter-lg">
            <div data-stack-header className="mb-gutter-lg md:mb-gutter-xl">
              <span className="font-mono text-mono-sm text-on-surface-variant uppercase">
                {labels.eyebrow}
              </span>
              <h2 className="font-display text-display-lg-mobile md:text-display-lg text-primary uppercase mt-1">
                {lang === 'id' ? 'LAYANAN' : 'SERVICES'}
              </h2>
            </div>

            {/* 4-column horizontal track on desktop, sticky stacked on mobile */}
            <div
              ref={servicesTrackRef}
              data-wheel-scroll-x
              data-stack-group
              className="flex flex-col md:flex-row md:overflow-x-auto thin-scroll gap-gutter-md pt-2 pb-4 md:pb-3 px-1 -mx-1 items-stretch select-none"
            >
              {data.services.map((service, idx) => {
                const icon = SERVICE_ICONS[idx % SERVICE_ICONS.length];
                const tags = SERVICE_TAGS[idx % SERVICE_TAGS.length];
                return (
                  <article
                    key={service.id}
                    data-stack-card
                    style={{ '--stack-top': `${74 + idx * 10}px`, zIndex: idx + 1 } as React.CSSProperties}
                    className="sticky md:static shadow-lg md:shadow-none w-full md:shrink-0 md:w-[270px] lg:w-[calc((100%-3*16px)/4)] rounded-lg bg-surface-container-low border border-outline-variant p-gutter-lg flex flex-col justify-between gap-gutter-md"
                  >
                    <div className="flex flex-col gap-gutter-md">
                      <header className="flex items-center justify-between gap-gutter-sm">
                        <span className="material-symbols-outlined text-2xl text-primary" aria-hidden="true">
                          {icon}
                        </span>
                        <span className="font-mono text-mono-sm text-on-surface-variant">
                          /{String(idx + 1).padStart(2, '0')}
                        </span>
                      </header>
                      <h3 className="font-headline text-headline-md text-primary uppercase">
                        {pick(service, 'title', lang)}
                      </h3>
                      <p className="text-body-md text-on-surface-variant text-pretty">
                        {pick(service, 'description', lang)}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-gutter-xs pt-gutter-sm border-t border-outline-variant">
                      {tags.map((tag) => (
                        <span
                          key={tag}
                          className="px-2.5 py-1 rounded-sm bg-surface-container font-mono text-mono-sm text-on-surface-variant"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </article>
                );
              })}
            </div>

            {/* 2-Column Competency Matrix */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg mt-gutter-xl pt-gutter-xl border-t border-outline-variant items-stretch">
              {competencies.map((group, gIdx) => (
                <div
                  key={group.title}
                  data-reveal
                  data-reveal-delay={gIdx === 1 ? '120' : undefined}
                  className="rounded-lg bg-surface-container-low border border-outline-variant p-gutter-lg flex flex-col gap-gutter-md overflow-hidden"
                >
                  <div className="pb-gutter-md border-b border-outline-variant">
                    <h3 className="font-headline text-headline-md text-primary uppercase">
                      {group.title}
                    </h3>
                    <p data-scroll-glow-text className="text-body-md text-primary mt-2 text-pretty">
                      {group.subtitle.split(/\s+/).map((w, wi) => (
                        <span key={wi} className="glow-word">
                          {w}{' '}
                        </span>
                      ))}
                    </p>
                  </div>
                  <ul data-reveal className="comp-accordion divide-y divide-outline-variant">
                    {group.items.map((item) => (
                      <li key={item.num} className="py-3">
                        <details className="group">
                          <summary className="flex items-center justify-between gap-gutter-md cursor-pointer list-none">
                            <div className="flex items-center gap-gutter-md min-w-0">
                              <span className="font-mono text-mono-sm text-secondary shrink-0">{item.num}</span>
                              <span className="text-body-md text-on-surface">{item.title}</span>
                            </div>
                            <span
                              className="material-symbols-outlined text-base text-on-surface-variant shrink-0 transition-transform duration-200 group-open:rotate-180"
                              aria-hidden="true"
                            >
                              expand_more
                            </span>
                          </summary>
                          <p className="text-body-md text-on-surface-variant pt-2 pl-8">
                            {item.desc}
                          </p>
                        </details>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* SECTION 2: KARYA & REPOSITORI GITHUB */}
        <section id="projects" className="py-gutter-xl md:py-section border-b border-outline-variant">
          <div className="w-full max-w-[1280px] mx-auto px-gutter-md md:px-gutter-lg">
            <div
              data-stack-header
              className="flex flex-row items-end justify-between gap-2 md:gap-gutter-md mb-gutter-lg"
            >
              <div>
                <span className="font-mono text-mono-sm text-on-surface-variant uppercase">
                  {labels.eyebrow}
                </span>
                <h2 className="font-display text-display-lg-mobile md:text-display-lg text-primary uppercase mt-1">
                  {lang === 'id' ? 'KARYA' : 'PROJECTS'}
                </h2>
              </div>

              <div role="tablist" aria-label="Filter karya" className="inline-flex items-center gap-gutter-sm">
                <button
                  type="button"
                  role="tab"
                  aria-selected={projectFilter === 'all'}
                  onClick={() => setProjectFilter('all')}
                  className={`px-gutter-md py-2 rounded-full font-label text-label-md transition-colors ${projectFilter === 'all'
                      ? 'bg-primary text-on-primary'
                      : 'bg-surface-container-low text-on-surface-variant border border-outline-variant hover:text-primary'
                    }`}
                >
                  {labels.projectsAll}
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={projectFilter === 'web'}
                  onClick={() => setProjectFilter('web')}
                  className={`px-gutter-md py-2 rounded-full font-label text-label-md transition-colors ${projectFilter === 'web'
                      ? 'bg-primary text-on-primary'
                      : 'bg-surface-container-low text-on-surface-variant border border-outline-variant hover:text-primary'
                    }`}
                >
                  {labels.projectsWeb}
                </button>
              </div>
            </div>

            {/* 4 Project Cards */}
            <div
              ref={projectsTrackRef}
              data-wheel-scroll-x
              data-stack-group
              className="flex flex-col md:flex-row md:overflow-x-auto thin-scroll gap-gutter-md pt-2 pb-4 md:pb-3 px-1 -mx-1 items-stretch select-none"
            >
              {filteredProjects.map((project, idx) => {
                const title = pick(project, 'title', lang);
                const icon = PROJECT_ICONS[formatCleanTitle(title)] || 'web';
                return (
                  <article
                    key={project.id}
                    data-stack-card
                    style={{ '--stack-top': `${74 + idx * 10}px`, zIndex: idx + 1 } as React.CSSProperties}
                    role="button"
                    tabIndex={0}
                    onClick={() => {
                      trackClickEvent('project_viewer', title, '/');
                      setActiveProject(project);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setActiveProject(project);
                      }
                    }}
                    className="sticky md:static shadow-lg md:shadow-none cursor-pointer w-full md:shrink-0 md:w-[255px] lg:w-[calc((100%-3*16px)/4)] rounded-lg bg-surface-container-low border border-outline-variant p-gutter-md flex flex-col gap-gutter-sm hover:border-primary md:hover:-translate-y-1 transition-colors md:transition-all duration-200"
                  >
                    <div className="aspect-video w-full rounded-md bg-surface-container border border-outline-variant overflow-hidden flex items-center justify-center text-on-surface-variant relative">
                      <span className="absolute top-2 left-2 z-10 font-mono text-mono-sm text-on-surface-variant border border-outline-variant bg-surface-container-low/90 px-2 py-0.5 rounded-sm uppercase">
                        {project.category}
                      </span>
                      {project.needs_confirmation && (
                        <span className="absolute top-2 right-2 z-10 font-mono text-mono-sm text-on-surface-variant border border-outline-variant bg-surface-container-low px-2 py-0.5 rounded-sm">
                          {lang === 'id' ? 'Perlu Konfirmasi' : 'Pending'}
                        </span>
                      )}
                      {project.image_url?.startsWith('live-thumb:') &&
                      (project.preview_file_url || project.demo_url) ? (
                        <ProjectLiveThumbnail
                          project={project}
                          position={
                            (project.image_url.split(':')[1] as 'top' | 'center' | 'bottom') ||
                            'top'
                          }
                          title={title}
                        />
                      ) : project.image_url && !project.image_url.startsWith('live-thumb:') ? (
                        <img
                          src={project.image_url}
                          alt={pick(project, 'image_alt', lang) || title}
                          className="h-full w-full object-cover"
                        />
                      ) : project.preview_images && project.preview_images[0] ? (
                        <img
                          src={project.preview_images[0]}
                          alt={pick(project, 'image_alt', lang) || title}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <span className="material-symbols-outlined text-2xl" aria-hidden="true">
                          {icon}
                        </span>
                      )}
                    </div>
                    <header>
                      <h3 className="font-headline text-headline-sm text-primary">
                        {title}
                      </h3>
                    </header>
                    <p className="text-body-md text-on-surface-variant text-pretty">
                      {pick(project, 'description', lang)}
                    </p>
                  </article>
                );
              })}
            </div>

            {/* Repositori Publik GitHub (List Layout) */}
            <div className="mt-gutter-xl pt-gutter-xl border-t border-outline-variant">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm mb-gutter-lg">
                <div className="flex items-center gap-gutter-sm">
                  <span className="material-symbols-outlined text-xl text-primary" aria-hidden="true">
                    folder_data
                  </span>
                  <h3 className="font-display text-headline-md text-primary uppercase tracking-wide">
                    {labels.githubHeading}
                  </h3>
                </div>
                <a
                  href="https://github.com/kevinhutomohardjoso"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link-underline inline-flex items-center gap-1.5 font-mono text-mono-sm text-secondary hover:text-primary uppercase"
                >
                  <span>GITHUB.COM/KEVINHUTOMOHARDJOSO</span>
                  <span className="material-symbols-outlined text-base" aria-hidden="true">
                    north_east
                  </span>
                </a>
              </div>

              <div className="divide-y divide-outline-variant border-y border-outline-variant">
                {githubProjects.map((repo) => (
                  <a
                    key={repo.id}
                    href={repo.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => trackClickEvent('project_code', repo.title, '/')}
                    className="py-gutter-md flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md group hover:bg-surface-container-low/60 px-gutter-sm -mx-gutter-sm rounded-md transition-colors"
                  >
                    <div className="flex items-start gap-gutter-md">
                      <span className="material-symbols-outlined text-xl text-secondary mt-0.5 shrink-0" aria-hidden="true">
                        folder_open
                      </span>
                      <div>
                        <span className="font-headline text-headline-sm text-primary uppercase group-hover:underline">
                          {repo.title}
                        </span>
                        <p className="text-body-md text-on-surface-variant mt-1 text-pretty">
                          {repo.description}
                        </p>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-2 font-mono text-mono-sm text-secondary shrink-0">
                      <span>{repo.badge}</span>
                      <span className="material-symbols-outlined text-base" aria-hidden="true">
                        north_east
                      </span>
                    </span>
                  </a>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 3: PENGALAMAN (Stacked Cards) */}
        <section id="experience" className="py-gutter-xl md:py-section border-b border-outline-variant">
          <div className="w-full max-w-[1280px] mx-auto px-gutter-md md:px-gutter-lg">
            <div data-stack-header className="mb-gutter-lg md:mb-gutter-xl">
              <span className="font-mono text-mono-sm text-on-surface-variant uppercase">
                {labels.eyebrow}
              </span>
              <h2 className="font-display text-display-lg-mobile md:text-display-lg text-primary uppercase mt-1">
                {lang === 'id' ? 'PENGALAMAN' : 'EXPERIENCE'}
              </h2>
            </div>

            <div data-stack-group data-stack-desktop="true" className="flex flex-col gap-gutter-md md:gap-gutter-lg relative pb-8">
              {data.experiences.map((exp, idx) => {
                const bullets = lang === 'id' ? exp.bullets_id : exp.bullets_en;
                const stickyTopClass =
                  idx === 0
                    ? 'md:top-24 z-10'
                    : idx === 1
                      ? 'md:top-28 z-20'
                      : idx === 2
                        ? 'md:top-32 z-30'
                        : 'md:top-36 z-40';
                return (
                  <article
                    key={exp.id}
                    data-stack-card={idx}
                    style={{ '--stack-top': `${74 + idx * 10}px`, zIndex: idx + 1 } as React.CSSProperties}
                    className={`sticky ${stickyTopClass} shadow-lg md:shadow-none md:min-h-[280px] origin-top will-change-transform rounded-lg bg-surface-container-low border border-outline-variant p-gutter-lg grid grid-cols-1 md:grid-cols-12 gap-gutter-md items-start`}
                  >
                    <div className="md:col-span-4 flex items-start gap-gutter-md">
                      <span className="font-mono text-headline-md text-on-surface-variant">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <div>
                        <span className="font-mono text-mono-sm text-on-surface-variant block">
                          {formatPeriod(
                            exp.start_date,
                            exp.end_date,
                            exp.is_current,
                            labels.experiencePresent,
                            lang
                          )}
                        </span>
                        {exp.company && (
                          <span className="font-label text-label-md text-primary">
                            {exp.company}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="md:col-span-8 flex flex-col gap-2">
                      <h3 className="font-headline text-headline-sm text-primary">
                        {pick(exp, 'role', lang)}
                      </h3>
                      <ul className="flex flex-col gap-1.5 text-body-md text-on-surface-variant list-disc pl-5">
                        {bullets.map((b, i) => (
                          <li key={i}>{b}</li>
                        ))}
                      </ul>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* SECTION 4: SERTIFIKASI */}
        <section id="certifications" className="py-gutter-xl md:py-section border-b border-outline-variant">
          <div className="w-full max-w-[1280px] mx-auto px-gutter-md md:px-gutter-lg">
            <div className="mb-gutter-lg">
              <span className="font-mono text-mono-sm text-on-surface-variant uppercase">
                {labels.eyebrow}
              </span>
              <h2 className="font-display text-headline-lg-mobile md:text-headline-lg text-primary uppercase mt-1">
                {labels.certificationsHeading}
              </h2>
            </div>

            <div className="flex flex-col gap-gutter-md">
              {data.certifications.map((cert) => (
                <article
                  key={cert.id}
                  className="rounded-lg bg-surface-container-low border border-outline-variant p-gutter-lg flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md"
                >
                  <div className="flex items-start gap-gutter-md min-w-0">
                    <span className="material-symbols-outlined text-2xl text-primary mt-0.5 shrink-0" aria-hidden="true">
                      verified
                    </span>
                    <div>
                      <h3 className="font-headline text-headline-sm text-primary">
                        {pick(cert, 'title', lang)}
                      </h3>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-gutter-sm px-3 py-1 rounded-full bg-surface-container border border-outline-variant font-mono text-mono-sm text-primary shrink-0 self-start sm:self-auto">
                    <span className="w-2 h-2 rounded-full bg-status-open" aria-hidden="true" />
                    <span>{pick(cert, 'status', lang)}</span>
                  </span>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* SECTION 5: PERANGKAT LUNAK (Grouped 4 + 4) */}
        <section id="software" className="py-gutter-xl md:py-section border-b border-outline-variant">
          <div className="w-full max-w-[1280px] mx-auto px-gutter-md md:px-gutter-lg flex flex-col gap-gutter-xl">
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

            {/* Group 1: Data, Dokumen & Formulir */}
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

            {/* Group 2: Desain, Web & Pengembangan */}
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

        {/* SECTION 6: RATING, KRITIK & SARAN */}
        <FeedbackSection initialSummary={data.feedbackSummary} />

        {/* SECTION 7: KONTAK */}
        <section id="contact" className="py-gutter-xl md:py-section">
          <div className="w-full max-w-[1280px] mx-auto px-gutter-md md:px-gutter-lg text-center flex flex-col items-center gap-gutter-lg">
            <span className="font-mono text-mono-sm text-on-surface-variant uppercase">
              {labels.eyebrow}
            </span>
            <h2 className="font-display text-display-lg-mobile md:text-display-lg text-primary uppercase max-w-3xl text-balance">
              {contactHeading}
            </h2>

            <div className="flex flex-wrap items-center justify-center gap-gutter-sm mt-gutter-sm">
              {whatsappContact && (
                <a
                  href={whatsappContact.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackClickEvent('contact_whatsapp', whatsappContact.label, '/')}
                  className="btn-metallic inline-flex items-center gap-2 px-gutter-lg py-3 rounded-full font-label text-label-lg"
                >
                  <span>WhatsApp ({whatsappContact.label})</span>
                  <span className="material-symbols-outlined text-lg" aria-hidden="true">
                    arrow_outward
                  </span>
                </a>
              )}
              {emailContact && (
                <a
                  href={emailContact.url}
                  onClick={() => trackClickEvent('contact_email', emailContact.label, '/')}
                  className="inline-flex items-center gap-2 px-gutter-lg py-3 rounded-full bg-surface-container-low border border-outline-variant text-primary font-label text-label-lg hover:border-outline transition-colors"
                >
                  <span>Email</span>
                  <span className="material-symbols-outlined text-lg" aria-hidden="true">
                    mail
                  </span>
                </a>
              )}
              {telegramContact && (
                <a
                  href={telegramContact.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackClickEvent('contact_telegram', telegramContact.label, '/')}
                  className="inline-flex items-center gap-2 px-gutter-lg py-3 rounded-full bg-surface-container-low border border-outline-variant text-primary font-label text-label-lg hover:border-outline transition-colors"
                >
                  <span>Telegram</span>
                  <span className="material-symbols-outlined text-lg" aria-hidden="true">
                    send
                  </span>
                </a>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-center gap-gutter-lg pt-gutter-md font-mono text-mono-sm text-on-surface-variant">
              {socialContacts.map((sc) => (
                <a
                  key={sc.id}
                  href={sc.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackClickEvent(`contact_${sc.type}`, sc.label, '/')}
                  className="link-underline hover:text-primary transition-colors uppercase"
                >
                  {sc.type} ↗
                </a>
              ))}
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />

      <ProjectViewerModal
        project={activeProject}
        onClose={() => setActiveProject(null)}
      />
      <ContactModal
        open={contactOpen}
        onClose={() => setContactOpen(false)}
        contacts={data.contacts}
      />
    </div>
  );
}

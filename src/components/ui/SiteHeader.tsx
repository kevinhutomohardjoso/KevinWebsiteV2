'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { UI_LABELS } from '@/lib/i18n';
import { useThemeLang } from '@/components/effects/ThemeLangContext';

interface SiteHeaderProps {
  variant?: 'home' | 'about';
}

export function SiteHeader({ variant = 'home' }: SiteHeaderProps) {
  const { lang, setLang, theme, toggleTheme } = useThemeLang();
  const [hidden, setHidden] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navRef = useRef<HTMLElement | null>(null);
  const indicatorRef = useRef<HTMLSpanElement | null>(null);
  const activeIdxRef = useRef(0);
  const labels = UI_LABELS[lang];

  const moveIndicator = (el: HTMLElement | null) => {
    const nav = navRef.current;
    const indicator = indicatorRef.current;
    if (!nav || !indicator || !el) return;
    const navRect = nav.getBoundingClientRect();
    const elRect = el.getBoundingClientRect();
    if (elRect.width === 0) return;
    indicator.style.width = `${elRect.width}px`;
    indicator.style.transform = `translateX(${elRect.left - navRect.left - 8}px)`;
  };

  useEffect(() => {
    activeIdxRef.current = variant === 'about' ? 4 : 0;
    const nav = navRef.current;
    if (!nav) return;
    const items = Array.from(nav.querySelectorAll<HTMLElement>('[data-nav-item]'));
    if (items.length > 0) {
      moveIndicator(items[activeIdxRef.current] ?? items[0]);
    }
    const onResize = () => {
      const curr = items[activeIdxRef.current] ?? items[0];
      if (curr) moveIndicator(curr);
    };
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, [lang, variant]);

  useEffect(() => {
    let lastY = window.scrollY;
    const onScroll = () => {
      const currentY = window.scrollY;
      if (currentY > 120 && currentY > lastY + 6) {
        setHidden(true);
        setMobileMenuOpen(false);
        document.documentElement.classList.add('header-hidden');
      } else if (currentY < lastY - 4 || currentY <= 40) {
        setHidden(false);
        document.documentElement.classList.remove('header-hidden');
      }
      lastY = currentY;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      document.documentElement.classList.remove('header-hidden');
    };
  }, []);

  return (
    <header
      id="site-header"
      className={`sticky top-0 z-40 w-full px-gutter-md md:px-gutter-lg py-gutter-md bg-background/85 backdrop-blur-md border-b border-outline-variant/60 transition-transform duration-300 ${
        hidden ? '-translate-y-full' : 'translate-y-0'
      }`}
    >
      <div className="w-full max-w-[1280px] mx-auto flex items-center justify-between gap-gutter-md">
        {/* Brand */}
        <button
          type="button"
          onClick={() => {
            if (window.location.pathname === '/') {
              window.location.reload();
            } else {
              window.location.href = '/';
            }
          }}
          className="flex items-center gap-gutter-sm group focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary rounded-sm text-left"
        >
          <img
            src="/assets/kevin-logo.png"
            alt="Logo Kevin Hutomo"
            className="w-8 h-8 object-contain rounded-sm kevin-brand-logo transition-transform duration-200 group-hover:scale-105"
          />
          <span className="hidden sm:inline font-headline text-label-lg tracking-wider text-primary uppercase">
            KEVIN HUTOMO HARDJOSO
          </span>
          <span className="sm:hidden font-headline text-label-md tracking-wider text-primary uppercase">
            KEVIN H. HARJOSO
          </span>
        </button>

        {/* Center Glassmorphism Pill Nav */}
        <nav
          ref={navRef}
          id="glass-nav"
          aria-label="Navigasi Utama"
          onMouseLeave={() => {
            const items = navRef.current?.querySelectorAll<HTMLElement>('[data-nav-item]');
            if (items && items[activeIdxRef.current]) moveIndicator(items[activeIdxRef.current]);
          }}
          className="hidden md:flex relative items-center gap-1 px-2 py-1.5 rounded-full bg-surface-container-low/75 backdrop-blur-md border border-outline-variant/80"
        >
          <span
            ref={indicatorRef}
            id="nav-pill-indicator"
            aria-hidden="true"
            className="absolute top-1.5 bottom-1.5 rounded-full bg-surface-container-high border border-outline-variant/60 transition-all duration-300 ease-out pointer-events-none"
          />
          {[
            { href: variant === 'home' ? '#hero' : '/#hero', label: lang === 'id' ? 'Beranda' : 'Home', isRoute: variant !== 'home' },
            { href: variant === 'home' ? '#services' : '/#services', label: labels.navServices, isRoute: variant !== 'home' },
            { href: variant === 'home' ? '#projects' : '/#projects', label: labels.navProjects, isRoute: variant !== 'home' },
            { href: variant === 'home' ? '#experience' : '/#experience', label: labels.navExperience, isRoute: variant !== 'home' },
            { href: '/about', label: labels.navAbout, isRoute: true },
            { href: variant === 'home' ? '#contact' : '/#contact', label: labels.navContact, isRoute: variant !== 'home' },
          ].map((item, idx) => {
            const isActive = variant === 'about' ? idx === 4 : idx === 0;
            return item.isRoute ? (
              <Link
                key={item.href}
                href={item.href}
                data-nav-item
                onMouseEnter={(e) => moveIndicator(e.currentTarget)}
                onClick={(e) => {
                  activeIdxRef.current = idx;
                  moveIndicator(e.currentTarget);
                }}
                className={`relative z-10 px-3.5 py-1.5 rounded-full font-label text-label-md transition-colors duration-state-change ${
                  isActive ? 'text-primary' : 'text-on-surface-variant hover:text-primary'
                }`}
              >
                {item.label}
              </Link>
            ) : (
              <a
                key={item.href}
                href={item.href}
                data-nav-item
                onMouseEnter={(e) => moveIndicator(e.currentTarget)}
                onClick={(e) => {
                  activeIdxRef.current = idx;
                  moveIndicator(e.currentTarget);
                }}
                className={`relative z-10 px-3.5 py-1.5 rounded-full font-label text-label-md transition-colors duration-state-change ${
                  isActive ? 'text-primary' : 'text-on-surface-variant hover:text-primary'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Right Controls: Theme Toggle + Language Switcher ID / EN + Mobile Menu */}
        <div className="flex items-center gap-1.5 sm:gap-gutter-sm shrink-0">
          <button
            type="button"
            id="theme-toggle"
            onClick={(e) => toggleTheme(e)}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="w-8 h-8 md:w-9 md:h-9 rounded-full bg-surface-container-low border border-outline-variant text-primary inline-flex items-center justify-center hover:border-outline transition-colors"
          >
            <span className="material-symbols-outlined text-base md:text-lg" aria-hidden="true">
              {theme === 'dark' ? 'light_mode' : 'dark_mode'}
            </span>
          </button>

          <div
            role="group"
            aria-label="Pilih bahasa"
            className="flex items-center gap-0.5 md:gap-1 p-0.5 md:p-1 rounded-full bg-surface-container-low border border-outline-variant"
          >
            <button
              type="button"
              onClick={() => setLang('id')}
              className={`px-2 md:px-3 py-1 rounded-full font-mono text-mono-sm transition-colors duration-state-change ${
                lang === 'id'
                  ? 'bg-primary text-on-primary font-semibold'
                  : 'text-on-surface-variant hover:text-primary'
              }`}
            >
              ID
            </button>
            <button
              type="button"
              onClick={() => setLang('en')}
              className={`px-2 md:px-3 py-1 rounded-full font-mono text-mono-sm transition-colors duration-state-change ${
                lang === 'en'
                  ? 'bg-primary text-on-primary font-semibold'
                  : 'text-on-surface-variant hover:text-primary'
              }`}
            >
              EN
            </button>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-menu"
            aria-label="Menu"
            className="md:hidden w-8 h-8 rounded-full bg-surface-container-low border border-outline-variant inline-flex items-center justify-center text-primary"
          >
            <span className="material-symbols-outlined text-lg" aria-hidden="true">
              {mobileMenuOpen ? 'close' : 'menu'}
            </span>
          </button>
        </div>
      </div>

      {/* Collapsible Mobile Menu */}
      {mobileMenuOpen && (
        <nav
          id="mobile-menu"
          aria-label="Navigasi Mobile"
          className="md:hidden pt-3 pb-2 flex flex-col gap-1 border-t border-outline-variant mt-3"
        >
          {[
            { href: variant === 'home' ? '#services' : '/#services', label: labels.navServices, isRoute: variant !== 'home' },
            { href: variant === 'home' ? '#projects' : '/#projects', label: labels.navProjects, isRoute: variant !== 'home' },
            { href: variant === 'home' ? '#experience' : '/#experience', label: labels.navExperience, isRoute: variant !== 'home' },
            { href: '/about', label: labels.navAbout, isRoute: true },
            { href: variant === 'home' ? '#contact' : '/#contact', label: labels.navContact, isRoute: variant !== 'home' },
          ].map((item) =>
            item.isRoute ? (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2 rounded-md text-label-md text-on-surface hover:bg-surface-container-low"
              >
                {item.label}
              </Link>
            ) : (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2 rounded-md text-label-md text-on-surface hover:bg-surface-container-low"
              >
                {item.label}
              </a>
            )
          )}
        </nav>
      )}
    </header>
  );
}

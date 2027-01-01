'use client';

import React from 'react';
import { UI_LABELS } from '@/lib/i18n';
import { useThemeLang } from '@/components/effects/ThemeLangContext';

export function SiteFooter() {
  const { lang } = useThemeLang();
  const labels = UI_LABELS[lang];

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="border-t border-outline-variant bg-background">
      <div className="mx-auto grid w-full max-w-[1280px] grid-cols-1 md:grid-cols-3 items-center gap-gutter-md px-gutter-md md:px-gutter-xl py-gutter-lg">
        {/* Left: Logo & Name */}
        <div className="flex items-center justify-center md:justify-start gap-3">
          <img
            src="/assets/kevin-logo.png"
            alt="Kevin Hutomo Hardjoso"
            className="h-6 w-6 object-contain kevin-brand-logo"
          />
          <span className="font-mono text-mono-sm text-primary uppercase tracking-wider">
            KEVIN HUTOMO HARDJOSO
          </span>
        </div>

        {/* Center: Copyright */}
        <p className="text-center font-mono text-mono-sm text-on-surface-variant">
          {labels.copyright}
        </p>

        {/* Right: Back to Top */}
        <div className="flex justify-center md:justify-end">
          <button
            type="button"
            onClick={scrollToTop}
            className="inline-flex items-center gap-2 rounded-full border border-outline-variant bg-surface-container-low px-4 py-2 font-mono text-mono-sm text-primary hover:border-primary transition-colors"
          >
            <span>{labels.backToTop}</span>
            <span className="material-symbols-outlined text-base" aria-hidden="true">
              arrow_upward
            </span>
          </button>
        </div>
      </div>
    </footer>
  );
}

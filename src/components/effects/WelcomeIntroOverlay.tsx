'use client';

import React, { useEffect, useState } from 'react';
import { UI_LABELS } from '@/lib/i18n';
import { useThemeLang } from './ThemeLangContext';

export function WelcomeIntroOverlay({ onRevealed }: { onRevealed?: () => void }) {
  const { lang, introReplayKey } = useThemeLang();
  const [phase, setPhase] = useState<'idle' | 'playing' | 'done'>('idle');
  const labels = UI_LABELS[lang];

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setPhase('done');
      onRevealed?.();
      return;
    }

    setPhase('playing');
    const timer = window.setTimeout(() => {
      setPhase('done');
      onRevealed?.();
    }, 2550);

    return () => window.clearTimeout(timer);
  }, [introReplayKey, onRevealed]);

  const handleSkip = () => {
    setPhase('done');
    onRevealed?.();
  };

  if (phase === 'done') return null;

  return (
    <>
      <div
        id="welcome-intro"
        onClick={handleSkip}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') handleSkip();
        }}
        aria-label={labels.skipIntroHint}
        className={`intro-overlay ${phase === 'playing' ? 'is-playing' : ''}`}
      >
        <div className="intro-water-surface" aria-hidden="true" />
        <div className="intro-dark-spread" aria-hidden="true" />
        <div className="intro-logo-wrap">
          <img
            src="/assets/kevin-logo.png"
            alt="Kevin Hutomo Hardjoso"
            className="w-16 h-16 object-contain kevin-brand-logo"
          />
        </div>
        <div className="intro-water-dot" aria-hidden="true" />
        <span className="absolute bottom-8 font-mono text-mono-sm text-on-surface-variant/70 tracking-wider uppercase">
          {labels.skipIntroHint}
        </span>
      </div>

      <div
        id="intro-ripple-layer"
        aria-hidden="true"
        className={`intro-ripple-layer ${phase === 'playing' ? 'is-playing' : ''}`}
      >
        <div className="intro-water-ripple-1" />
        <div className="intro-water-ripple-2" />
        <div className="intro-water-ripple-3" />
      </div>
    </>
  );
}

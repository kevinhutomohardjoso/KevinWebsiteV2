'use client';

import React, { useEffect, useRef, useState } from 'react';
import { UI_LABELS } from '@/lib/i18n';
import { useThemeLang } from './ThemeLangContext';

export function WelcomeIntroOverlay({ onRevealed }: { onRevealed?: () => void }) {
  const { lang, introReplayKey, hasShownIntro, markIntroShown } = useThemeLang();
  const [phase, setPhase] = useState<'idle' | 'playing' | 'done'>(() =>
    hasShownIntro ? 'done' : 'idle'
  );
  const onRevealedRef = useRef(onRevealed);
  onRevealedRef.current = onRevealed;
  const labels = UI_LABELS[lang];

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || (hasShownIntro && introReplayKey === 0)) {
      setPhase('done');
      markIntroShown();
      onRevealedRef.current?.();
      return;
    }

    setPhase('playing');
    const timer = window.setTimeout(() => {
      setPhase('done');
      markIntroShown();
      onRevealedRef.current?.();
    }, 2550);

    return () => window.clearTimeout(timer);
    // Only run on initial mount or explicit introReplayKey increment
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [introReplayKey]);

  const handleSkip = () => {
    setPhase('done');
    markIntroShown();
    onRevealedRef.current?.();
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

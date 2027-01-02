'use client';

import React, { useEffect, useRef, useState } from 'react';
import { UI_LABELS } from '@/lib/i18n';
import { useThemeLang } from './ThemeLangContext';

const INTRO_PARTICLES = Array.from({ length: 18 }, (_, i) => {
  const angle = (i / 18) * Math.PI * 2 + (i % 3) * 0.2;
  const dist = 56 + (i % 4) * 28;
  return {
    id: i,
    tx: `${Math.round(Math.cos(angle) * dist)}px`,
    ty: `${Math.round(Math.sin(angle) * dist)}px`,
    size: 3 + (i % 3),
    delay: `${(i % 5) * 40}ms`,
  };
});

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
    }, 1450);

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
    <div
      id="welcome-intro"
      onClick={handleSkip}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') handleSkip();
      }}
      aria-label={labels.skipIntroHint}
      className={`intro-overlay bg-grid-pattern ${phase === 'playing' ? 'is-playing' : ''}`}
    >
      <div className="relative flex items-center justify-center">
        <div className="intro-logo-wrap">
          <img
            src="/assets/kevin-logo.png"
            alt="Kevin Hutomo Hardjoso"
            className="w-16 h-16 object-contain kevin-brand-logo"
          />
        </div>
        <div className="intro-particles-burst" aria-hidden="true">
          {INTRO_PARTICLES.map((p) => (
            <span
              key={p.id}
              className="intro-particle-dot"
              style={
                {
                  width: `${p.size}px`,
                  height: `${p.size}px`,
                  '--tx': p.tx,
                  '--ty': p.ty,
                  animationDelay: `calc(0.42s + ${p.delay})`,
                } as React.CSSProperties
              }
            />
          ))}
        </div>
      </div>

      <span className="absolute bottom-8 font-mono text-mono-sm text-on-surface-variant/70 tracking-wider uppercase">
        {labels.skipIntroHint}
      </span>
    </div>
  );
}

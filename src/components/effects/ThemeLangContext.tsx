'use client';

import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import type { Lang } from '@/lib/supabase/types';

type ThemeMode = 'dark' | 'light';

const SCRAMBLE_GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/#*';

interface ThemeLangContextValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  toggleLang: () => void;
  theme: ThemeMode;
  toggleTheme: (e?: React.MouseEvent<HTMLElement>) => void;
  introReplayKey: number;
  replayIntro: () => void;
  hasShownIntro: boolean;
  markIntroShown: () => void;
}

const ThemeLangContext = createContext<ThemeLangContextValue | null>(null);

export function ThemeLangProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>('id');
  const [theme, setTheme] = useState<ThemeMode>('dark');
  const [introReplayKey, setIntroReplayKey] = useState(0);
  const [hasShownIntro, setHasShownIntro] = useState(false);
  const scrambleCleanupRef = useRef<(() => void) | null>(null);

  const markIntroShown = useCallback(() => {
    setHasShownIntro(true);
  }, []);

  const runScrambleDecode = useCallback(() => {
    if (typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    scrambleCleanupRef.current?.();

    let rafId = 0;
    const savedNodes: { node: Text; target: string }[] = [];

    const startRaf = window.requestAnimationFrame(() => {
      const roots = document.querySelectorAll('header, main, footer');
      const walker = (root: Element) => {
        const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
          acceptNode(node) {
            const parent = node.parentElement;
            if (!parent) return NodeFilter.FILTER_REJECT;
            const tag = parent.tagName;
            if (
              tag === 'SCRIPT' ||
              tag === 'STYLE' ||
              tag === 'TEXTAREA' ||
              tag === 'OPTION' ||
              parent.classList.contains('material-symbols-outlined') ||
              parent.getAttribute('aria-hidden') === 'true'
            ) {
              return NodeFilter.FILTER_REJECT;
            }
            const val = node.nodeValue ?? '';
            if (!val.trim()) return NodeFilter.FILTER_REJECT;
            return NodeFilter.FILTER_ACCEPT;
          },
        });
        let curr = tw.nextNode();
        while (curr) {
          const textNode = curr as Text;
          savedNodes.push({ node: textNode, target: textNode.nodeValue ?? '' });
          curr = tw.nextNode();
        }
      };

      roots.forEach(walker);
      if (savedNodes.length === 0) return;

      const duration = 520;
      const startTime = performance.now();

      const step = (now: number) => {
        const progress = Math.min(1, (now - startTime) / duration);
        for (let i = 0; i < savedNodes.length; i++) {
          const { node, target } = savedNodes[i];
          if (!node.isConnected) continue;
          if (progress >= 1) {
            node.nodeValue = target;
            continue;
          }
          const revealCount = Math.floor(target.length * progress);
          let out = '';
          for (let c = 0; c < target.length; c++) {
            const ch = target[c];
            if (c < revealCount || ch === ' ' || ch === '\n' || ch === '\t') {
              out += ch;
            } else {
              out += SCRAMBLE_GLYPHS[(c + Math.floor(now / 28) + i) % SCRAMBLE_GLYPHS.length];
            }
          }
          node.nodeValue = out;
        }
        if (progress < 1) {
          rafId = window.requestAnimationFrame(step);
        }
      };

      rafId = window.requestAnimationFrame(step);
    });

    scrambleCleanupRef.current = () => {
      window.cancelAnimationFrame(startRaf);
      if (rafId) window.cancelAnimationFrame(rafId);
      for (const { node, target } of savedNodes) {
        if (node.isConnected && node.nodeValue !== target) {
          node.nodeValue = target;
        }
      }
    };
  }, []);

  useEffect(() => {
    // Restore language preference
    const savedLang = localStorage.getItem('kevin_lang');
    if (savedLang === 'id' || savedLang === 'en') {
      setLangState(savedLang);
      document.documentElement.lang = savedLang;
    } else if (navigator.language.toLowerCase().startsWith('en')) {
      setLangState('en');
      document.documentElement.lang = 'en';
    }

    // Restore theme preference (default Obsidian Dark)
    const savedTheme = localStorage.getItem('kevin_theme');
    if (savedTheme === 'light') {
      setTheme('light');
      document.documentElement.classList.add('theme-light');
    } else {
      setTheme('dark');
      document.documentElement.classList.remove('theme-light');
    }
  }, []);

  // Mouse-following radial glow on desktop
  useEffect(() => {
    const glow = document.getElementById('mouse-glow');
    if (!glow) return;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      glow.style.setProperty('--mx', `${e.clientX}px`);
      glow.style.setProperty('--my', `${e.clientY}px`);
      glow.style.opacity = '1';
    };
    const onLeave = () => {
      glow.style.opacity = '0';
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    return () => {
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, []);

  const setLang = useCallback(
    (next: Lang) => {
      if (next === lang) return;
      setLangState(next);
      localStorage.setItem('kevin_lang', next);
      document.documentElement.lang = next;
      runScrambleDecode();
    },
    [lang, runScrambleDecode]
  );

  const toggleLang = useCallback(() => {
    setLang(lang === 'id' ? 'en' : 'id');
  }, [lang, setLang]);

  const applyThemeClass = useCallback((next: ThemeMode) => {
    setTheme(next);
    localStorage.setItem('kevin_theme', next);
    if (next === 'light') {
      document.documentElement.classList.add('theme-light');
    } else {
      document.documentElement.classList.remove('theme-light');
    }
  }, []);

  const toggleTheme = useCallback(
    (e?: React.MouseEvent<HTMLElement>) => {
      const next: ThemeMode = theme === 'dark' ? 'light' : 'dark';
      const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const doc = document as Document & {
        startViewTransition?: (cb: () => void) => { ready: Promise<void>; finished: Promise<void> };
      };

      if (!doc.startViewTransition || prefersReduced || !e) {
        applyThemeClass(next);
        return;
      }

      const x = e.clientX;
      const y = e.clientY;
      const endRadius = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y)
      );

      document.documentElement.classList.add('theme-transitioning');
      const transition = doc.startViewTransition(() => {
        applyThemeClass(next);
      });

      transition.ready
        .then(() => {
          document.documentElement.animate(
            {
              clipPath: [
                `circle(0px at ${x}px ${y}px)`,
                `circle(${endRadius}px at ${x}px ${y}px)`,
              ],
            },
            {
              duration: 450,
              easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
              pseudoElement: '::view-transition-new(root)',
            }
          );
        })
        .catch(() => {});

      transition.finished.finally(() => {
        document.documentElement.classList.remove('theme-transitioning');
      });
    },
    [theme, applyThemeClass]
  );

  const replayIntro = useCallback(() => {
    sessionStorage.removeItem('kevin_intro_seen');
    setIntroReplayKey((k) => k + 1);
  }, []);

  return (
    <ThemeLangContext.Provider
      value={{
        lang,
        setLang,
        toggleLang,
        theme,
        toggleTheme,
        introReplayKey,
        replayIntro,
        hasShownIntro,
        markIntroShown,
      }}
    >
      <div id="mouse-glow" aria-hidden="true" />
      {children}
    </ThemeLangContext.Provider>
  );
}

export function useThemeLang() {
  const ctx = useContext(ThemeLangContext);
  if (!ctx) {
    throw new Error('useThemeLang must be used inside ThemeLangProvider');
  }
  return ctx;
}

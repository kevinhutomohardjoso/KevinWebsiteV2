'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient, isSupabaseConfigured } from '@/lib/supabase/client';
import { useThemeLang } from '@/components/effects/ThemeLangContext';

interface LoginClientProps {
  adminBasePath: string;
}

export function LoginClient({ adminBasePath }: LoginClientProps) {
  const router = useRouter();
  const { theme, toggleTheme } = useThemeLang();

  const cardRef = useRef<HTMLDivElement | null>(null);
  const [expanded, setExpanded] = useState(false);
  const [forceCollapsed, setForceCollapsed] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'error' | 'info'; text: string } | null>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (cardRef.current && !cardRef.current.contains(e.target as Node)) {
        setExpanded(false);
        setForceCollapsed(false);
      }
    };
    document.addEventListener('click', onDocClick);
    return () => document.removeEventListener('click', onDocClick);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    if (!isSupabaseConfigured()) {
      if (process.env.NODE_ENV === 'development') {
        document.cookie = 'kevin_dev_preview=1; path=/; SameSite=Lax';
        router.replace(adminBasePath);
        router.refresh();
        return;
      }
      setFeedback({
        type: 'error',
        text: 'Supabase belum dikonfigurasi di .env.local.',
      });
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        setFeedback({ type: 'error', text: 'Email atau kata sandi tidak valid.' });
        setLoading(false);
        return;
      }

      const { data: isAdmin, error: adminErr } = await supabase.rpc('is_admin');
      if (adminErr || !isAdmin) {
        await supabase.auth.signOut();
        setFeedback({
          type: 'error',
          text: 'Akun ini tidak memiliki akses admin.',
        });
        setLoading(false);
        return;
      }

      router.replace(adminBasePath);
      router.refresh();
    } catch {
      setFeedback({ type: 'error', text: 'Terjadi kesalahan saat masuk.' });
      setLoading(false);
    }
  };

  return (
    <div className="bg-grid-pattern bg-background text-on-background overflow-hidden">
      <div className="login-shell relative flex flex-col overflow-hidden">
        {/* Minimal Floating Theme Toggle Only (No Public Navigation) */}
        <header className="fixed top-0 left-0 right-0 z-20 px-gutter-lg py-gutter-md pointer-events-none">
          <div className="w-full max-w-[1280px] mx-auto flex items-center justify-end">
            <button
              id="theme-toggle"
              type="button"
              onClick={(e) => toggleTheme(e)}
              aria-label="Ganti tema terang/gelap"
              className="pointer-events-auto inline-flex items-center justify-center w-10 h-10 rounded-full bg-surface-container-low border border-outline-variant text-on-surface hover:border-outline transition-colors duration-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
            >
              <span className="material-symbols-outlined text-lg" aria-hidden="true">
                {theme === 'dark' ? 'light_mode' : 'dark_mode'}
              </span>
            </button>
          </div>
        </header>

        {/* Centered Expandable Auth Card */}
        <main className="w-full flex-1 flex items-center justify-center px-gutter-lg py-gutter-lg">
          <section aria-labelledby="login-heading" className="w-full max-w-[380px]">
            <div
              ref={cardRef}
              id="login-card"
              tabIndex={0}
              onClick={() => {
                setForceCollapsed(false);
                setExpanded(true);
              }}
              onFocus={() => {
                setForceCollapsed(false);
                setExpanded(true);
              }}
              className={`login-card w-full rounded-xl bg-surface border border-outline-variant p-gutter-lg cursor-pointer ${
                expanded ? 'is-expanded' : ''
              } ${forceCollapsed ? 'force-collapsed' : ''}`}
            >
              {/* Always-visible Welcome Header */}
              <div
                onClick={(e) => {
                  if (expanded) {
                    e.stopPropagation();
                    setExpanded(false);
                    setForceCollapsed(true);
                  }
                }}
                className="flex flex-col items-center text-center gap-gutter-xs py-gutter-sm"
              >
                <img
                  src="/assets/kevin-logo.png"
                  alt="Logo Kevin Hutomo Hardjoso"
                  className="kevin-brand-logo login-logo-anim w-8 h-8 object-contain mb-gutter-xs"
                />
                <p className="font-headline text-headline-sm text-on-surface-variant tracking-wide uppercase">
                  WELLCOME BACK,
                </p>
                <h1
                  id="login-heading"
                  className="font-headline text-headline-md text-primary tracking-tight uppercase whitespace-nowrap"
                >
                  KEVIN H. HARDJOSO
                </h1>
              </div>

              {/* Expandable Form Body */}
              <div className="login-form-collapse">
                <div className="login-form-inner px-gutter-xs -mx-gutter-xs">
                  <form
                    id="login-form"
                    onSubmit={handleSubmit}
                    className="flex flex-col gap-gutter-sm pt-gutter-md border-t border-outline-variant/60 mt-gutter-sm"
                  >
                    <div className="flex flex-col gap-gutter-xs">
                      <label
                        htmlFor="login-identify"
                        className="font-mono text-mono-sm text-on-surface-variant uppercase tracking-widest"
                      >
                        IDENTIFY
                      </label>
                      <input
                        id="login-identify"
                        name="identify"
                        type="email"
                        autoComplete="username"
                        placeholder="Email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full px-gutter-md py-2.5 rounded-md bg-surface-container-low border border-outline-variant text-body-md text-on-surface placeholder:text-outline focus:outline-none focus:ring-0 focus:border-primary focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-state-change"
                      />
                    </div>

                    <div className="flex flex-col gap-gutter-xs">
                      <label
                        htmlFor="login-security"
                        className="font-mono text-mono-sm text-on-surface-variant uppercase tracking-widest"
                      >
                        SECURITY
                      </label>
                      <div className="relative flex items-center">
                        <input
                          id="login-security"
                          name="security"
                          type={showPassword ? 'text' : 'password'}
                          autoComplete="current-password"
                          placeholder="Password"
                          required
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          className="w-full px-gutter-md py-2.5 pr-11 rounded-md bg-surface-container-low border border-outline-variant text-body-md text-on-surface placeholder:text-outline focus:outline-none focus:ring-0 focus:border-primary focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-state-change"
                        />
                        <button
                          id="toggle-password"
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setShowPassword((s) => !s);
                          }}
                          aria-label="Tampilkan kata sandi"
                          className="absolute right-3 inline-flex items-center justify-center w-7 h-7 rounded-sm text-on-surface-variant hover:text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
                        >
                          <span className="material-symbols-outlined text-lg" aria-hidden="true">
                            {showPassword ? 'visibility_off' : 'visibility'}
                          </span>
                        </button>
                      </div>
                    </div>

                    <button
                      id="submit-login"
                      type="submit"
                      disabled={loading}
                      className="btn-metallic w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-2.5 rounded-full bg-primary text-on-primary font-label text-label-lg mt-gutter-xs active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary disabled:opacity-60"
                    >
                      <span>{loading ? 'Unlocking...' : 'Unlock Session'}</span>
                    </button>

                    <div className="flex flex-col items-center gap-gutter-xs pt-gutter-xs">
                      <button
                        id="lost-credentials-btn"
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setFeedback({
                            type: 'info',
                            text: 'Reset kata sandi melalui Dashboard Supabase Authentication → Users.',
                          });
                        }}
                        className="font-body text-label-md text-on-surface-variant hover:text-primary transition-colors duration-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary rounded-sm"
                      >
                        Lost credentials?
                      </button>
                      {feedback && (
                        <p
                          id="login-feedback"
                          className={`font-mono text-mono-sm text-center pt-gutter-xs ${
                            feedback.type === 'error' ? 'text-error' : 'text-status-open'
                          }`}
                        >
                          {feedback.text}
                        </p>
                      )}
                    </div>
                  </form>
                </div>
              </div>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}

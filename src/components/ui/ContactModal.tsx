'use client';

import React, { useEffect } from 'react';
import { UI_LABELS } from '@/lib/i18n';
import type { ContactRow } from '@/lib/supabase/types';
import { useThemeLang } from '@/components/effects/ThemeLangContext';
import { trackClickEvent } from '@/components/effects/TrafficTracker';

interface ContactModalProps {
  open: boolean;
  onClose: () => void;
  contacts: ContactRow[];
}

export function ContactModal({ open, onClose, contacts }: ContactModalProps) {
  const { lang } = useThemeLang();
  const labels = UI_LABELS[lang];

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      id="contact-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="contact-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-background/85 backdrop-blur-md p-gutter-md"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-md rounded-lg border border-outline-variant bg-surface-container-low p-gutter-lg shadow-2xl">
        <div className="flex items-center justify-between pb-gutter-md border-b border-outline-variant">
          <h3 id="contact-modal-title" className="font-headline text-headline-sm text-primary">
            {labels.contactModalTitle}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label={labels.viewerClose}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-outline-variant text-on-surface-variant hover:border-primary hover:text-primary"
          >
            <span className="material-symbols-outlined text-base" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        <ul className="mt-gutter-md flex flex-col gap-2">
          {contacts.map((c) => (
            <li key={c.id}>
              <a
                href={c.url}
                target={c.type === 'email' ? undefined : '_blank'}
                rel={c.type === 'email' ? undefined : 'noopener noreferrer'}
                onClick={() => {
                  trackClickEvent(`contact_${c.type}`, c.label, '/');
                  onClose();
                }}
                className="flex items-center justify-between rounded-md border border-outline-variant bg-surface px-4 py-3 hover:border-primary transition-colors"
              >
                <div>
                  <span className="block font-mono text-mono-sm uppercase text-secondary">
                    {c.type}
                  </span>
                  <span className="text-body-md text-primary">{c.label}</span>
                </div>
                <span className="material-symbols-outlined text-base text-on-surface-variant" aria-hidden="true">
                  arrow_forward
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

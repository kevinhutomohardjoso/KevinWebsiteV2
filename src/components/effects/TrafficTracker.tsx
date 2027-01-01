'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { useThemeLang } from './ThemeLangContext';

export function trackClickEvent(eventType: string, target: string, path = '/') {
  try {
    const payload = JSON.stringify({
      kind: 'click',
      event_type: eventType,
      target,
      path,
    });
    if (navigator.sendBeacon) {
      navigator.sendBeacon('/api/track', new Blob([payload], { type: 'application/json' }));
    } else {
      fetch('/api/track', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: payload,
        keepalive: true,
      }).catch(() => {});
    }
  } catch {
    // non-blocking
  }
}

export function TrafficTracker() {
  const pathname = usePathname();
  const { lang } = useThemeLang();

  useEffect(() => {
    if (!pathname || pathname.startsWith('/admin')) return;
    const referrer = document.referrer ? new URL(document.referrer).hostname : '';
    fetch('/api/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        kind: 'pageview',
        path: pathname,
        referrer,
        lang,
      }),
      keepalive: true,
    }).catch(() => {});
  }, [pathname, lang]);

  return null;
}

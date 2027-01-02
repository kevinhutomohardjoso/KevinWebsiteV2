'use client';

import React, { useState } from 'react';
import { UI_LABELS } from '@/lib/i18n';
import type { FeedbackSummary } from '@/lib/supabase/types';
import { useThemeLang } from '@/components/effects/ThemeLangContext';

interface FeedbackSectionProps {
  initialSummary: FeedbackSummary;
}

const CATEGORIES = ['Saran', 'Kritik', 'Pujian'] as const;

export function FeedbackSection({ initialSummary }: FeedbackSectionProps) {
  const { lang } = useThemeLang();
  const labels = UI_LABELS[lang];

  const [summary, setSummary] = useState<FeedbackSummary>(initialSummary);
  const [senderName, setSenderName] = useState('');
  const [category, setCategory] = useState<'Saran' | 'Kritik' | 'Pujian'>('Saran');
  const [rating, setRating] = useState(5);
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('submitting');
    setErrorMsg('');

    try {
      const res = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sender_name: senderName,
          category,
          rating,
          message,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setStatus('error');
        setErrorMsg(data.error || 'Terjadi kesalahan.');
        return;
      }

      if (data.summary) {
        setSummary(data.summary);
      }
      setStatus('success');
      setSenderName('');
      setMessage('');
      setRating(5);
    } catch {
      setStatus('error');
      setErrorMsg('Gagal terhubung ke server.');
    }
  };

  return (
    <section id="feedback" className="py-gutter-xl md:py-section border-b border-outline-variant">
      <div className="w-full max-w-[1280px] mx-auto px-gutter-md md:px-gutter-lg">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-stretch">
          {/* Left Column: Heading + Description + Average Rating Card */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-gutter-md h-full">
            <div className="flex flex-col gap-gutter-md">
              <div>
                <span className="font-mono text-mono-sm text-on-surface-variant uppercase">
                  {labels.eyebrow}
                </span>
                <h2 className="font-display text-display-lg-mobile md:text-display-lg text-primary uppercase mt-1">
                  {labels.feedbackHeading}
                </h2>
              </div>
              <p className="text-body-md text-on-surface-variant text-pretty">
                {labels.feedbackSub}
              </p>
            </div>

            <div className="rounded-lg bg-surface-container-low border border-outline-variant p-gutter-lg flex items-center justify-between gap-gutter-md">
              <div>
                <span className="font-mono text-mono-sm text-on-surface-variant uppercase block">
                  {labels.feedbackAvgLabel}
                </span>
                <div className="flex items-baseline gap-2 mt-1">
                  <span className="font-display text-headline-lg-mobile md:text-headline-lg text-primary">
                    {summary.avg_rating > 0 ? summary.avg_rating.toFixed(1) : '0.0'} / 5.0
                  </span>
                </div>
                <span className="font-mono text-mono-sm text-on-surface-variant block mt-1">
                  {summary.total_reviews} {labels.feedbackReviewsUnit}
                </span>
              </div>
              <div className="flex items-center gap-1" aria-label={labels.feedbackAvgLabel}>
                {[1, 2, 3, 4, 5].map((star) => {
                  const filled = star <= Math.round(summary.avg_rating);
                  return (
                    <span
                      key={star}
                      style={{ fontVariationSettings: `'FILL' ${filled ? 1 : 0}` }}
                      className={`material-symbols-outlined text-lg ${
                        filled ? 'text-[#F59E0B]' : 'text-outline-variant'
                      }`}
                      aria-hidden="true"
                    >
                      star
                    </span>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Column: Feedback Form Card */}
          <div className="lg:col-span-7 h-full">
            <form
              id="feedback-form"
              onSubmit={handleSubmit}
              className="rounded-lg bg-surface-container-low border border-outline-variant p-gutter-lg flex flex-col justify-between gap-gutter-md h-full"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm pb-gutter-sm border-b border-outline-variant">
                <span className="font-mono text-mono-sm text-on-surface-variant uppercase">
                  {labels.feedbackRatingLabel}
                </span>
                <div className="flex items-center gap-1" role="radiogroup" aria-label={labels.feedbackRatingLabel}>
                  {[1, 2, 3, 4, 5].map((star) => {
                    const selected = star <= rating;
                    return (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        aria-label={`${star} star`}
                        className={`p-1 transition-colors ${
                          selected
                            ? 'text-[#F59E0B]'
                            : 'text-on-surface-variant hover:text-[#F59E0B]/80'
                        }`}
                      >
                        <span
                          style={{ fontVariationSettings: `'FILL' ${selected ? 1 : 0}` }}
                          className="material-symbols-outlined text-2xl"
                          aria-hidden="true"
                        >
                          star
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="fb-name"
                    className="font-mono text-mono-sm text-on-surface-variant uppercase"
                  >
                    {labels.feedbackNameLabel}
                  </label>
                  <input
                    id="fb-name"
                    type="text"
                    maxLength={80}
                    value={senderName}
                    onChange={(e) => setSenderName(e.target.value)}
                    placeholder={labels.feedbackNamePlaceholder}
                    className="w-full rounded-md bg-surface-container border border-outline-variant px-3.5 py-2.5 text-body-md text-primary placeholder:text-on-surface-variant focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="fb-type"
                    className="font-mono text-mono-sm text-on-surface-variant uppercase"
                  >
                    {labels.feedbackCategoryLabel}
                  </label>
                  <select
                    id="fb-type"
                    value={category}
                    onChange={(e) => setCategory(e.target.value as 'Saran' | 'Kritik' | 'Pujian')}
                    className="w-full rounded-md bg-surface-container border border-outline-variant px-3.5 py-2.5 text-body-md text-primary focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="fb-message"
                  className="font-mono text-mono-sm text-on-surface-variant uppercase"
                >
                  {labels.feedbackMessageLabel}
                </label>
                <textarea
                  id="fb-message"
                  rows={3}
                  required
                  minLength={3}
                  maxLength={2000}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={labels.feedbackMessagePlaceholder}
                  className="w-full rounded-md bg-surface-container border border-outline-variant px-3.5 py-2.5 text-body-md text-primary placeholder:text-on-surface-variant focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-gutter-sm pt-1">
                <button
                  type="submit"
                  disabled={status === 'submitting'}
                  className="btn-metallic inline-flex items-center justify-center gap-2 px-gutter-lg py-3 rounded-full font-label text-label-lg disabled:opacity-60"
                >
                  {status === 'submitting' ? labels.feedbackSubmitting : labels.feedbackSubmit}
                </button>
                {status === 'success' && (
                  <p className="font-mono text-mono-sm text-status-open">
                    {labels.feedbackSuccess}
                  </p>
                )}
                {status === 'error' && (
                  <p className="font-mono text-mono-sm text-error">{errorMsg}</p>
                )}
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}

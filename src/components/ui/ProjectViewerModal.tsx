'use client';

import React, { useEffect, useState } from 'react';
import { formatCleanTitle, pick, UI_LABELS } from '@/lib/i18n';
import type { ProjectRow } from '@/lib/supabase/types';
import { useThemeLang } from '@/components/effects/ThemeLangContext';

interface ProjectViewerModalProps {
  project: ProjectRow | null;
  onClose: () => void;
}

export function ProjectViewerModal({ project, onClose }: ProjectViewerModalProps) {
  const { lang } = useThemeLang();
  const labels = UI_LABELS[lang];
  const [iframeKey, setIframeKey] = useState(0);
  const [slideIndex, setSlideIndex] = useState(0);
  const [slideDir, setSlideDir] = useState<'next' | 'prev'>('next');
  const [fetchedHtmlDoc, setFetchedHtmlDoc] = useState<string | null>(null);
  const [activeMode, setActiveMode] = useState<'image' | 'html' | 'live'>('html');

  const previewFileUrl = project?.preview_file_url?.trim() || '';
  const liveDemoUrl = project?.demo_url?.trim() || '';
  const rawImages =
    project?.preview_images && project.preview_images.length > 0
      ? project.preview_images
      : project?.image_url && !project.image_url.startsWith('live-thumb:')
        ? [project.image_url]
        : [];
  const images = rawImages.filter((u) => Boolean(u && !u.startsWith('live-thumb:')));

  const [imgError, setImgError] = useState(false);

  const hasImageOption = images.length > 0;
  const hasHtmlOption = Boolean(previewFileUrl);
  const hasLiveOption = Boolean(liveDemoUrl);
  const availableModesCount =
    (hasImageOption ? 1 : 0) + (hasHtmlOption ? 1 : 0) + (hasLiveOption ? 1 : 0);

  useEffect(() => {
    setIframeKey(0);
    setSlideIndex(0);
    setSlideDir('next');
    setImgError(false);
    setFetchedHtmlDoc(null);
    if (!project) return;
    if (project.preview_type === 'image' && hasImageOption) {
      setActiveMode('image');
    } else if (hasHtmlOption) {
      setActiveMode('html');
    } else if (hasLiveOption) {
      setActiveMode('live');
    } else if (hasImageOption) {
      setActiveMode('image');
    }
  }, [project?.id, project?.preview_type, hasImageOption, hasHtmlOption, hasLiveOption]);

  useEffect(() => {
    if (!project) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [project, onClose]);

  const isUploadedHtml = Boolean(
    previewFileUrl &&
    (previewFileUrl.toLowerCase().includes('.html') || previewFileUrl.includes('/previews/'))
  );

  useEffect(() => {
    if (!project || activeMode !== 'html' || !isUploadedHtml) {
      setFetchedHtmlDoc(null);
      return;
    }
    let cancelled = false;
    fetch(previewFileUrl)
      .then((r) => (r.ok ? r.text() : null))
      .then((html) => {
        if (!cancelled && html) setFetchedHtmlDoc(html);
      })
      .catch(() => { });
    return () => {
      cancelled = true;
    };
  }, [project, activeMode, isUploadedHtml, previewFileUrl, iframeKey]);

  if (!project) return null;

  const title = formatCleanTitle(pick(project, 'title', lang));
  const desc = pick(project, 'description', lang);
  const isImageMode = activeMode === 'image' && hasImageOption;
  const previewSrc = activeMode === 'live' ? liveDemoUrl : previewFileUrl || liveDemoUrl;

  return (
    <div
      id="project-viewer-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="viewer-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-background/85 backdrop-blur-md p-gutter-md"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex h-[86vh] w-full max-w-5xl flex-col overflow-hidden rounded-lg border border-outline-variant bg-surface-container-low shadow-2xl">
        {/* Top Bar — Close (X) always pinned top-right */}
        <div className="flex items-start justify-between gap-3 border-b border-outline-variant bg-surface px-4 py-3">
          <div className="flex flex-1 min-w-0 flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <h3
                id="viewer-modal-title"
                className="font-headline text-headline-sm text-primary truncate"
              >
                {title}
              </h3>
              <p className="text-body-md text-on-surface-variant truncate">{desc}</p>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              {availableModesCount > 1 && (
                <div
                  role="tablist"
                  aria-label="Mode pratinjau"
                  className="inline-flex items-center gap-1 rounded-full border border-outline-variant bg-surface-container-low p-0.5"
                >
                  {hasImageOption && (
                    <button
                      type="button"
                      role="tab"
                      aria-selected={activeMode === 'image'}
                      onClick={() => setActiveMode('image')}
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-[11px] transition-colors ${activeMode === 'image'
                          ? 'bg-primary text-on-primary font-semibold'
                          : 'text-on-surface-variant hover:text-primary'
                        }`}
                    >
                      <span className="material-symbols-outlined text-sm" aria-hidden="true">
                        collections
                      </span>
                      <span>{lang === 'id' ? 'Gambar' : 'Images'}</span>
                    </button>
                  )}
                  {hasHtmlOption && (
                    <button
                      type="button"
                      role="tab"
                      aria-selected={activeMode === 'html'}
                      onClick={() => setActiveMode('html')}
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-[11px] transition-colors ${activeMode === 'html'
                          ? 'bg-primary text-on-primary font-semibold'
                          : 'text-on-surface-variant hover:text-primary'
                        }`}
                    >
                      <span className="material-symbols-outlined text-sm" aria-hidden="true">
                        html
                      </span>
                      <span>HTML</span>
                    </button>
                  )}
                  {hasLiveOption && (
                    <button
                      type="button"
                      role="tab"
                      aria-selected={activeMode === 'live'}
                      onClick={() => setActiveMode('live')}
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-[11px] transition-colors ${activeMode === 'live'
                          ? 'bg-primary text-on-primary font-semibold'
                          : 'text-on-surface-variant hover:text-primary'
                        }`}
                    >
                      <span className="material-symbols-outlined text-sm" aria-hidden="true">
                        language
                      </span>
                      <span>{lang === 'id' ? 'Preview Web' : 'Live Web'}</span>
                    </button>
                  )}
                </div>
              )}
              {project.code_url && (
                <a
                  href={project.code_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-outline-variant px-3 py-1 font-mono text-mono-sm text-primary hover:border-primary transition-colors"
                >
                  <span className="material-symbols-outlined text-sm" aria-hidden="true">
                    code
                  </span>
                  GitHub
                </a>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={labels.viewerClose}
            className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-outline-variant text-on-surface-variant hover:border-primary hover:text-primary transition-colors"
          >
            <span className="material-symbols-outlined text-sm" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        {/* Viewer Body */}
        {isImageMode ? (
          <div className="relative flex flex-1 min-h-0 flex-col bg-surface-container-lowest p-4 overflow-hidden">
            <div className="relative flex flex-1 min-h-0 w-full items-center justify-center overflow-hidden">
              {imgError || !images[slideIndex] ? (
                <div className="flex max-w-md flex-col items-center justify-center gap-3 rounded-xl border border-outline-variant bg-surface-container-low/80 px-6 py-8 text-center">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full border border-outline-variant bg-surface text-on-surface-variant">
                    <span className="material-symbols-outlined text-2xl" aria-hidden="true">
                      hide_image
                    </span>
                  </div>
                  <div className="space-y-1">
                    <p className="font-headline text-headline-sm text-primary">
                      {lang === 'id' ? 'Belum ada gambar pratinjau' : 'No preview images yet'}
                    </p>
                    <p className="text-body-md text-on-surface-variant">
                      {lang === 'id'
                        ? 'Gambar slide belum diunggah atau gagal dimuat untuk proyek ini.'
                        : 'Slide images have not been uploaded or failed to load for this project.'}
                    </p>
                  </div>
                  {(hasLiveOption || hasHtmlOption) && (
                    <button
                      type="button"
                      onClick={() => setActiveMode(hasHtmlOption ? 'html' : 'live')}
                      className="btn-metallic mt-1 inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 font-mono text-mono-sm"
                    >
                      <span className="material-symbols-outlined text-sm" aria-hidden="true">
                        language
                      </span>
                      <span>{lang === 'id' ? 'Buka Preview Web' : 'Open Web Preview'}</span>
                    </button>
                  )}
                </div>
              ) : (
                <img
                  key={`${slideIndex}-${images[slideIndex]}`}
                  src={images[slideIndex]}
                  alt={`${title} (${slideIndex + 1}/${images.length})`}
                  onError={() => setImgError(true)}
                  className={`max-h-full max-w-full rounded-md object-contain border border-outline-variant ${slideDir === 'next' ? 'slide-transition-next' : 'slide-transition-prev'
                    }`}
                />
              )}
            </div>
            {images.length > 1 && (
              <div className="shrink-0 pt-3 flex items-center justify-center gap-4">
                <button
                  type="button"
                  onClick={() => {
                    setImgError(false);
                    setSlideDir('prev');
                    setSlideIndex((i) => (i - 1 + images.length) % images.length);
                  }}
                  aria-label={labels.viewerPrev}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-outline-variant bg-surface text-primary hover:border-primary transition-colors active:scale-95"
                >
                  <span className="material-symbols-outlined text-base" aria-hidden="true">
                    chevron_left
                  </span>
                </button>
                <div className="flex items-center gap-1.5">
                  {images.map((_, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        setImgError(false);
                        setSlideDir(idx >= slideIndex ? 'next' : 'prev');
                        setSlideIndex(idx);
                      }}
                      aria-label={`Slide ${idx + 1}`}
                      className={`h-2 rounded-full transition-all duration-300 ${idx === slideIndex ? 'w-6 bg-primary' : 'w-2 bg-outline hover:bg-on-surface-variant'
                        }`}
                    />
                  ))}
                </div>
                <span className="font-mono text-mono-sm text-on-surface-variant">
                  {slideIndex + 1} / {images.length}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setImgError(false);
                    setSlideDir('next');
                    setSlideIndex((i) => (i + 1) % images.length);
                  }}
                  aria-label={labels.viewerNext}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-outline-variant bg-surface text-primary hover:border-primary transition-colors active:scale-95"
                >
                  <span className="material-symbols-outlined text-base" aria-hidden="true">
                    chevron_right
                  </span>
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="flex flex-1 flex-col overflow-hidden">
            {/* Mini Browser Address Bar */}
            <div className="flex items-center gap-2 border-b border-outline-variant bg-surface-container px-4 py-2">
              <div className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-outline/60" />
                <span className="h-2.5 w-2.5 rounded-full bg-outline/60" />
                <span className="h-2.5 w-2.5 rounded-full bg-outline/60" />
              </div>
              <div className="flex-1 truncate rounded-md border border-outline-variant bg-surface-container-lowest px-3 py-1 font-mono text-mono-sm text-on-surface-variant">
                {previewSrc || 'about:blank'}
              </div>
              {previewSrc && (
                <>
                  <button
                    type="button"
                    onClick={() => setIframeKey((k) => k + 1)}
                    aria-label={labels.viewerReload}
                    title={labels.viewerReload}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-outline-variant text-on-surface-variant hover:border-primary hover:text-primary"
                  >
                    <span className="material-symbols-outlined text-base" aria-hidden="true">
                      refresh
                    </span>
                  </button>
                  <a
                    href={previewSrc}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={labels.viewerOpenTab}
                    title={labels.viewerOpenTab}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-outline-variant text-on-surface-variant hover:border-primary hover:text-primary"
                  >
                    <span className="material-symbols-outlined text-base" aria-hidden="true">
                      open_in_new
                    </span>
                  </a>
                </>
              )}
            </div>

            {previewSrc ? (
              <div className="relative flex-1 overflow-hidden bg-surface-container-lowest">
                {activeMode === 'html' && isUploadedHtml && fetchedHtmlDoc ? (
                  <iframe
                    key={iframeKey}
                    srcDoc={`<style>*{scrollbar-width:thin !important;scrollbar-color:rgba(255,255,255,0.14) transparent !important}*::-webkit-scrollbar{width:3px !important;height:3px !important}*::-webkit-scrollbar-track{background:transparent !important}*::-webkit-scrollbar-thumb{background:rgba(255,255,255,0.14) !important;border-radius:9999px !important}*::-webkit-scrollbar-thumb:hover{background:rgba(255,255,255,0.28) !important}*::-webkit-scrollbar-button{display:none !important;width:0 !important;height:0 !important}</style>${fetchedHtmlDoc}`}
                    title={title}
                    sandbox="allow-scripts allow-same-origin allow-forms"
                    style={{
                      colorScheme: 'dark',
                      scrollbarWidth: 'thin',
                      scrollbarColor: 'rgba(255,255,255,0.14) transparent',
                    }}
                    className="h-full w-full border-0 bg-surface-container-lowest"
                  />
                ) : (
                  <iframe
                    key={iframeKey}
                    src={previewSrc}
                    title={title}
                    sandbox="allow-scripts allow-same-origin allow-forms"
                    style={{
                      colorScheme: 'dark',
                      scrollbarWidth: 'thin',
                      scrollbarColor: 'rgba(255,255,255,0.14) transparent',
                    }}
                    className="h-full w-[calc(100%+17px)] border-0 bg-surface-container-lowest"
                  />
                )}
              </div>
            ) : (
              <div className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
                <span className="material-symbols-outlined text-4xl text-on-surface-variant" aria-hidden="true">
                  web_asset_off
                </span>
                <p className="max-w-md text-body-md text-on-surface-variant">
                  {labels.viewerNoPreview}
                </p>
                {project.code_url && (
                  <a
                    href={project.code_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-metallic inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-label-lg"
                  >
                    GitHub
                    <span className="material-symbols-outlined text-base" aria-hidden="true">
                      open_in_new
                    </span>
                  </a>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

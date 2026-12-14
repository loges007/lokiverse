import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, X } from 'lucide-react';
import { CASE_STUDIES, type CaseStudy } from '../data/portfolio';

interface CaseStudyModalProps {
  study: CaseStudy | null;
  onClose: () => void;
  onSelectSibling: (direction: 'prev' | 'next') => void;
}

export function CaseStudyModal({ study, onClose, onSelectSibling }: CaseStudyModalProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [lensIndex, setLensIndex] = useState<0 | 1>(0);
  const [readProgress, setReadProgress] = useState(0);
  const [imgLoaded, setImgLoaded] = useState(false);

  useEffect(() => {
    setLensIndex(0);
    setReadProgress(0);
    setImgLoaded(Boolean(imgRef.current?.complete && imgRef.current.naturalWidth > 0));
  }, [study?.id]);

  // Preload adjacent sibling mockups while reading the current case study
  useEffect(() => {
    if (!study) return;
    const idx = CASE_STUDIES.findIndex((c) => c.id === study.id);
    if (idx === -1) return;
    [
      CASE_STUDIES[(idx + 1) % CASE_STUDIES.length],
      CASE_STUDIES[(idx - 1 + CASE_STUDIES.length) % CASE_STUDIES.length],
    ].forEach((neighbor) => {
      const img = new Image();
      img.decoding = 'async';
      img.src = neighbor.image;
    });
  }, [study]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (study) {
      if (!dialog.open) {
        dialog.showModal();
      }
      scrollContainerRef.current?.scrollTo({ top: 0 });
    } else if (dialog.open) {
      dialog.close();
    }
  }, [study]);

  // Fallback light-dismiss for browsers without native <dialog closedby="any">
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || 'closedBy' in HTMLDialogElement.prototype) return;

    const handleBackdropClick = (event: MouseEvent) => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      const inside =
        rect.top <= event.clientY &&
        event.clientY <= rect.top + rect.height &&
        rect.left <= event.clientX &&
        event.clientX <= rect.left + rect.width;
      if (!inside) dialog.close();
    };
    dialog.addEventListener('click', handleBackdropClick);
    return () => dialog.removeEventListener('click', handleBackdropClick);
  }, []);

  // Keyboard sibling switching inside open Case Study modal
  useEffect(() => {
    if (!study) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        onSelectSibling('prev');
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        onSelectSibling('next');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [study, onSelectSibling]);

  const activeLens = study?.uxStates[lensIndex];

  return (
    <dialog
      ref={dialogRef}
      {...({ closedby: 'any' } as Record<string, string>)}
      onClose={onClose}
      aria-labelledby="monograph-title"
      className="solstice-dialog max-h-[92dvh] w-[min(96vw,58rem)] overflow-hidden sm:max-h-[90svh] sm:w-[min(92vw,58rem)]"
    >
      {study && (
        <div
          ref={scrollContainerRef}
          onScroll={(e) => {
            const el = e.currentTarget;
            const max = Math.max(1, el.scrollHeight - el.clientHeight);
            setReadProgress(Math.round((el.scrollTop / max) * 100));
          }}
          className="max-h-[92dvh] overflow-y-auto sm:max-h-[90svh]"
        >
          <div className="sticky top-0 z-20 border-b border-[#111215]/14 bg-[#f1ece2]/95 backdrop-blur-md">
            <div className="flex items-center justify-between gap-2.5 px-4 py-3 sm:gap-3 sm:px-8 sm:py-4">
              <span className="tabular-figs min-w-0 truncate text-[0.6875rem] font-semibold uppercase tracking-[0.1em] text-[#494c53] sm:tracking-[0.14em]">
                {study.index} / {String(CASE_STUDIES.length).padStart(2, '0')} — {study.category}
              </span>

              <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
                <button
                  type="button"
                  title="Previous case study (←)"
                  onClick={() => onSelectSibling('prev')}
                  aria-label="Previous case study"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#111215]/22 text-[#111215] transition-colors hover:border-[#9a3214] hover:text-[#9a3214]"
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  title="Next case study (→)"
                  onClick={() => onSelectSibling('next')}
                  aria-label="Next case study"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#111215]/22 text-[#111215] transition-colors hover:border-[#9a3214] hover:text-[#9a3214]"
                >
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  title="Close (Esc)"
                  onClick={onClose}
                  aria-label="Close case study"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#111215]/22 text-[#111215] transition-colors hover:border-[#9a3214] hover:text-[#9a3214]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
            <div aria-hidden="true" className="h-[2px] w-full bg-[#111215]/10">
              <div
                className="h-full bg-[#9a3214] transition-[width] duration-150 ease-out"
                style={{ width: `${readProgress}%` }}
              />
            </div>
          </div>

          <div key={study.id} className="hud-stage-enter px-5 py-6 sm:p-8 lg:p-10">
            <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end sm:gap-5">
              <div>
                <h2
                  id="monograph-title"
                  className="font-display text-[1.9375rem] leading-[1.1] font-bold tracking-[-0.015em] text-[#0e0f12] sm:text-[2.75rem] sm:leading-[1.06] sm:tracking-[-0.02em]"
                >
                  {study.title}
                </h2>
                <p className="mt-2 text-[0.9375rem] font-normal leading-[1.52] tracking-normal text-[#494c53] sm:text-[1.0625rem]">
                  {study.subtitle}
                </p>
              </div>

              {study.liveUrl ? (
                <a
                  href={study.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full bg-[#111215] px-5 py-2.5 text-[0.8125rem] font-semibold tracking-normal text-[#f4f1ea] transition-colors hover:bg-[#9a3214] sm:min-h-10 sm:py-2 sm:text-xs sm:tracking-[-0.005em]"
                >
                  <span>{study.liveLabel ?? 'Visit'}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              ) : study.caseStudyUrl ? (
                <a
                  href={study.caseStudyUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full bg-[#111215] px-5 py-2.5 text-[0.8125rem] font-semibold tracking-normal text-[#f4f1ea] transition-colors hover:bg-[#9a3214] sm:min-h-10 sm:py-2 sm:text-xs sm:tracking-[-0.005em]"
                >
                  <span>{study.caseStudyLabel ?? 'View Case Study'}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              ) : null}
            </div>

            <dl className="mt-6 grid grid-cols-2 gap-4 rounded-xl border border-[#111215]/12 bg-[#eae4d8] p-4 sm:mt-8 sm:grid-cols-4 sm:gap-5 sm:p-5">
              <div>
                <dt className="text-[0.6875rem] font-semibold uppercase tracking-[0.09em] text-[#565961]">Role</dt>
                <dd className="mt-1 text-[0.875rem] leading-snug font-medium text-[#111215]">{study.role}</dd>
              </div>
              <div>
                <dt className="text-[0.6875rem] font-semibold uppercase tracking-[0.09em] text-[#565961]">Context</dt>
                <dd className="mt-1 text-[0.875rem] leading-snug font-medium text-[#111215]">{study.affiliation}</dd>
              </div>
              <div>
                <dt className="text-[0.6875rem] font-semibold uppercase tracking-[0.09em] text-[#565961]">Timeline</dt>
                <dd className="tabular-figs mt-1 text-[0.875rem] leading-snug font-medium text-[#111215]">{study.year}</dd>
              </div>
              <div>
                <dt className="text-[0.6875rem] font-semibold uppercase tracking-[0.09em] text-[#565961]">Highlight</dt>
                <dd className="mt-1 text-[0.875rem] leading-snug font-semibold text-[#9a3214]">{study.impact}</dd>
              </div>
            </dl>

            {/* Uncropped full-mockup display with graceful loading shimmer */}
            <div className="relative mt-7 flex min-h-[220px] items-center justify-center overflow-hidden rounded-xl border border-[#111215]/12 bg-[#0b0c0f] p-2 sm:min-h-[340px] sm:p-4">
              {!imgLoaded && (
                <div
                  aria-hidden="true"
                  className="absolute inset-0 flex flex-col items-center justify-center gap-2.5 bg-[#12141a]"
                >
                  <div className="h-6 w-6 animate-spin rounded-full border-2 border-[#f4f1ea]/20 border-t-[#e09b52]" />
                  <span className="text-xs font-medium text-[#b8bfcc]">
                    Loading preview…
                  </span>
                </div>
              )}
              <img
                ref={imgRef}
                key={study.image}
                src={study.image}
                alt={study.imageAlt}
                width={1600}
                height={1200}
                loading="eager"
                decoding="async"
                fetchPriority="high"
                onLoad={() => setImgLoaded(true)}
                onError={() => setImgLoaded(true)}
                className={`max-h-[58svh] w-auto max-w-full rounded-lg object-contain transition-opacity duration-300 ${
                  imgLoaded ? 'opacity-100' : 'opacity-0'
                }`}
              />
            </div>

            {/* Interactive UX State / Tradeoff Lens Switcher */}
            {activeLens && (
              <div className="mt-6 rounded-xl border border-[#111215]/12 bg-[#eae4d8] p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="text-[0.6875rem] font-semibold uppercase tracking-[0.09em] text-[#565961]">
                    Key UX Tradeoff
                  </span>
                  <div
                    role="tablist"
                    aria-label="UX lens comparison"
                    onKeyDown={(e) => {
                      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
                        e.stopPropagation();
                        setLensIndex((prev) => (prev === 0 ? 1 : 0));
                      }
                    }}
                    className="inline-flex rounded-full border border-[#111215]/14 bg-[#f1ece2] p-0.5"
                  >
                    {study.uxStates.map((ux, idx) => {
                      const selected = lensIndex === idx;
                      return (
                        <button
                          key={ux.label}
                          id={`ux-tab-${idx}`}
                          type="button"
                          role="tab"
                          aria-selected={selected}
                          aria-controls="ux-tabpanel"
                          onClick={() => setLensIndex(idx as 0 | 1)}
                          className={`min-h-9 rounded-full px-3.5 py-1 text-xs font-semibold transition-colors ${
                            selected
                              ? 'bg-[#111215] text-[#f4f1ea]'
                              : 'text-[#494c53] hover:text-[#111215]'
                          }`}
                        >
                          {ux.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
                <div
                  key={`${study.id}-${lensIndex}`}
                  id="ux-tabpanel"
                  role="tabpanel"
                  aria-labelledby={`ux-tab-${lensIndex}`}
                  className="hud-stage-enter"
                >
                  <p className="font-display mt-3 text-[1.0625rem] leading-[1.3] font-semibold text-[#111215] sm:text-lg">
                    {activeLens.headline}
                  </p>
                  <p className="mt-1.5 text-[0.9375rem] leading-[1.6] text-[#2b2d33] sm:text-sm sm:leading-relaxed">{activeLens.note}</p>
                </div>
              </div>
            )}

            <div className="mt-7 space-y-6 border-b border-[#111215]/14 pb-7 sm:mt-10 sm:space-y-7 sm:pb-10">
              <div className="grid gap-1.5 sm:grid-cols-12 sm:items-baseline sm:gap-8">
                <h3 className="text-[0.6875rem] font-bold uppercase tracking-[0.11em] text-[#0e0f12] sm:col-span-3 sm:tracking-[0.12em]">
                  Background
                </h3>
                <p className="text-[0.9375rem] leading-[1.68] font-normal tracking-normal text-[#2e3138] sm:col-span-9 sm:tracking-[-0.003em]">
                  {study.context}
                </p>
              </div>

              <div className="grid gap-1.5 sm:grid-cols-12 sm:items-baseline sm:gap-8">
                <h3 className="text-[0.6875rem] font-bold uppercase tracking-[0.11em] text-[#0e0f12] sm:col-span-3 sm:tracking-[0.12em]">
                  Problem
                </h3>
                <p className="text-[0.9375rem] leading-[1.68] font-normal tracking-normal text-[#2e3138] sm:col-span-9 sm:tracking-[-0.003em]">
                  {study.problem}
                </p>
              </div>

              <div className="grid gap-1.5 sm:grid-cols-12 sm:items-baseline sm:gap-8">
                <h3 className="text-[0.6875rem] font-bold uppercase tracking-[0.11em] text-[#0e0f12] sm:col-span-3 sm:tracking-[0.12em]">
                  Approach
                </h3>
                <p className="text-[0.9375rem] leading-[1.68] font-normal tracking-normal text-[#2e3138] sm:col-span-9 sm:tracking-[-0.003em]">
                  {study.approach}
                </p>
              </div>

              <div className="grid gap-1.5 sm:grid-cols-12 sm:items-center sm:gap-8">
                <span className="text-[0.6875rem] font-bold uppercase tracking-[0.11em] text-[#9a3214] sm:col-span-3 sm:tracking-[0.12em]">
                  Key Highlight
                </span>
                <p className="font-display border-l-2 border-[#9a3214] bg-[#eae4d8]/65 px-4 py-2.5 text-[1rem] leading-[1.48] font-semibold text-[#111215] sm:col-span-9 sm:text-[1.0625rem]">
                  {study.tradeoffShort}
                </p>
              </div>

              <div className="grid gap-1.5 sm:grid-cols-12 sm:items-baseline sm:gap-8">
                <h3 className="text-[0.6875rem] font-bold uppercase tracking-[0.11em] text-[#0e0f12] sm:col-span-3 sm:tracking-[0.12em]">
                  Decisions
                </h3>
                <ul className="list-disc space-y-2.5 pl-5 marker:text-[#9a3214] sm:col-span-9 sm:space-y-2">
                  {study.decisions.map((d) => (
                    <li key={d} className="text-[0.9375rem] leading-[1.68] font-normal tracking-normal text-[#2e3138] sm:tracking-[-0.003em]">
                      {d}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="grid gap-1.5 sm:grid-cols-12 sm:items-baseline sm:gap-8">
                <h3 className="text-[0.6875rem] font-bold uppercase tracking-[0.11em] text-[#0e0f12] sm:col-span-3 sm:tracking-[0.12em]">
                  Outcomes
                </h3>
                <ul className="list-disc space-y-2.5 pl-5 marker:text-[#9a3214] sm:col-span-9 sm:space-y-2">
                  {study.outcomes.map((o) => (
                    <li key={o} className="text-[0.9375rem] font-medium leading-[1.68] tracking-normal text-[#111215] sm:tracking-[-0.003em]">
                      {o}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-between gap-4">
              <button
                type="button"
                onClick={() => onSelectSibling('prev')}
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[#111215]/22 px-4 py-1.5 text-xs font-medium text-[#111215] transition-colors hover:border-[#9a3214] hover:text-[#9a3214]"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Previous</span>
              </button>

              <div className="hidden flex-wrap items-center justify-center gap-1.5 sm:flex">
                {study.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-[#111215]/12 bg-[#eae4d8]/80 px-2.5 py-0.5 text-[0.6875rem] font-medium text-[#494c53]"
                  >
                    {tag}
                  </span>
                ))}
              </div>

              <button
                type="button"
                onClick={() => onSelectSibling('next')}
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[#111215]/22 px-4 py-1.5 text-xs font-medium text-[#111215] transition-colors hover:border-[#9a3214] hover:text-[#9a3214]"
              >
                <span>Next</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      )}
    </dialog>
  );
}

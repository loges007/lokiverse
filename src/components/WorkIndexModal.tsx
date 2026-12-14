import { useEffect, useRef } from 'react';
import { ArrowUpRight, Compass, FileText, X } from 'lucide-react';
import { CASE_STUDIES, PROFILE, type CaseStudy } from '../data/portfolio';
import { SANCTUARY_STOPS } from './SolsticeWorld3D';

interface WorkIndexModalProps {
  open: boolean;
  onClose: () => void;
  onSelectStudy: (study: CaseStudy) => void;
  onJumpToStop: (stopIndex: number) => void;
  onOpenExperience: () => void;
}

export function WorkIndexModal({
  open,
  onClose,
  onSelectStudy,
  onJumpToStop,
  onOpenExperience,
}: WorkIndexModalProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open) {
      if (!dialog.open) dialog.showModal();
      scrollRef.current?.scrollTo({ top: 0 });
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open]);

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

  return (
    <dialog
      ref={dialogRef}
      {...({ closedby: 'any' } as Record<string, string>)}
      onClose={onClose}
      aria-labelledby="work-index-title"
      className="solstice-dialog max-h-[92dvh] w-[min(96vw,66rem)] overflow-hidden sm:max-h-[90svh] sm:w-[min(93vw,66rem)]"
    >
      {open && (
        <div ref={scrollRef} className="max-h-[92dvh] overflow-y-auto sm:max-h-[90svh]">
          {/* Sticky Top Bar */}
          <div className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-3 border-b border-[#111215]/12 bg-[#f1ece2]/95 px-5 py-3.5 backdrop-blur-md sm:px-8 sm:py-4">
            <span className="tabular-figs text-[0.6875rem] font-semibold uppercase tracking-[0.14em] text-[#494c53]">
              01 — {String(CASE_STUDIES.length).padStart(2, '0')} · Selected Works
            </span>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenExperience();
                }}
                className="inline-flex min-h-9 items-center rounded-[6px] border border-[#111215]/16 px-3.5 py-1 text-xs font-semibold text-[#111215] transition-colors hover:border-[#9a3214] hover:text-[#9a3214]"
              >
                Experience
              </button>
              <a
                href={PROFILE.resumeLocal}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-9 items-center gap-1.5 rounded-[6px] bg-[#111215] px-3.5 py-1 text-xs font-semibold text-[#f4f1ea] transition-colors hover:bg-[#9a3214]"
              >
                <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Resume</span>
                <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
              </a>
              <button
                type="button"
                title="Close (Esc)"
                onClick={onClose}
                aria-label="Close work index"
                className="inline-flex h-9 w-9 items-center justify-center rounded-[6px] border border-[#111215]/20 text-[#111215] transition-colors hover:border-[#9a3214] hover:text-[#9a3214]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="hud-stage-enter px-5 py-6 sm:p-8 lg:p-10">
            {/* Minimal Editorial Title */}
            <div className="pb-6">
              <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.14em] text-[#9a3214]">
                {PROFILE.brand} · {PROFILE.role}
              </p>
              <h2
                id="work-index-title"
                className="font-display mt-1.5 text-[1.85rem] leading-[1.08] font-bold tracking-[-0.02em] text-[#0e0f12] sm:text-[2.45rem]"
              >
                Selected Product Case Studies
              </h2>
            </div>

            {/* Clean Uncropped Gallery Grid */}
            <div className="grid gap-5 sm:grid-cols-2 lg:gap-6">
              {CASE_STUDIES.map((study, idx) => {
                const stopIndex = SANCTUARY_STOPS.findIndex((s) => s.studyIndex === idx);
                const isLead = idx === 0;

                return (
                  <article
                    key={study.id}
                    className={`group flex flex-col overflow-hidden rounded-2xl border border-[#111215]/12 bg-[#eae4d8]/65 transition-all duration-300 hover:border-[#111215]/28 hover:bg-[#eae4d8] ${
                      isLead ? 'sm:col-span-2 sm:grid sm:grid-cols-12' : ''
                    }`}
                  >
                    {/* Uncropped Gallery Frame */}
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onSelectStudy(study);
                      }}
                      aria-label={`Open ${study.title} case study`}
                      className={`relative flex items-center justify-center overflow-hidden bg-[#0b0c0f] p-3 focus-visible:outline-none sm:p-4 ${
                        isLead
                          ? 'h-56 sm:col-span-7 sm:h-72 lg:h-80'
                          : 'h-52 w-full sm:h-60'
                      }`}
                    >
                      <img
                        src={study.image}
                        alt={study.imageAlt}
                        loading="eager"
                        decoding="async"
                        className="h-full w-full rounded-md object-contain transition-transform duration-500 ease-out group-hover:scale-[1.02]"
                      />
                    </button>

                    {/* Minimal Editorial Card Body */}
                    <div
                      className={`flex flex-1 flex-col justify-between p-5 sm:p-6 ${
                        isLead ? 'sm:col-span-5 sm:p-7' : ''
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 text-[0.6875rem] font-semibold uppercase tracking-[0.11em] text-[#565961]">
                          <span className="tabular-figs">
                            <span className="text-[#9a3214]">{study.index}</span> · {study.category}
                          </span>
                          <span className="tabular-figs">{study.year}</span>
                        </div>

                        <h3 className="font-display mt-2 text-[1.35rem] leading-[1.15] font-bold tracking-[-0.015em] text-[#0e0f12] sm:text-[1.5rem]">
                          {study.title}
                        </h3>

                        <p className="mt-2 text-[0.875rem] leading-[1.58] text-[#2e3138]">
                          {study.shortLine}
                        </p>
                      </div>

                      <div className="mt-5 flex items-center justify-between gap-3 border-t border-[#111215]/10 pt-4">
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            onSelectStudy(study);
                          }}
                          className="inline-flex min-h-9 items-center gap-1.5 rounded-[6px] bg-[#111215] px-4 py-1.5 text-xs font-semibold text-[#f4f1ea] transition-colors hover:bg-[#9a3214]"
                        >
                          <span>View Case Study</span>
                          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>

                        {stopIndex !== -1 && (
                          <button
                            type="button"
                            onClick={() => {
                              onClose();
                              onJumpToStop(stopIndex);
                            }}
                            className="inline-flex min-h-9 items-center gap-1.5 text-xs font-semibold text-[#494c53] transition-colors hover:text-[#9a3214]"
                          >
                            <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>3D Stage</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </dialog>
  );
}

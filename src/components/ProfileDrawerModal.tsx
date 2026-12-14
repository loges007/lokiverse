import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Check, Copy, X } from 'lucide-react';
import { CAPABILITIES, EDUCATION, EXPERIENCE, PROFILE, TOOL_STACK, WORKFLOW_TOOLS } from '../data/portfolio';

export type ProfileModalTab = 'experience' | 'contact';

interface ProfileDrawerModalProps {
  open: boolean;
  initialTab: ProfileModalTab;
  onClose: () => void;
}

export function ProfileDrawerModal({
  open,
  initialTab,
  onClose,
}: ProfileDrawerModalProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const [tab, setTab] = useState<ProfileModalTab>(initialTab);
  const [prevSync, setPrevSync] = useState({ open, initialTab });
  const [copied, setCopied] = useState(false);

  // Sync requested tab synchronously during render when opening so the dialog never
  // paints the wrong tab height for a frame before switching (prevents layout jump).
  if (open !== prevSync.open || (open && initialTab !== prevSync.initialTab)) {
    setPrevSync({ open, initialTab });
    if (open) {
      setTab(initialTab);
      setCopied(false);
    }
  }

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open) {
      if (!dialog.open) dialog.showModal();
      scrollContainerRef.current?.scrollTo({ top: 0 });
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open]);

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

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      window.location.href = `mailto:${PROFILE.email}`;
    }
  };

  return (
    <dialog
      ref={dialogRef}
      {...({ closedby: 'any' } as Record<string, string>)}
      onClose={onClose}
      aria-label="Experience, craft, and contact"
      className="solstice-dialog max-h-[92dvh] w-[min(96vw,66rem)] overflow-hidden sm:max-h-[90svh] sm:w-[min(93vw,66rem)]"
    >
      {open && (
        <div ref={scrollContainerRef} className="max-h-[92dvh] overflow-y-auto sm:max-h-[90svh]">
          <span role="status" aria-live="polite" className="sr-only">
            {copied ? 'Email address copied to clipboard' : ''}
          </span>
          <div className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-2 border-b border-[#111215]/14 bg-[#f1ece2]/95 px-4 py-3 backdrop-blur-md sm:px-8 sm:py-4">
            <div
              className="flex flex-wrap items-center gap-2"
              role="tablist"
              aria-label="Profile sections"
              onKeyDown={(e) => {
                if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
                  e.preventDefault();
                  setTab((prev) => (prev === 'experience' ? 'contact' : 'experience'));
                }
              }}
            >
              {(
                [
                  { id: 'experience', label: 'Experience & Craft' },
                  { id: 'contact', label: 'Contact & Links' },
                ] as const
              ).map((t) => {
                const active = tab === t.id;
                return (
                  <button
                    key={t.id}
                    id={`profile-tab-${t.id}`}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    aria-controls={`profile-panel-${t.id}`}
                    onClick={() => setTab(t.id)}
                    className={`min-h-10 rounded-full px-3.5 py-1.5 text-[0.75rem] font-semibold tracking-[0.015em] transition-colors sm:px-4 sm:tracking-[0.025em] ${
                      active
                        ? 'bg-[#111215] text-[#f4f1ea]'
                        : 'text-[#494c53] hover:bg-[#111215]/8 hover:text-[#111215]'
                    }`}
                  >
                    {t.label}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              title="Close (Esc)"
              onClick={onClose}
              aria-label="Close panel"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#111215]/22 text-[#111215] transition-colors hover:border-[#9a3214] hover:text-[#9a3214]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="px-5 py-6 sm:p-8 lg:p-10">
            {tab === 'experience' && (
              <div
                id="profile-panel-experience"
                role="tabpanel"
                aria-labelledby="profile-tab-experience"
                className="grid gap-8 sm:gap-10 lg:grid-cols-12"
              >
                <div className="lg:col-span-4">
                  <div className="w-24 overflow-hidden rounded-2xl border border-[#111215]/14 bg-[#e4ded2] sm:w-32">
                    <img
                      src={PROFILE.portrait}
                      alt="Logeswar S"
                      width={455}
                      height={455}
                      className="aspect-square w-full object-cover object-top"
                    />
                  </div>
                  <h2 className="font-display mt-4 text-[1.625rem] leading-[1.15] font-bold text-[#0e0f12] sm:text-2xl">
                    {PROFILE.brand}
                  </h2>
                  <p className="mt-1.5 text-[0.6875rem] font-semibold uppercase tracking-[0.1em] text-[#9a3214] sm:tracking-[0.11em]">
                    {PROFILE.role} · {PROFILE.experience} · {PROFILE.location}
                  </p>
                  <p className="mt-3 text-[0.9375rem] leading-[1.65] font-normal tracking-normal text-[#2e3138] sm:text-[0.875rem] sm:leading-[1.64] sm:tracking-[-0.003em]">{PROFILE.about}</p>

                  <div className="mt-6 space-y-3 border-t border-[#111215]/14 pt-5">
                    <p className="text-[0.6875rem] font-bold uppercase tracking-[0.11em] text-[#0e0f12]">Capabilities</p>
                    {CAPABILITIES.map((c) => (
                      <div key={c.title}>
                        <p className="text-[0.8125rem] font-semibold text-[#111215] sm:text-xs">{c.title}</p>
                        <p className="mt-0.5 text-[0.8125rem] leading-relaxed text-[#494c53] sm:text-xs">{c.detail}</p>
                      </div>
                    ))}
                  </div>

                  <div className="mt-6 space-y-3 border-t border-[#111215]/14 pt-5">
                    <p className="text-[0.6875rem] font-bold uppercase tracking-[0.11em] text-[#0e0f12]">
                      AI Workflow &amp; Shipping
                    </p>
                    {WORKFLOW_TOOLS.map((item) => (
                      <div key={item.title}>
                        <p className="text-[0.8125rem] font-semibold text-[#111215] sm:text-xs">{item.title}</p>
                        <p className="mt-0.5 text-[0.8125rem] leading-relaxed text-[#494c53] sm:text-xs">{item.detail}</p>
                      </div>
                    ))}
                    <div className="flex flex-wrap gap-1.5 pt-2">
                      {TOOL_STACK.map((tool) => (
                        <span
                          key={tool}
                          className="rounded-full border border-[#111215]/14 bg-[#eae4d8] px-2.5 py-1 text-[0.6875rem] font-medium text-[#2e3138]"
                        >
                          {tool}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-8">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#111215]/14 pb-3">
                    <h3 className="text-[0.6875rem] font-bold uppercase tracking-[0.11em] text-[#494c53]">Experience Timeline</h3>
                    <a
                      href={PROFILE.resumeLocal}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex min-h-10 items-center gap-1 rounded-full bg-[#111215] px-4 py-1 text-xs font-semibold text-[#f4f1ea] transition-colors hover:bg-[#9a3214]"
                    >
                      <span>Resume PDF</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  </div>

                  <div className="divide-y divide-[#111215]/14">
                    {EXPERIENCE.map((exp) => (
                      <article key={`${exp.company}-${exp.period}`} className="py-5">
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <div>
                            <h4 className="font-display text-[1.1875rem] leading-[1.2] font-semibold text-[#111215] sm:text-xl">
                              {exp.role}
                            </h4>
                            <p className="mt-1 text-[0.8125rem] font-medium text-[#494c53] sm:mt-0.5 sm:text-xs">
                              {exp.company} — <span className="font-semibold text-[#9a3214]">{exp.note}</span>
                            </p>
                          </div>
                          <span className="tabular-figs text-xs text-[#494c53]">
                            {exp.period}
                          </span>
                        </div>
                        <ul className="mt-3 list-disc space-y-2 pl-5 marker:text-[#9a3214] sm:space-y-1.5">
                          {exp.highlights.map((h) => (
                            <li key={h} className="text-[0.9375rem] leading-[1.65] tracking-normal text-[#2b2d33] sm:text-[0.9rem] sm:tracking-[-0.003em]">
                              {h}
                            </li>
                          ))}
                        </ul>
                      </article>
                    ))}
                  </div>

                  <h3 className="mt-8 border-b border-[#111215]/14 pb-3 text-[0.6875rem] font-bold uppercase tracking-[0.11em] text-[#494c53]">
                    Education
                  </h3>
                  <div className="mt-4 grid gap-3.5 md:grid-cols-2">
                    {EDUCATION.map((ed) => (
                      <div
                        key={ed.program}
                        className="rounded-xl border border-[#111215]/12 bg-[#eae4d8] p-4 sm:px-4.5 sm:py-4"
                      >
                        <p className="font-display text-[1.0625rem] leading-snug font-semibold text-[#111215] sm:text-[1.125rem]">
                          {ed.program}
                        </p>
                        <p className="mt-1.5 text-[0.8125rem] leading-snug text-[#494c53] sm:text-xs">
                          {ed.school}
                        </p>
                        <p className="tabular-figs mt-2 text-xs text-[#494c53]">{ed.period}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {tab === 'contact' && (
              <div
                id="profile-panel-contact"
                role="tabpanel"
                aria-labelledby="profile-tab-contact"
                className="grid gap-8 lg:grid-cols-12 lg:items-start lg:gap-12"
              >
                <div className="lg:col-span-7">
                  <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.11em] text-[#9a3214]">{PROFILE.availability}</p>
                  <h2 className="font-display mt-2 text-[1.9375rem] leading-[1.1] font-bold tracking-[-0.015em] text-[#0e0f12] sm:text-[2.75rem] sm:leading-[1.06] sm:tracking-[-0.02em]">
                    Let&apos;s build something people remember.
                  </h2>
                  <p className="mt-4 max-w-[44ch] text-[0.9375rem] leading-[1.65] font-normal tracking-normal text-[#2e3138] sm:tracking-[-0.003em]">
                    Designing web, mobile, and AI-assisted products in Chennai — let&apos;s talk about what comes next.
                  </p>

                  <div className="mt-8 flex flex-wrap items-center gap-3">
                    <a
                      href={`mailto:${PROFILE.email}`}
                      className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#111215] px-6 py-2.5 text-sm font-semibold text-[#f4f1ea] transition-colors hover:bg-[#9a3214]"
                    >
                      <span>{PROFILE.email}</span>
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </a>

                    <button
                      type="button"
                      onClick={handleCopy}
                      className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[#111215]/18 bg-[#eae4d8] px-5 py-2.5 text-sm font-semibold text-[#111215] transition-colors hover:border-[#9a3214]"
                    >
                      {copied ? (
                        <>
                          <Check className="h-4 w-4 text-[#111215]" aria-hidden="true" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-4 w-4" aria-hidden="true" />
                          <span>Copy Email</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                <div className="space-y-4 lg:col-span-5">
                  <div className="rounded-2xl border border-[#111215]/12 bg-[#eae4d8] p-6">
                    <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#494c53]">Location &amp; Direct</p>
                    <p className="mt-2 text-sm font-semibold text-[#111215]">{PROFILE.location}</p>
                    <a
                      href={`tel:${PROFILE.phone.replace(/\s+/g, '')}`}
                      className="mt-1 inline-flex min-h-9 items-center text-sm text-[#2e3138] underline decoration-[#111215]/25 underline-offset-4 transition-colors hover:text-[#9a3214] hover:decoration-[#9a3214]"
                    >
                      {PROFILE.phone}
                    </a>
                  </div>

                  <div className="divide-y divide-[#111215]/12 rounded-2xl border border-[#111215]/12 bg-[#f5f1e8] px-6">
                    {PROFILE.socials.map((s) => (
                      <a
                        key={s.label}
                        href={s.href}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center justify-between py-4 text-sm font-semibold text-[#111215] transition-colors hover:text-[#9a3214]"
                      >
                        <span>{s.label}</span>
                        <ArrowUpRight className="h-4 w-4 text-[#494c53]" aria-hidden="true" />
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </dialog>
  );
}

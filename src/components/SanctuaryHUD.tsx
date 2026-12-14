import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowDown,
  ArrowUpRight,
  Check,
  Copy,
  Menu,
  Moon,
  Sun,
  X,
} from 'lucide-react';
import { CASE_STUDIES, PROFILE, type CaseStudy } from '../data/portfolio';
import { getIndianTimelineState } from '../three/worldShaders';
import { SANCTUARY_STOPS, type SanctuaryStop } from './SolsticeWorld3D';

interface SanctuaryHUDProps {
  activeStop: SanctuaryStop;
  activeIndex: number;
  hoveredStop: SanctuaryStop | null;
  onGoToStop: (idx: number) => void;
  onOpenStudy: (study: CaseStudy) => void;
  onOpenProfileModal: (tab: 'experience' | 'contact') => void;
}

export function SanctuaryHUD({
  activeStop,
  activeIndex,
  hoveredStop,
  onGoToStop,
  onOpenStudy,
  onOpenProfileModal,
}: SanctuaryHUDProps) {
  const [copied, setCopied] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [skyState, setSkyState] = useState(() => getIndianTimelineState(new Date()));

  useEffect(() => {
    setSkyState(getIndianTimelineState(new Date()));
    const id = window.setInterval(() => {
      setSkyState(getIndianTimelineState(new Date()));
    }, 15000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mobileMenuOpen]);

  const activeStudy =
    activeStop.type === 'project' && activeStop.studyIndex !== undefined
      ? CASE_STUDIES[activeStop.studyIndex]
      : null;

  const totalStops = SANCTUARY_STOPS.length;
  const ascentPercent = Math.round((activeIndex / Math.max(1, totalStops - 1)) * 100);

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
    <>
      {/* Delicate Top Ascent Progress Hairline */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed top-0 right-0 left-0 z-40 h-[2px] bg-[#f7f4ec]/15"
      >
        <div
          className="h-full bg-[#ffd28a] transition-[width] duration-500 ease-out"
          style={{ width: `${ascentPercent}%` }}
        />
      </div>

      {/* Screen-reader stop & clipboard announcements */}
      <span className="sr-only" aria-live="polite">
        {`Stop ${activeStop.num} of ${String(totalStops - 1).padStart(2, '0')}: ${activeStop.label}, elevation ${activeStop.elevation}`}
      </span>
      <span role="status" aria-live="polite" className="sr-only">
        {copied ? 'Email address copied to clipboard' : ''}
      </span>

      {/* Subtle atmospheric contrast scrims ensuring crisp WCAG-grade legibility across all 24-hour IST lighting */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-20 h-32 bg-gradient-to-b from-[#060911]/78 via-[#060911]/30 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 bottom-0 z-20 h-[28rem] bg-gradient-to-t from-[#060911]/96 via-[#060911]/74 to-transparent md:h-[26rem] md:from-[#060911]/90 md:via-[#060911]/56"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed bottom-0 left-0 z-20 hidden h-[28rem] w-[62vw] bg-[radial-gradient(75%_80%_at_10%_92%,rgba(6,9,17,0.88)_0%,rgba(6,9,17,0.48)_55%,transparent_100%)] md:block"
      />

      <div className="hud-ink-shadow pointer-events-none fixed inset-0 z-30 flex flex-col justify-between px-5 pt-[max(1.25rem,env(safe-area-inset-top))] pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:p-9 lg:p-11">
        {/* Asymmetric Editorial Top Bar: Clean Identity Text on Left, Frosted Interactive Pill on Right */}
        <header className="relative">
          <div className="flex items-center justify-between gap-2 sm:gap-4">
            <div className="pointer-events-auto inline-flex min-w-0 items-center gap-2 sm:gap-3">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onGoToStop(0);
                }}
                className="font-display inline-flex min-h-10 shrink-0 items-center text-[1rem] font-bold tracking-[-0.012em] text-[#fbf9f4] transition-opacity hover:opacity-80 sm:text-[0.95rem] sm:tracking-[-0.015em]"
              >
                Logeswar S
              </button>
              <div
                aria-label={`Live Indian Standard Time: ${skyState.label}, ${skyState.phaseName}`}
                className="tabular-figs hidden items-center gap-1.5 whitespace-nowrap text-xs font-medium tracking-normal text-[#f2ede3]/85 md:inline-flex"
              >
                <span className="text-[#f8f5ee]/40" aria-hidden="true">
                  ·
                </span>
                {skyState.isNightPrimary ? (
                  <Moon className="h-3.5 w-3.5 shrink-0 text-[#ffd28a]" aria-hidden="true" />
                ) : (
                  <Sun className="h-3.5 w-3.5 shrink-0 text-[#ffd28a]" aria-hidden="true" />
                )}
                <span>
                  {skyState.label} · {skyState.phaseName}
                </span>
              </div>
            </div>

            {/* Desktop Pill Nav */}
            <nav
              aria-label="Primary navigation"
              className="pointer-events-auto hidden min-h-10 shrink-0 items-center gap-5 rounded-full border border-[#f8f5ee]/16 bg-[#090d16]/72 px-5 text-[13px] font-semibold tracking-[-0.005em] text-[#f8f5ee] shadow-[0_8px_24px_rgba(4,7,14,0.38)] backdrop-blur-md [text-shadow:none] md:inline-flex"
            >
              <button
                type="button"
                onClick={() => onGoToStop(1)}
                className="inline-flex min-h-10 items-center transition-colors hover:text-[#ffd28a]"
              >
                Work
              </button>
              <button
                type="button"
                onClick={() => onOpenProfileModal('experience')}
                className="inline-flex min-h-10 items-center transition-colors hover:text-[#ffd28a]"
              >
                Story
              </button>
              <button
                type="button"
                onClick={() => onOpenProfileModal('contact')}
                className="inline-flex min-h-10 items-center transition-colors hover:text-[#ffd28a]"
              >
                Contact
              </button>
              <a
                href={PROFILE.resumeLocal}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-10 items-center gap-1 text-[#ffd28a] underline decoration-[#ffd28a]/50 underline-offset-[5px] transition-colors hover:text-[#f8f5ee] hover:decoration-[#f8f5ee]"
              >
                <span>Resume</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </nav>

            {/* Mobile Single-Row Pill (Resume + Hamburger Menu) */}
            <div className="pointer-events-auto inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-full border border-[#f8f5ee]/16 bg-[#090d16]/76 p-0.5 pl-3.5 text-[0.8125rem] font-semibold tracking-normal text-[#f8f5ee] shadow-[0_8px_24px_rgba(4,7,14,0.38)] backdrop-blur-md [text-shadow:none] md:hidden">
              <a
                href={PROFILE.resumeLocal}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-9 items-center gap-1 pr-1.5 text-[#ffd28a] underline decoration-[#ffd28a]/50 underline-offset-[4px]"
              >
                <span>Resume</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
              <button
                type="button"
                aria-expanded={mobileMenuOpen}
                aria-controls="mobile-nav-drawer"
                aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
                onClick={() => setMobileMenuOpen((v) => !v)}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-[#f8f5ee]/12 px-3.5 text-[0.8125rem] font-semibold text-[#f8f5ee] transition-colors hover:bg-[#f8f5ee]/20"
              >
                {mobileMenuOpen ? (
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Menu className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>{mobileMenuOpen ? 'Close' : 'Menu'}</span>
              </button>
            </div>
          </div>

          {/* Mobile Status Strip: Live IST Sky Phase & Active Trail Elevation */}
          <div className="mt-2.5 flex items-center justify-between gap-2 text-[0.75rem] font-medium text-[#cfd5e0]/90 md:hidden">
            <span className="tabular-figs inline-flex items-center gap-1.5 truncate">
              {skyState.isNightPrimary ? (
                <Moon className="h-3.5 w-3.5 shrink-0 text-[#ffd28a]" aria-hidden="true" />
              ) : (
                <Sun className="h-3.5 w-3.5 shrink-0 text-[#ffd28a]" aria-hidden="true" />
              )}
              <span className="truncate">
                {skyState.label} · {skyState.phaseName}
              </span>
            </span>
            <span className="tabular-figs shrink-0 font-semibold tracking-[0.04em] text-[#ffd28a]">
              {activeStop.num} / {String(totalStops - 1).padStart(2, '0')} · {activeStop.elevation}
            </span>
          </div>

          {/* Mobile Expandable Frosted Navigation Drawer */}
          {mobileMenuOpen && (
            <>
              <div
                aria-hidden="true"
                onClick={() => setMobileMenuOpen(false)}
                className="pointer-events-auto fixed inset-0 z-30 bg-[#050811]/45 backdrop-blur-[2px] md:hidden"
              />
              <nav
                id="mobile-nav-drawer"
                aria-label="Mobile navigation"
                className="pointer-events-auto relative z-40 mt-2.5 rounded-2xl border border-[#f8f5ee]/16 bg-[#090d16]/94 p-4 text-[#f8f5ee] shadow-2xl backdrop-blur-xl md:hidden"
              >
                <div className="flex items-center justify-between border-b border-[#f8f5ee]/12 pb-3 text-[0.8125rem] text-[#cfd5e0]">
                  <span className="tabular-figs inline-flex items-center gap-1.5 font-medium">
                    {skyState.isNightPrimary ? (
                      <Moon className="h-3.5 w-3.5 text-[#ffd28a]" aria-hidden="true" />
                    ) : (
                      <Sun className="h-3.5 w-3.5 text-[#ffd28a]" aria-hidden="true" />
                    )}
                    {skyState.label} · {skyState.phaseName}
                  </span>
                  <span className="text-[0.75rem] font-semibold uppercase tracking-[0.08em] text-[#ffd28a]">
                    {activeStop.elevation}
                  </span>
                </div>

                <div className="mt-3 grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onGoToStop(1);
                    }}
                    className="inline-flex min-h-11 items-center justify-center rounded-xl border border-[#f8f5ee]/14 bg-[#f8f5ee]/8 text-[0.8125rem] font-semibold text-[#f8f5ee] active:bg-[#ffd28a] active:text-[#0a0c10]"
                  >
                    Work
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onOpenProfileModal('experience');
                    }}
                    className="inline-flex min-h-11 items-center justify-center rounded-xl border border-[#f8f5ee]/14 bg-[#f8f5ee]/8 text-[0.8125rem] font-semibold text-[#f8f5ee] active:bg-[#ffd28a] active:text-[#0a0c10]"
                  >
                    Story
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onOpenProfileModal('contact');
                    }}
                    className="inline-flex min-h-11 items-center justify-center rounded-xl border border-[#f8f5ee]/14 bg-[#f8f5ee]/8 text-[0.8125rem] font-semibold text-[#f8f5ee] active:bg-[#ffd28a] active:text-[#0a0c10]"
                  >
                    Contact
                  </button>
                </div>

                <p className="mt-4 text-[0.6875rem] font-semibold uppercase tracking-[0.12em] text-[#9ea6b5]">
                  Trail Stops
                </p>
                <div className="mt-2 grid grid-cols-2 gap-1.5">
                  {SANCTUARY_STOPS.map((st, idx) => {
                    const current = idx === activeIndex;
                    return (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => {
                          setMobileMenuOpen(false);
                          onGoToStop(idx);
                        }}
                        className={`flex min-h-10 items-center gap-2 rounded-lg px-2.5 py-2 text-left text-[0.8125rem] leading-snug transition-colors ${
                          current
                            ? 'bg-[#ffd28a] font-semibold text-[#0a0c10]'
                            : 'bg-[#f8f5ee]/5 font-medium text-[#e4e8f0] hover:bg-[#f8f5ee]/12'
                        }`}
                      >
                        <span
                          className={`tabular-figs text-[0.75rem] font-semibold ${
                            current ? 'text-[#0a0c10]/70' : 'text-[#ffd28a]'
                          }`}
                        >
                          {st.num}
                        </span>
                        <span className="truncate">{st.label}</span>
                      </button>
                    );
                  })}
                </div>
              </nav>
            </>
          )}
        </header>

        {/* Quiet Right Elevation Ruler — Tight Hit Area Strictly on Visible Ticks & Buttons */}
        <nav
          aria-label="Ascent elevation stops"
          className="pointer-events-none fixed top-1/2 right-6 z-30 hidden -translate-y-1/2 flex-col items-end gap-1 sm:right-9 md:flex"
        >
          <span className="tabular-figs mb-1.5 text-xs font-semibold tracking-[0.045em] text-[#ffd28a]">
            {activeStop.elevation}
          </span>
          {SANCTUARY_STOPS.map((st, idx) => {
            const isCurrent = idx === activeIndex;
            return (
              <button
                key={st.id}
                type="button"
                aria-current={isCurrent ? 'step' : undefined}
                aria-label={`Go to ${st.label} (${st.elevation})`}
                onClick={() => onGoToStop(idx)}
                className="pointer-events-auto group relative flex h-7 w-9 items-center justify-end"
              >
                <span
                  className={`pointer-events-none absolute right-9 whitespace-nowrap text-xs tracking-[0.03em] transition-opacity ${
                    isCurrent
                      ? 'font-semibold text-[#f8f5ee] opacity-100'
                      : 'font-medium text-[#eef1f6] opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100'
                  }`}
                >
                  {st.label}
                </span>
                <span
                  className={`block h-[2px] transition-all ${
                    isCurrent
                      ? 'w-7 bg-[#ffd28a]'
                      : 'w-3 bg-[#f8f5ee]/60 group-hover:w-5 group-hover:bg-[#f8f5ee]'
                  }`}
                />
              </button>
            );
          })}

          <div className="pointer-events-auto mt-2.5 flex items-center gap-1.5 pt-1 [text-shadow:none]">
            <button
              type="button"
              aria-label="Previous stop"
              disabled={activeIndex === 0}
              onClick={() => onGoToStop(Math.max(0, activeIndex - 1))}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#f8f5ee]/40 bg-[#0b1220]/55 text-[#f8f5ee] backdrop-blur-sm transition-colors hover:border-[#ffd28a] hover:text-[#ffd28a] disabled:pointer-events-none disabled:opacity-35"
            >
              <ArrowUp className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label="Next stop"
              disabled={activeIndex === totalStops - 1}
              onClick={() => onGoToStop(Math.min(totalStops - 1, activeIndex + 1))}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#f8f5ee]/40 bg-[#0b1220]/55 text-[#f8f5ee] backdrop-blur-sm transition-colors hover:border-[#ffd28a] hover:text-[#ffd28a] disabled:pointer-events-none disabled:opacity-35"
            >
              <ArrowDown className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </nav>

        {/* High-Contrast Scannable Bottom-Left Editorial Copy */}
        <div className="mt-auto flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div key={activeStop.id} className="hud-stage-enter w-full space-y-3.5 md:w-auto">
            {hoveredStop && (
              <div className="[text-shadow:none]">
                <p className="inline-flex items-center gap-1.5 rounded-full border border-[#ffd28a]/35 bg-[#090d16]/72 px-3 py-1 text-[11px] font-medium tracking-[0.015em] text-[#ffd28a] shadow-[0_6px_18px_rgba(4,7,14,0.35)] backdrop-blur-md">
                  <span>Click 3D landmark · Open {hoveredStop.label}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </p>
              </div>
            )}

            {activeStop.type === 'intro' ? (
              <div className="pointer-events-none w-full max-w-none space-y-3.5 text-[#f8f5ee] sm:max-w-xl sm:space-y-4">
                <div className="flex items-center gap-3.5">
                  <img
                    src={PROFILE.portrait}
                    alt="Portrait of Logeswar S"
                    width={455}
                    height={455}
                    loading="eager"
                    decoding="async"
                    fetchPriority="high"
                    className="h-11 w-11 shrink-0 rounded-full object-cover object-top ring-1 ring-[#f8f5ee]/45"
                  />
                  <div className="space-y-1 text-[0.8125rem] leading-[1.4] tracking-normal sm:space-y-0.5 sm:text-[0.8125rem] sm:leading-[1.42]">
                    <p className="font-semibold text-[#fbf9f4]">
                      {PROFILE.role} <span className="font-normal text-[#f8f5ee]/45">·</span>{' '}
                      <span className="font-normal text-[#f2ede3]">{PROFILE.experience}</span>
                    </p>
                    <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.1em] text-[#ffd28a] sm:tracking-[0.13em]">
                      {PROFILE.focusCategories}{' '}
                      <span className="text-[#f8f5ee]/40">·</span>{' '}
                      <span className="text-[#f2ede3]">{PROFILE.location}</span>
                    </p>
                  </div>
                </div>

                <h1 className="font-display text-hero-display font-bold text-[#fbf9f4]">
                  Complex flows,
                  <br />
                  made <span className="text-[#ffd28a]">effortless.</span>
                </h1>

                <p className="text-[0.9375rem] leading-[1.58] font-normal tracking-normal text-[#e7e2d8] md:hidden">
                  {PROFILE.statement}
                </p>

                <dl className="grid grid-cols-3 gap-2 pt-0.5 [text-shadow:none] md:hidden">
                  {PROFILE.metrics.slice(0, 3).map((m) => (
                    <div
                      key={m.label}
                      className="rounded-xl border border-[#f8f5ee]/12 bg-[#090d16]/62 px-2.5 py-2 backdrop-blur-sm"
                    >
                      <dt className="tabular-figs text-[0.875rem] font-bold text-[#ffd28a]">
                        {m.value}
                      </dt>
                      <dd className="mt-0.5 text-[0.6875rem] leading-tight font-medium text-[#cfd5e0]">
                        {m.label}
                      </dd>
                    </div>
                  ))}
                </dl>

                <div className="pointer-events-auto flex flex-wrap items-center gap-x-5 gap-y-3 pt-1 text-[0.875rem] font-semibold tracking-normal sm:pt-1.5 sm:text-[0.8125rem] sm:tracking-[-0.005em]">
                  <button
                    type="button"
                    onClick={() => onGoToStop(1)}
                    className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#faf7f0] px-5.5 py-2.5 font-semibold text-[#0a0c10] shadow-[0_6px_20px_rgba(4,7,14,0.35)] transition-all duration-200 hover:-translate-y-px hover:bg-[#ffd28a] sm:min-h-10 sm:px-5 sm:py-2 [text-shadow:none]"
                  >
                    <span>Start the Climb</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenProfileModal('experience')}
                    className="inline-flex min-h-11 items-center text-[#f2ede3] underline decoration-[#f8f5ee]/35 underline-offset-[5px] transition-colors hover:text-[#ffd28a] hover:decoration-[#ffd28a] sm:min-h-10"
                  >
                    Story
                  </button>
                </div>
              </div>
            ) : activeStudy ? (
              <div className="pointer-events-none w-full max-w-none space-y-3 text-[#f8f5ee] sm:max-w-[30rem] sm:space-y-3.5">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 text-[0.6875rem] font-semibold uppercase tracking-[0.11em] sm:gap-2.5 sm:text-[0.6875rem] sm:tracking-[0.15em]">
                    <span className="tabular-figs shrink-0 text-[#ffd28a]">{activeStudy.index}</span>
                    <span className="h-px w-3.5 shrink-0 bg-[#ffd28a]/55" aria-hidden="true" />
                    <span className="text-[#f2ede3]">{activeStudy.category}</span>
                  </div>

                  <h2 className="font-display text-stop-display font-bold text-[#fbf9f4]">
                    {activeStudy.title}
                  </h2>
                </div>

                <p className="w-full max-w-none text-[0.9375rem] leading-[1.58] font-normal tracking-normal text-[#f3efe6] sm:max-w-[42ch] sm:text-[0.975rem] sm:leading-[1.62] sm:tracking-[-0.003em]">
                  {activeStudy.shortLine}
                </p>

                <div className="space-y-1.5 border-l-2 border-[#ffd28a]/55 pl-3 md:hidden">
                  <p className="text-[0.8125rem] font-semibold leading-snug text-[#ffd28a]">
                    {activeStudy.affiliation} · {activeStudy.year} — {activeStudy.impact}
                  </p>
                  <p className="text-[0.8125rem] leading-[1.5] text-[#cfd5e0]">
                    {activeStudy.tradeoffShort}
                  </p>
                </div>

                <div className="pointer-events-auto flex flex-wrap items-center gap-x-4 gap-y-3 pt-1 text-[0.875rem] font-semibold tracking-normal sm:text-[0.8125rem] sm:tracking-[-0.005em]">
                  <button
                    type="button"
                    onClick={() => onOpenStudy(activeStudy)}
                    className="inline-flex min-h-11 items-center rounded-full bg-[#faf7f0] px-5 py-2.5 font-semibold text-[#0a0c10] shadow-[0_6px_20px_rgba(4,7,14,0.35)] transition-all duration-200 hover:-translate-y-px hover:bg-[#ffd28a] sm:min-h-10 sm:py-2 [text-shadow:none]"
                  >
                    View Case Study
                  </button>
                  {activeStudy.liveUrl && (
                    <a
                      href={activeStudy.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-11 items-center gap-1 text-[#f2ede3] underline decoration-[#f8f5ee]/35 underline-offset-[5px] transition-colors hover:text-[#ffd28a] hover:decoration-[#ffd28a] sm:min-h-10"
                    >
                      <span>Live</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  )}

                  <div className="flex items-center gap-2 pl-0.5 [text-shadow:none]">
                    <button
                      type="button"
                      aria-label="Previous stop"
                      onClick={() => onGoToStop(Math.max(0, activeIndex - 1))}
                      className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#f8f5ee]/28 bg-[#090d16]/62 text-[#f8f5ee] backdrop-blur-md transition-colors hover:border-[#ffd28a] hover:bg-[#090d16]/85 hover:text-[#ffd28a] sm:h-10 sm:w-10"
                    >
                      <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      aria-label="Next stop"
                      onClick={() => onGoToStop(Math.min(totalStops - 1, activeIndex + 1))}
                      className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#f8f5ee]/28 bg-[#090d16]/62 text-[#f8f5ee] backdrop-blur-md transition-colors hover:border-[#ffd28a] hover:bg-[#090d16]/85 hover:text-[#ffd28a] sm:h-10 sm:w-10"
                    >
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            ) : activeStop.type === 'experience' ? (
              <div className="pointer-events-none w-full max-w-none space-y-3 text-[#f8f5ee] sm:max-w-2xl sm:space-y-3.5">
                <div className="space-y-1.5">
                  <p className="flex items-center gap-2 text-[0.6875rem] font-semibold uppercase tracking-[0.1em] text-[#f2ede3] sm:gap-2.5 sm:tracking-[0.15em]">
                    <span className="tabular-figs shrink-0 text-[#ffd28a]">07</span>
                    <span className="h-px w-3.5 shrink-0 bg-[#ffd28a]/55" aria-hidden="true" />
                    <span className="truncate">
                      {PROFILE.experience} · {PROFILE.focusCategories}
                    </span>
                  </p>

                  <h2 className="font-display text-stop-display font-bold text-[#fbf9f4] sm:whitespace-nowrap">
                    {activeStop.label}
                  </h2>
                </div>

                <p className="w-full max-w-none text-[0.9375rem] leading-[1.58] font-normal tracking-normal text-[#f3efe6] sm:max-w-[44ch] sm:text-[0.975rem] sm:leading-[1.62] sm:tracking-[-0.003em]">
                  {PROFILE.about}
                </p>

                <ul className="grid gap-1.5 pt-0.5 [text-shadow:none] md:hidden">
                  <li className="flex items-center justify-between gap-2 rounded-xl border border-[#f8f5ee]/12 bg-[#090d16]/62 px-3 py-2 text-[0.8125rem] backdrop-blur-sm">
                    <span className="font-semibold text-[#fbf9f4]">Cloudrevel Innovations</span>
                    <span className="text-[#ffd28a]">UX/UI · 5+ MVPs</span>
                  </li>
                  <li className="flex items-center justify-between gap-2 rounded-xl border border-[#f8f5ee]/12 bg-[#090d16]/62 px-3 py-2 text-[0.8125rem] backdrop-blur-sm">
                    <span className="font-semibold text-[#fbf9f4]">Brain Quest</span>
                    <span className="text-[#cfd5e0]">+20% Task Completion</span>
                  </li>
                  <li className="flex items-center justify-between gap-2 rounded-xl border border-[#f8f5ee]/12 bg-[#090d16]/62 px-3 py-2 text-[0.8125rem] backdrop-blur-sm">
                    <span className="font-semibold text-[#fbf9f4]">Diggaj Coder</span>
                    <span className="text-[#cfd5e0]">Star Performer Intern</span>
                  </li>
                </ul>

                <div className="pointer-events-auto flex flex-wrap items-center gap-x-4 gap-y-3 pt-1 text-[0.875rem] font-semibold tracking-normal sm:text-[0.8125rem] sm:tracking-[-0.005em]">
                  <button
                    type="button"
                    onClick={() => onOpenProfileModal('experience')}
                    className="inline-flex min-h-11 items-center rounded-full bg-[#faf7f0] px-5 py-2.5 font-semibold text-[#0a0c10] shadow-[0_6px_20px_rgba(4,7,14,0.35)] transition-all duration-200 hover:-translate-y-px hover:bg-[#ffd28a] sm:min-h-10 sm:py-2 [text-shadow:none]"
                  >
                    Experience Timeline
                  </button>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      aria-label="Previous stop"
                      onClick={() => onGoToStop(activeIndex - 1)}
                      className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#f8f5ee]/28 bg-[#090d16]/62 text-[#f8f5ee] backdrop-blur-md transition-colors hover:border-[#ffd28a] hover:bg-[#090d16]/85 hover:text-[#ffd28a] sm:h-10 sm:w-10 [text-shadow:none]"
                    >
                      <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onGoToStop(activeIndex + 1)}
                      className="inline-flex min-h-11 items-center gap-1.5 text-[#f2ede3] underline decoration-[#f8f5ee]/35 underline-offset-[5px] transition-colors hover:text-[#ffd28a] hover:decoration-[#ffd28a] sm:min-h-10"
                    >
                      <span>Summit</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="pointer-events-none w-full max-w-none space-y-3 text-[#f8f5ee] sm:max-w-lg sm:space-y-3.5">
                <div className="space-y-1.5">
                  <p className="flex items-center gap-2 text-[0.6875rem] font-semibold uppercase tracking-[0.1em] text-[#f2ede3] sm:gap-2.5 sm:tracking-[0.15em]">
                    <span className="tabular-figs shrink-0 text-[#ffd28a]">08</span>
                    <span className="h-px w-3.5 shrink-0 bg-[#ffd28a]/55" aria-hidden="true" />
                    <span className="truncate">{PROFILE.availability}</span>
                  </p>

                  <h2 className="font-display text-hero-display font-bold text-[#fbf9f4]">
                    Made it to the <span className="text-[#ffd28a]">watchfire.</span>
                  </h2>
                </div>

                <p className="w-full max-w-none text-[0.9375rem] leading-[1.58] font-normal tracking-normal text-[#f3efe6] sm:max-w-[44ch] sm:text-[0.975rem] sm:leading-[1.62] sm:tracking-[-0.003em]">
                  {PROFILE.experience} in {PROFILE.focusCategories} · {PROFILE.location} — open to UX
                  &amp; Product Designer roles. Always happy to trade notes or build what comes next.
                </p>

                <div className="pointer-events-auto flex flex-wrap items-center gap-x-4 gap-y-1 text-[0.8125rem] font-medium text-[#cfd5e0] md:hidden">
                  <span className="tabular-figs text-[#f8f5ee]">{PROFILE.phone}</span>
                  {PROFILE.socials.map((s) => (
                    <a
                      key={s.label}
                      href={s.href}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-0.5 text-[#ffd28a] underline decoration-[#ffd28a]/40 underline-offset-[4px]"
                    >
                      <span>{s.label}</span>
                      <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                    </a>
                  ))}
                </div>

                <div className="pointer-events-auto flex flex-wrap items-center gap-x-4 gap-y-3 pt-1 text-[0.875rem] font-semibold tracking-normal sm:text-[0.8125rem] sm:tracking-[-0.005em]">
                  <a
                    href={`mailto:${PROFILE.email}`}
                    className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-[#faf7f0] px-5 py-2.5 font-semibold text-[#0a0c10] shadow-[0_6px_20px_rgba(4,7,14,0.35)] transition-all duration-200 hover:-translate-y-px hover:bg-[#ffd28a] sm:min-h-10 sm:py-2 [text-shadow:none]"
                  >
                    <span>{PROFILE.email}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex min-h-11 items-center gap-1.5 text-[#f2ede3] underline decoration-[#f8f5ee]/35 underline-offset-[5px] transition-colors hover:text-[#ffd28a] hover:decoration-[#ffd28a] sm:min-h-10"
                  >
                    {copied ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[#ffd28a]" aria-hidden="true" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenProfileModal('contact')}
                    className="inline-flex min-h-11 items-center text-[#f2ede3] underline decoration-[#f8f5ee]/35 underline-offset-[5px] transition-colors hover:text-[#ffd28a] hover:decoration-[#ffd28a] sm:min-h-10"
                  >
                    Socials
                  </button>
                  <button
                    type="button"
                    aria-label="Previous stop"
                    onClick={() => onGoToStop(activeIndex - 1)}
                    className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#f8f5ee]/28 bg-[#090d16]/62 text-[#f8f5ee] backdrop-blur-md transition-colors hover:border-[#ffd28a] hover:bg-[#090d16]/85 hover:text-[#ffd28a] sm:h-10 sm:w-10 [text-shadow:none]"
                  >
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onGoToStop(0)}
                    className="inline-flex min-h-11 items-center text-[#f2ede3] underline decoration-[#f8f5ee]/30 underline-offset-[5px] transition-colors hover:text-[#ffd28a] hover:decoration-[#ffd28a] sm:min-h-10"
                  >
                    Restart
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

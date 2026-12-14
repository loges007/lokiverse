import { useCallback, useEffect, useRef, useState } from 'react';
import { gsap, prefersReducedMotion } from '../lib/motion';

interface PreloaderProps {
  onComplete: () => void;
}

interface LoaderLine {
  lead: string;
  body: string;
}

const LOADER_BEATS: LoaderLine[] = [
  {
    lead: "Hi, I'm Logeswar.",
    body: 'Putting the kettle on while the ridge wakes up.',
  },
  {
    lead: 'Glad you stopped by.',
    body: 'Whether you are hiring, building, or just exploring — make yourself at home.',
  },
  {
    lead: 'No rush on the climb.',
    body: 'Scroll at your pace — meet me near the summit fire.',
  },
];

export function Preloader({ onComplete }: PreloaderProps) {
  const overlayRef = useRef<HTMLDivElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const beatRef = useRef<HTMLDivElement | null>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);

  const [beatIdx, setBeatIdx] = useState(0);
  const [percent, setPercent] = useState(0);
  const [done, setDone] = useState(false);

  const finish = useCallback(() => {
    setDone(true);
    onComplete();
  }, [onComplete]);

  const handleSkip = useCallback(() => {
    if (timelineRef.current) timelineRef.current.kill();
    gsap.to(overlayRef.current, {
      opacity: 0,
      duration: 0.45,
      ease: 'power2.out',
      onComplete: finish,
    });
  }, [finish]);

  useEffect(() => {
    if (done) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleSkip();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [done, handleSkip]);

  useEffect(() => {
    if (prefersReducedMotion()) {
      finish();
      return;
    }

    const counter = { val: 0 };
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ onComplete: finish });
      timelineRef.current = tl;

      tl.fromTo(
        contentRef.current,
        { opacity: 0 },
        { opacity: 1, duration: 0.4, ease: 'power2.out' },
        0,
      );

      tl.to(
        counter,
        {
          val: 100,
          duration: 4.15,
          ease: 'none',
          onUpdate: () => setPercent(Math.round(counter.val)),
        },
        0.1,
      );

      // Sequential Beat 1 (0.1s -> 1.38s)
      tl.fromTo(
        beatRef.current,
        { opacity: 0, y: 10 },
        { opacity: 1, y: 0, duration: 0.38, ease: 'power3.out' },
        0.1,
      );
      tl.to(beatRef.current, { opacity: 0, y: -6, duration: 0.28, ease: 'power2.in' }, 1.12);

      // Sequential Beat 2 (1.42s -> 2.75s)
      tl.call(() => setBeatIdx(1), undefined, 1.42);
      tl.fromTo(
        beatRef.current,
        { opacity: 0, y: 10 },
        { opacity: 1, y: 0, duration: 0.38, ease: 'power3.out' },
        1.44,
      );
      tl.to(beatRef.current, { opacity: 0, y: -6, duration: 0.28, ease: 'power2.in' }, 2.48);

      // Sequential Beat 3 (2.78s -> 4.2s)
      tl.call(() => setBeatIdx(2), undefined, 2.78);
      tl.fromTo(
        beatRef.current,
        { opacity: 0, y: 10 },
        { opacity: 1, y: 0, duration: 0.38, ease: 'power3.out' },
        2.8,
      );
      tl.to(beatRef.current, { opacity: 0, y: -6, duration: 0.28, ease: 'power2.in' }, 3.92);

      // Calm dissolve straight into the mountain cove
      tl.to(overlayRef.current, { opacity: 0, duration: 0.5, ease: 'power2.inOut' }, 4.22);
    }, overlayRef);

    return () => ctx.revert();
  }, [finish]);

  if (done) return null;

  const beat = LOADER_BEATS[beatIdx];

  return (
    <div ref={overlayRef} className="fixed inset-0 z-[90] bg-[#0a0c10] text-[#f2eee7]">
      <div
        ref={contentRef}
        className="relative flex h-full flex-col justify-between px-5 py-[max(1.5rem,env(safe-area-inset-top))] sm:px-12 sm:py-10"
      >
        <div className="flex items-center justify-between text-[0.8125rem] tracking-normal text-[#aeb4c0] sm:text-xs">
          <span>Logeswar S — Product Designer</span>
          <button
            type="button"
            onClick={handleSkip}
            title="Skip intro (Esc)"
            className="inline-flex min-h-10 items-center rounded-full border border-[#f2eee7]/25 px-4.5 py-1.5 text-[0.8125rem] font-medium tracking-normal text-[#f2eee7] transition-colors hover:border-[#ffd28a] hover:text-[#ffd28a] sm:text-xs"
          >
            Skip
          </button>
        </div>

        {/* Left-Aligned Quiet Editorial Stage */}
        <div
          ref={beatRef}
          aria-live="polite"
          className="my-auto max-w-2xl space-y-4"
        >
          <div className="flex items-center gap-2" aria-hidden="true">
            {LOADER_BEATS.map((_, idx) => (
              <span
                key={idx}
                className={`block h-1 rounded-full transition-all duration-300 ${
                  idx === beatIdx
                    ? 'w-7 bg-[#e09b52]'
                    : idx < beatIdx
                      ? 'w-2.5 bg-[#f2eee7]/45'
                      : 'w-2.5 bg-[#f2eee7]/15'
                }`}
              />
            ))}
          </div>
          <p className="font-display text-[1.875rem] leading-[1.12] font-bold tracking-[-0.015em] text-[#faf7f0] sm:text-5xl sm:leading-[1.06] sm:tracking-[-0.02em]">
            {beat.lead}
          </p>
          <p className="max-w-lg text-[0.9375rem] leading-[1.64] font-normal tracking-normal text-[#bcc2ce] sm:text-lg">
            {beat.body}
          </p>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs tracking-normal text-[#aeb4c0]">
            <span>Chennai, India</span>
            <span className="tabular-figs text-[#c6c1b8]">
              {String(percent).padStart(3, '0')}%
            </span>
          </div>
          <div
            role="progressbar"
            aria-label="Loading portfolio experience"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={percent}
            className="h-px w-full overflow-hidden bg-[#f2eee7]/15"
          >
            <div
              className="h-full bg-[#e09b52] transition-[width] duration-150 ease-out"
              style={{ width: `${percent}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

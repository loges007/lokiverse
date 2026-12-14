import { useCallback, useEffect, useRef, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { CASE_STUDIES, PROFILE, type CaseStudy } from './data/portfolio';
import { getIndianTimelineState, type SkyMode } from './three/worldShaders';
import { Preloader } from './components/Preloader';
import {
  SolsticeWorld3D,
  SANCTUARY_STOPS,
  type HoverAnchorState,
  type SanctuaryBridge,
  type SanctuaryStop,
} from './components/SolsticeWorld3D';
import { SanctuaryHUD } from './components/SanctuaryHUD';
import { CaseStudyModal } from './components/CaseStudyModal';
import { WorkIndexModal } from './components/WorkIndexModal';
import { ProfileDrawerModal, type ProfileModalTab } from './components/ProfileDrawerModal';
import { SemanticPortfolioIndex } from './components/SemanticPortfolioIndex';

export function App() {
  const [loaderDone, setLoaderDone] = useState(false);
  const [activeStop, setActiveStop] = useState<SanctuaryStop>(SANCTUARY_STOPS[0]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [hoverAnchor, setHoverAnchor] = useState<HoverAnchorState | null>(null);
  const [workIndexOpen, setWorkIndexOpen] = useState(false);
  const [activeStudy, setActiveStudy] = useState<CaseStudy | null>(null);
  const [profileTab, setProfileTab] = useState<ProfileModalTab | null>(null);
  const [skyMode, setSkyMode] = useState<SkyMode>('auto');

  const handleToggleSkyMode = useCallback(() => {
    setSkyMode((prev) => {
      if (prev === 'auto') {
        const live = getIndianTimelineState(new Date(), 'auto');
        return live.isNightPrimary ? 'day' : 'night';
      }
      return 'auto';
    });
  }, []);

  const bridgeRef = useRef<SanctuaryBridge | null>(null);
  const preloadedUrlsRef = useRef<Set<string>>(new Set());

  // Warm browser image cache as the visitor climbs so modals open cleanly without cold wait
  useEffect(() => {
    const preloadUrl = (url: string) => {
      if (preloadedUrlsRef.current.has(url)) return;
      preloadedUrlsRef.current.add(url);
      const img = new Image();
      img.decoding = 'async';
      img.src = url;
    };

    // Always warm portrait first
    preloadUrl(PROFILE.portrait);

    // Eagerly preload the active stop's case study and its immediate neighbors
    const activeStopObj = SANCTUARY_STOPS[activeIndex];
    if (activeStopObj?.studyIndex !== undefined) {
      const idx = activeStopObj.studyIndex;
      const order = [
        CASE_STUDIES[idx],
        CASE_STUDIES[(idx + 1) % CASE_STUDIES.length],
        CASE_STUDIES[(idx - 1 + CASE_STUDIES.length) % CASE_STUDIES.length],
      ];
      order.forEach((s) => s && preloadUrl(s.image));
    } else if (loaderDone) {
      // On Base Cove after intro finishes, start warming the first two case studies
      CASE_STUDIES.slice(0, 2).forEach((s) => preloadUrl(s.image));
    }

    if (!loaderDone) return;

    // Quietly finish warming remaining case study mockups in the background
    const timers: number[] = [];
    CASE_STUDIES.forEach((s, idx) => {
      const id = window.setTimeout(() => preloadUrl(s.image), 400 + idx * 350);
      timers.push(id);
    });
    return () => timers.forEach((id) => window.clearTimeout(id));
  }, [activeIndex, loaderDone]);

  const handleLoaderComplete = useCallback(() => {
    setLoaderDone(true);
  }, []);

  const handleActiveStopChange = useCallback((stop: SanctuaryStop, index: number) => {
    setActiveStop(stop);
    setActiveIndex(index);
  }, []);

  const handleGoToStop = useCallback((idx: number) => {
    bridgeRef.current?.goToStopIndex(idx);
  }, []);

  const handleSiblingStudy = (direction: 'prev' | 'next') => {
    if (!activeStudy) return;
    const idx = CASE_STUDIES.findIndex((c) => c.id === activeStudy.id);
    if (idx === -1) return;
    const nextIndex =
      direction === 'next'
        ? (idx + 1) % CASE_STUDIES.length
        : (idx - 1 + CASE_STUDIES.length) % CASE_STUDIES.length;
    setActiveStudy(CASE_STUDIES[nextIndex]);
  };

  const modalOpen = Boolean(activeStudy || profileTab || workIndexOpen);

  useEffect(() => {
    if (modalOpen) {
      setHoverAnchor(null);
    }
  }, [modalOpen]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative h-[100dvh] w-full overflow-hidden bg-[#090d16] text-[#f4f1ea]">
        <a href="#main-stage" className="skip-link">
          Skip to content
        </a>

        <Preloader onComplete={handleLoaderComplete} />

        <main id="main-stage" tabIndex={-1} className="h-full w-full outline-none">
          <SolsticeWorld3D
            ready={loaderDone}
            modalOpen={modalOpen}
            skyMode={skyMode}
            onActiveStopChange={handleActiveStopChange}
            onHoverAnchorChange={setHoverAnchor}
            onSelectStudy={setActiveStudy}
            onSelectSpecialStop={(type) => setProfileTab(type)}
            bridgeRef={bridgeRef}
          />

          <SanctuaryHUD
            activeStop={activeStop}
            activeIndex={activeIndex}
            hoverAnchor={hoverAnchor}
            skyMode={skyMode}
            onToggleSkyMode={handleToggleSkyMode}
            onGoToStop={handleGoToStop}
            onOpenWorkIndex={() => setWorkIndexOpen(true)}
            onOpenStudy={setActiveStudy}
            onOpenProfileModal={setProfileTab}
          />
        </main>

        <SemanticPortfolioIndex />

        <WorkIndexModal
          open={workIndexOpen}
          onClose={() => setWorkIndexOpen(false)}
          onSelectStudy={setActiveStudy}
          onJumpToStop={handleGoToStop}
          onOpenExperience={() => setProfileTab('experience')}
        />

        <CaseStudyModal
          study={activeStudy}
          onClose={() => setActiveStudy(null)}
          onSelectSibling={handleSiblingStudy}
        />

        <ProfileDrawerModal
          open={Boolean(profileTab)}
          initialTab={profileTab ?? 'experience'}
          onClose={() => setProfileTab(null)}
        />
      </div>
    </MotionConfig>
  );
}

export default App;

import { useCallback, useRef, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { CASE_STUDIES, type CaseStudy } from './data/portfolio';
import { Preloader } from './components/Preloader';
import {
  SolsticeWorld3D,
  SANCTUARY_STOPS,
  type SanctuaryBridge,
  type SanctuaryStop,
} from './components/SolsticeWorld3D';
import { SanctuaryHUD } from './components/SanctuaryHUD';
import { CaseStudyModal } from './components/CaseStudyModal';
import { ProfileDrawerModal, type ProfileModalTab } from './components/ProfileDrawerModal';
import { SemanticPortfolioIndex } from './components/SemanticPortfolioIndex';

export function App() {
  const [loaderDone, setLoaderDone] = useState(false);
  const [activeStop, setActiveStop] = useState<SanctuaryStop>(SANCTUARY_STOPS[0]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [hoveredStop, setHoveredStop] = useState<SanctuaryStop | null>(null);
  const [activeStudy, setActiveStudy] = useState<CaseStudy | null>(null);
  const [profileTab, setProfileTab] = useState<ProfileModalTab | null>(null);

  const bridgeRef = useRef<SanctuaryBridge | null>(null);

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

  const modalOpen = Boolean(activeStudy || profileTab);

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
            onActiveStopChange={handleActiveStopChange}
            onHoverStopChange={setHoveredStop}
            onSelectStudy={setActiveStudy}
            onSelectSpecialStop={(type) => setProfileTab(type)}
            bridgeRef={bridgeRef}
          />

          <SanctuaryHUD
            activeStop={activeStop}
            activeIndex={activeIndex}
            hoveredStop={hoveredStop}
            onGoToStop={handleGoToStop}
            onOpenStudy={setActiveStudy}
            onOpenProfileModal={setProfileTab}
          />
        </main>

        <SemanticPortfolioIndex />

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

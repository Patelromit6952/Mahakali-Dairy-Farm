import React, { useCallback, useEffect, useState } from 'react';
import { LoadingScreen } from './components/LoadingScreen';
import { AppView, Navbar } from './components/Navbar';
import { SceneText } from './components/SceneText';
import { ScrollProgress } from './components/ScrollProgress';
import { CartProvider } from './context/CartContext';
import { FarmExperience } from './experience/FarmExperience';
import { useScrollProgress } from './hooks/useScrollProgress';
import { CartPage } from './shop/CartPage';
import { ShopPage } from './shop/ShopPage';

function resolveInitialView(): AppView {
  if (typeof window === 'undefined') return 'farm';
  const hash = window.location.hash.replace('#', '').toLowerCase();
  if (hash === 'shop') return 'shop';
  if (hash === 'cart') return 'cart';
  return 'farm';
}

function isAutostartEnabled(): boolean {
  if (typeof window === 'undefined') return false;
  return new URLSearchParams(window.location.search).get('autostart') === '1';
}

function DairyFarmApp() {
  const [activeView, setActiveView] = useState<AppView>(() => resolveInitialView());
  const [sceneReady, setSceneReady] = useState<boolean>(() => isAutostartEnabled());
  const [loadingPercent, setLoadingPercent] = useState(20);
  const [loadingStage, setLoadingStage] = useState('Entering Mahakali Dairy...');

  const isFarmView = activeView === 'farm';

  const { scrollTrackRef, progressRef, progress, activeScene, scrollToScene } =
    useScrollProgress(isFarmView);

  const navigateTo = useCallback((view: AppView) => {
    setActiveView(view);
    if (typeof window !== 'undefined') {
      const nextHash = `#${view}`;
      if (window.location.hash !== nextHash) {
        window.history.pushState(null, '', nextHash);
      }
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, []);

  // Support browser back/forward navigation cleanly
  useEffect(() => {
    const onHashChange = () => {
      setActiveView(resolveInitialView());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // Expose active scene/view state on document body for verification & styling hooks
  useEffect(() => {
    document.body.dataset.view = activeView;
    document.body.dataset.scene = isFarmView ? activeScene.id : activeView;
  }, [activeView, isFarmView, activeScene.id]);

  const handleSceneReady = useCallback(() => {
    setLoadingPercent(100);
    setSceneReady(true);
  }, []);

  const handleProgressStage = useCallback((percent: number, label: string) => {
    setLoadingPercent(percent);
    setLoadingStage(label);
  }, []);

  return (
    <div className="min-h-screen w-full">
      <Navbar activeView={activeView} onNavigate={navigateTo} />

      {isFarmView && (
        <>
          <LoadingScreen
            visible={!sceneReady}
            progressPercent={loadingPercent}
            stageLabel={loadingStage}
          />

          <FarmExperience
            progressRef={progressRef}
            onReady={handleSceneReady}
            onProgressStage={handleProgressStage}
            onShopNow={() => navigateTo('shop')}
          />

          <SceneText
            scene={activeScene}
            progress={progress}
            onShopNow={() => navigateTo('shop')}
            onNextChapter={() => scrollToScene(1)}
          />

          <ScrollProgress
            activeScene={activeScene}
            progress={progress}
            onSelectScene={scrollToScene}
          />

          {/* Dedicated vertical scroll track controlling all 7 cinematic 3D chapters */}
          <div
            ref={scrollTrackRef}
            aria-hidden="true"
            className="relative z-0 w-full h-[760vh] pointer-events-none"
          />
        </>
      )}

      {activeView === 'shop' && (
        <ShopPage
          onBackToFarm={() => navigateTo('farm')}
          onOpenCart={() => navigateTo('cart')}
        />
      )}

      {activeView === 'cart' && (
        <CartPage
          onGoToShop={() => navigateTo('shop')}
          onGoToFarm={() => navigateTo('farm')}
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <CartProvider>
      <DairyFarmApp />
    </CartProvider>
  );
}

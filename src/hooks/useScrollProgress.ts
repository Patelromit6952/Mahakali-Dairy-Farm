import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import {
  SCENE_CHAPTERS,
  SceneChapter,
  clamp01,
  getActiveScene,
} from '../animations/masterTimeline';

gsap.registerPlugin(ScrollTrigger);

export interface UseScrollProgressResult {
  scrollTrackRef: React.RefObject<HTMLDivElement | null>;
  progressRef: React.MutableRefObject<number>;
  progress: number;
  activeScene: SceneChapter;
  scrollToProgress: (targetProgress: number) => void;
  scrollToScene: (sceneIndex: number) => void;
}

/**
 * Coordinates Lenis smooth scroll + GSAP ScrollTrigger across the 7-chapter 3D journey.
 * Writes high-frequency progress to a mutable ref for the 3D loop (zero 60Hz React re-renders)
 * and throttles React UI state updates for clean HUD responsiveness.
 */
export function useScrollProgress(enabled: boolean): UseScrollProgressResult {
  const scrollTrackRef = useRef<HTMLDivElement | null>(null);
  const progressRef = useRef<number>(0);
  const lenisRef = useRef<Lenis | null>(null);
  const [progress, setProgress] = useState(0);
  const [activeScene, setActiveScene] = useState<SceneChapter>(SCENE_CHAPTERS[0]);

  useEffect(() => {
    if (!enabled) return;
    const track = scrollTrackRef.current;
    if (!track) return;

    const prefersReducedMotion =
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

    const lenis = new Lenis({
      duration: prefersReducedMotion ? 0.05 : 1.15,
      smoothWheel: !prefersReducedMotion,
      touchMultiplier: 1.5,
    });
    lenisRef.current = lenis;

    let lastUiUpdate = 0;
    let lastSceneIdx = 0;

    const syncProgress = (nextProgress: number) => {
      const clamped = clamp01(nextProgress);
      progressRef.current = clamped;

      const now = performance.now();
      const scene = getActiveScene(clamped);
      if (scene.index !== lastSceneIdx || now - lastUiUpdate > 90) {
        lastSceneIdx = scene.index;
        lastUiUpdate = now;
        setProgress(clamped);
        setActiveScene(scene);
      }
    };

    const trigger = ScrollTrigger.create({
      trigger: track,
      start: 'top top',
      end: 'bottom bottom',
      scrub: true,
      onUpdate: (self) => {
        syncProgress(self.progress);
      },
    });

    lenis.on('scroll', ScrollTrigger.update);

    const tickerFn = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tickerFn);
    gsap.ticker.lagSmoothing(0);

    // Sync initial scroll position if reloaded mid-page
    const maxScroll = Math.max(1, track.scrollHeight - window.innerHeight);
    syncProgress(window.scrollY / maxScroll);

    return () => {
      gsap.ticker.remove(tickerFn);
      trigger.kill();
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [enabled]);

  const scrollToProgress = useCallback((targetProgress: number) => {
    const track = scrollTrackRef.current;
    if (!track) return;
    const clamped = clamp01(targetProgress);
    const maxScroll = Math.max(1, track.offsetHeight - window.innerHeight);
    const targetY = track.offsetTop + clamped * maxScroll;

    if (lenisRef.current) {
      lenisRef.current.scrollTo(targetY, { duration: 0.65 });
    } else {
      window.scrollTo({ top: targetY, behavior: 'smooth' });
    }
    progressRef.current = clamped;
    setProgress(clamped);
    setActiveScene(getActiveScene(clamped));
  }, []);

  const scrollToScene = useCallback(
    (sceneIndex: number) => {
      const chapter = SCENE_CHAPTERS[sceneIndex];
      if (!chapter) return;
      scrollToProgress(chapter.anchorProgress);
    },
    [scrollToProgress],
  );

  return {
    scrollTrackRef,
    progressRef,
    progress,
    activeScene,
    scrollToProgress,
    scrollToScene,
  };
}

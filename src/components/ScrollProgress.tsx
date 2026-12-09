import React, { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { SCENE_CHAPTERS, SceneChapter } from '../animations/masterTimeline';

interface ScrollProgressProps {
  activeScene: SceneChapter;
  progress: number;
  onSelectScene: (index: number) => void;
}

/**
 * Collapsible bottom chapter dock pinned to bottom-center.
 * Lets users view journey progress or jump cleanly to any of the 7 scenes,
 * or collapse the bar for an unobstructed cinema view.
 */
export const ScrollProgress: React.FC<ScrollProgressProps> = ({
  activeScene,
  progress,
  onSelectScene,
}) => {
  const [collapsed, setCollapsed] = useState(
    () => typeof window !== 'undefined' && window.innerWidth < 640,
  );

  return (
    <div className="fixed bottom-2 sm:bottom-3 left-1/2 -translate-x-1/2 z-20 w-[min(920px,94vw)] flex flex-col items-center pointer-events-none">
      <button
        type="button"
        onClick={() => setCollapsed((prev) => !prev)}
        aria-expanded={!collapsed}
        aria-label={collapsed ? 'Show farm chapters' : 'Hide farm chapters'}
        className={`pointer-events-auto inline-flex items-center gap-1.5 px-3 py-1 bg-[#141812]/88 border border-white/15 text-[11px] font-medium text-[#DFD9CB] hover:text-[#FBF8F1] transition-colors cursor-pointer whitespace-nowrap ${
          collapsed ? 'rounded-md' : 'mb-1 rounded-t-md border-b-0'
        }`}
      >
        {collapsed ? (
          <>
            <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Chapters ({activeScene.numberLabel}/07)</span>
          </>
        ) : (
          <>
            <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Hide Chapters</span>
          </>
        )}
      </button>

      {!collapsed && (
        <nav
          aria-label="3D farm story chapters"
          className="pointer-events-auto w-full rounded-xl bg-[#141812]/90 border border-white/15 px-3 py-2 shadow-xl"
        >
          {/* Thin golden progress track */}
          <div className="w-full h-[2px] bg-white/10 rounded-full overflow-hidden mb-2">
            <div
              className="h-full bg-[#D9A94E] transition-all duration-150"
              style={{ width: `${Math.round(progress * 100)}%` }}
            />
          </div>

          <div className="flex items-center justify-between gap-1 overflow-x-auto">
            {SCENE_CHAPTERS.map((chapter) => {
              const isActive = chapter.index === activeScene.index;
              return (
                <button
                  key={chapter.id}
                  type="button"
                  onClick={() => onSelectScene(chapter.index)}
                  aria-current={isActive ? 'step' : undefined}
                  className={`flex-1 min-w-[78px] px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'bg-[#C99438] text-[#141812]'
                      : 'text-[#CFC8B8] hover:text-[#FBF8F1] hover:bg-white/10'
                  }`}
                >
                  <span className="font-mono text-[11px] mr-1 opacity-80">
                    {chapter.numberLabel}
                  </span>
                  <span>{chapter.shortTitle}</span>
                </button>
              );
            })}
          </div>
        </nav>
      )}
    </div>
  );
};

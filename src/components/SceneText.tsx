import React from 'react';
import { ArrowDown, ArrowRight } from 'lucide-react';
import { SceneChapter } from '../animations/masterTimeline';
import { product } from '../config/product';

interface SceneTextProps {
  scene: SceneChapter;
  progress: number;
  onShopNow: () => void;
  onNextChapter: () => void;
}

/**
 * Editorial storytelling overlay anchored cleanly to the lower-left flank so the
 * center 3D subject stays completely unobstructed. Uses solid/rgba backing (never
 * backdrop-blur over WebGL) for smooth software-WebGL performance and crisp contrast.
 */
export const SceneText: React.FC<SceneTextProps> = ({
  scene,
  progress,
  onShopNow,
  onNextChapter,
}) => {
  const isFirst = scene.index === 0;
  const isFinalProduct = scene.index === 6;

  return (
    <aside
      aria-label="Current farm story chapter"
      data-scene-id={scene.id}
      data-scene-index={scene.index}
      className="pointer-events-none fixed left-3 right-3 sm:left-8 sm:right-auto bottom-11 sm:bottom-24 z-20 sm:max-w-md"
    >
      {/* Mobile (<640px): ultra-minimal bottom bar so 85%+ of the 3D farm animation stays unobstructed */}
      <div className="sm:hidden">
        {isFinalProduct ? (
          <div className="pointer-events-auto flex items-center justify-between gap-3 rounded-lg bg-[#141812]/84 border border-[#D9A94E]/30 px-3.5 py-2.5 text-[#FBF8F1] shadow-xl">
            <div className="min-w-0">
              <p className="font-serif text-base font-semibold leading-tight text-[#FBF8F1] truncate">
                {product.name}
              </p>
              <p className="text-[11px] text-[#E2B867] font-medium">
                {product.size} · Bilona Craft
              </p>
            </div>
            <button
              type="button"
              onClick={onShopNow}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#C99438] hover:bg-[#DAA649] text-[#141812] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>Shop Now</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        ) : (
          <div className="pointer-events-auto flex items-center justify-between gap-2 rounded-lg bg-[#141812]/72 border border-[#D9A94E]/20 px-3 py-1.5 text-[#FBF8F1]">
            <div className="flex items-center gap-2 min-w-0">
              <span className="font-mono tabular-nums text-[11px] text-[#E2B867] shrink-0">
                {scene.numberLabel}/07
              </span>
              <span aria-hidden="true" className="text-white/30">
                ·
              </span>
              <span className="font-serif text-sm font-semibold text-[#FBF8F1] truncate">
                {isFirst ? 'Mahakali Dairy' : scene.shortTitle}
              </span>
            </div>
            {isFirst && progress < 0.08 && (
              <button
                type="button"
                onClick={onNextChapter}
                className="inline-flex items-center gap-1 text-[11px] font-medium text-[#E2B867] hover:text-[#FBF8F1] transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>Scroll</span>
                <ArrowDown className="w-3 h-3" aria-hidden="true" />
              </button>
            )}
          </div>
        )}
      </div>

      {/* Desktop / Tablet (>=640px): full editorial storytelling card */}
      <div className="hidden sm:block pointer-events-auto rounded-xl bg-[#141812]/82 border border-[#D9A94E]/25 px-6 py-5 text-[#FBF8F1] shadow-2xl">
        <div className="flex items-center gap-2 text-xs text-[#E2B867] font-medium">
          <span className="font-mono tabular-nums">{scene.numberLabel} / 07</span>
          <span aria-hidden="true">·</span>
          <span>{scene.subtitle}</span>
        </div>

        <h1 className="font-serif text-3xl font-semibold leading-tight mt-1.5 text-[#FBF8F1]">
          {scene.title}
        </h1>

        <p className="text-sm text-[#DFD9CB] leading-relaxed mt-2">
          {scene.description}
        </p>

        {isFirst && progress < 0.08 && (
          <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between gap-4">
            <span className="text-xs text-[#CFC8B8]">
              Scroll to enter the farm gate
            </span>
            <button
              type="button"
              onClick={onNextChapter}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#E2B867] hover:text-[#FBF8F1] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>Begin Journey</span>
              <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        )}

        {isFinalProduct && (
          <div className="mt-4 pt-3.5 border-t border-white/15 space-y-3">
            <div className="flex items-center gap-2 text-xs text-[#DFD9CB]">
              <span className="font-medium text-[#FBF8F1]">{product.name}</span>
              <span aria-hidden="true">·</span>
              <span>{product.size}</span>
              <span aria-hidden="true">·</span>
              <span>Traditional Bilona</span>
            </div>
            <button
              type="button"
              onClick={onShopNow}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#C99438] hover:bg-[#DAA649] text-[#141812] text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>Shop Now</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </aside>
  );
};

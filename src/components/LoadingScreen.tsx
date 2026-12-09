import React from 'react';
import { business } from '../config/business';

interface LoadingScreenProps {
  visible: boolean;
  progressPercent: number;
  stageLabel: string;
}

export const LoadingScreen: React.FC<LoadingScreenProps> = ({
  visible,
  progressPercent,
  stageLabel,
}) => {
  if (!visible) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#141812] text-[#FBF8F1] px-6 transition-opacity duration-500"
    >
      <div className="max-w-md w-full text-center space-y-6">
        <p className="text-xs tracking-[0.22em] text-[#D9A94E] font-medium">
          {business.tagline}
        </p>
        <h1 className="font-serif text-4xl sm:text-5xl font-semibold tracking-tight text-[#FBF8F1]">
          {business.brandName}
        </h1>
        <div className="w-full h-[2px] bg-white/15 overflow-hidden rounded-full">
          <div
            className="h-full bg-[#D9A94E] transition-all duration-300"
            style={{ width: `${Math.min(100, Math.max(12, progressPercent))}%` }}
          />
        </div>
        <p className="text-xs text-[#CFC8B8]">{stageLabel}</p>
      </div>
    </div>
  );
};

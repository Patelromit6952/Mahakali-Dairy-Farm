export interface SceneChapter {
  id: string;
  index: number;
  numberLabel: string;
  shortTitle: string;
  title: string;
  subtitle: string;
  description: string;
  start: number;
  end: number;
  anchorProgress: number;
}

export const SCENE_CHAPTERS: readonly SceneChapter[] = [
  {
    id: 'entrance',
    index: 0,
    numberLabel: '01',
    shortTitle: 'Entrance',
    title: 'Welcome to Mahakali Dairy',
    subtitle: 'Traditional Indian Heritage Dairy',
    description:
      'Step onto sunlit red earth, shaded beneath ancient neem trees where pure Vedic dairy traditions live on.',
    start: 0.0,
    end: 0.14,
    anchorProgress: 0.02,
  },
  {
    id: 'herd',
    index: 1,
    numberLabel: '02',
    shortTitle: 'The Herd',
    title: 'Pasture-Raised Gir Cows & Murrah Buffaloes',
    subtitle: 'Open-Grazing Gaushala',
    description:
      'As the carved teak gate opens, meet our native Gir cows and Murrah buffaloes cared for with calm daily stewardship.',
    start: 0.14,
    end: 0.30,
    anchorProgress: 0.23,
  },
  {
    id: 'milking',
    index: 2,
    numberLabel: '03',
    shortTitle: 'Milking',
    title: 'Dawn Hand-Milking',
    subtitle: 'Raw Whole Milk Collection',
    description:
      'Fresh, untouched whole milk is gently hand-milked at sunrise directly into gleaming stainless-steel vessels.',
    start: 0.30,
    end: 0.45,
    anchorProgress: 0.38,
  },
  {
    id: 'curd',
    index: 3,
    numberLabel: '04',
    shortTitle: 'Earthen Curd',
    title: 'Slow-Set Overnight in Terracotta',
    subtitle: 'From Warm Milk to Thick Dahi',
    description:
      'Warmed over a clay chulha, cooled, cultured with natural starter, and rested overnight in porous earthen handis until dawn.',
    start: 0.45,
    end: 0.60,
    anchorProgress: 0.54,
  },
  {
    id: 'butter',
    index: 4,
    numberLabel: '05',
    shortTitle: 'Bilona Churn',
    title: 'Traditional Wooden Bilona Churning',
    subtitle: 'Curd to Hand-Churned Makkhan',
    description:
      'A carved wooden madhani spins bi-directionally by rope, gently separating velvety ivory butter from cool buttermilk.',
    start: 0.60,
    end: 0.74,
    anchorProgress: 0.67,
  },
  {
    id: 'ghee',
    index: 5,
    numberLabel: '06',
    shortTitle: 'Golden Ghee',
    title: 'Slow-Simmered Over Warm Embers',
    subtitle: 'Butter to Clarified Gold',
    description:
      'Fresh makkhan melts softly in a hammered brass kadhai, bubbling into aromatic amber ghee filtered through fine muslin.',
    start: 0.74,
    end: 0.87,
    anchorProgress: 0.81,
  },
  {
    id: 'product',
    index: 6,
    numberLabel: '07',
    shortTitle: '1 Litre Jar',
    title: 'Pure Desi Ghee',
    subtitle: 'Single-Origin · 1 Litre Glass Jar',
    description:
      'Hand-poured in small batches into a 1 Litre clear glass jar. Natural aroma, rich granular texture, straight from our farm.',
    start: 0.87,
    end: 1.0,
    anchorProgress: 0.96,
  },
];

export function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(1, Math.max(0, value));
}

export function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

export function getActiveScene(progress: number): SceneChapter {
  const p = clamp01(progress);
  for (let i = SCENE_CHAPTERS.length - 1; i >= 0; i--) {
    if (p >= SCENE_CHAPTERS[i].start) {
      return SCENE_CHAPTERS[i];
    }
  }
  return SCENE_CHAPTERS[0];
}

export function getLocalSceneProgress(progress: number, chapterIndex: number): number {
  const chapter = SCENE_CHAPTERS[chapterIndex] ?? SCENE_CHAPTERS[0];
  return clamp01((clamp01(progress) - chapter.start) / (chapter.end - chapter.start));
}

/**
 * Returns gate opening factor [0 = closed, 1 = fully swung open inward]
 */
export function getGateOpenFactor(progress: number): number {
  return smoothstep(0.10, 0.21, progress);
}

export interface AtmosphereState {
  /** 0 = bright morning/day, 1 = deep starlit night during Scene 4 curd setting */
  nightFactor: number;
  /** 0 = crisp day, 1 = warm golden sunset glow (Entrance & Final Product) */
  goldenFactor: number;
  /** Sun elevation angle in radians */
  sunElevation: number;
  /** Intensity of warm diya / hearth lights */
  hearthGlow: number;
  /** Earthen curd pot lid lift progress [0..1] in Scene 4 morning */
  curdLidLift: number;
  /** Starter spoon dip factor [0..1] early Scene 4 */
  starterDip: number;
  /** Butter separation progress [0..1] in Scene 5 */
  butterSeparation: number;
  /** Ghee melting & clarifying progress [0..1] in Scene 6 */
  gheeClarify: number;
}

export function evaluateMasterTimeline(progress: number): AtmosphereState {
  const p = clamp01(progress);

  // Night transition peaks mid Scene 4 (p = 0.525) then returns cleanly to dawn by p = 0.585
  const nightIn = smoothstep(0.47, 0.515, p);
  const nightOut = 1 - smoothstep(0.545, 0.585, p);
  const nightFactor = clamp01(nightIn * nightOut);

  // Golden hour warmth at Farm Entrance and Final Product showcase
  const entranceGold = 1 - smoothstep(0.0, 0.22, p);
  const finaleGold = smoothstep(0.84, 0.96, p);
  const duskGold = smoothstep(0.45, 0.495, p) * (1 - smoothstep(0.495, 0.53, p));
  const dawnGold = smoothstep(0.555, 0.58, p) * (1 - smoothstep(0.58, 0.63, p));
  const goldenFactor = clamp01(Math.max(entranceGold * 0.75, finaleGold * 0.9, duskGold * 0.85, dawnGold * 0.75));

  // Sun elevation drops near horizon during night transition
  const baseSunElev = 0.52 - goldenFactor * 0.22;
  const sunElevation = baseSunElev * (1 - nightFactor) - 0.18 * nightFactor;

  // Warm lamp/hearth intensity peaks during night (Scene 4) and simmering hearth (Scene 6)
  const scene6Focus = smoothstep(0.71, 0.76, p) * (1 - smoothstep(0.86, 0.91, p));
  const hearthGlow = clamp01(Math.max(nightFactor * 1.0, scene6Focus * 1.0, 0.25));

  // Scene 4 specific storytelling beats
  const starterDip = smoothstep(0.455, 0.48, p) * (1 - smoothstep(0.485, 0.505, p));
  const curdLidLift = smoothstep(0.56, 0.595, p);

  // Scene 5 butter separation
  const butterSeparation = smoothstep(0.61, 0.72, p);

  // Scene 6 ghee clarification
  const gheeClarify = smoothstep(0.75, 0.85, p);

  return {
    nightFactor,
    goldenFactor,
    sunElevation,
    hearthGlow,
    curdLidLift,
    starterDip,
    butterSeparation,
    gheeClarify,
  };
}

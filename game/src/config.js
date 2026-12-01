// Every tuning number and colour in one place. The playfield is a fixed 1280x720 logical area;
// the renderer scales it to the window, so no rule below depends on the screen size.
// Aurora Harvest: a lantern-skiff catches falling star-shards under an aurora sky.
export const FIELD = { width: 1280, height: 720, ridgeY: 664 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** Lives: lanterns in the top-right corner. */
export const LIVES = 3;

export const SKIFF = {
  width: 96,
  height: 26,
  /** Pixels per second: crosses the field in well under 2 s. */
  speed: 780,
  /** Seconds of mercy after a void hit. */
  invulnerable: 1.5,
  /** Catch line: the skiff's net reaches this far above the hull. */
  netReach: 34,
};

export const SHARD = {
  starPoints: 10,
  cometPoints: 50,
  /** Base fall speed, plus per-wave growth. */
  baseSpeed: 150,
  speedPerWave: 22,
  speedJitter: 60,
  /** Spawn gap in seconds: shrinks with the wave, never below the floor. */
  interval: 0.72,
  intervalPerWave: 0.06,
  minInterval: 0.24,
  /** Share of spawns that are void shards: grows with the wave, capped. */
  voidShare: 0.12,
  voidPerWave: 0.02,
  voidMax: 0.3,
  cometChance: 0.06,
  /** Storm orbs only from this wave on. */
  stormFromWave: 3,
  stormChance: 0.05,
  /** Wind gusts only from this wave on. */
  windFromWave: 4,
  /** The outer lanes pay double: this fraction of the field on each side. */
  edgeLane: 0.12,
};

/** Waves: catch the quota of good shards, clear the wave, face a faster sky. */
export const WAVE = {
  /** Good catches needed to clear wave `n`. */
  quota(n) {
    return 10 + n * 3;
  },
  /** Bonus for clearing wave `n`. */
  clearBonus(n) {
    return 100 * n;
  },
  /** Seconds the wave-clear banner holds the sky. */
  bannerSeconds: 2,
  max: 99,
};

/** Combo: every 5 consecutive good catches raise the multiplier by 1, capped. */
export const COMBO = { perLevel: 5, maxMultiplier: 8 };

export const PALETTE = {
  sky: '#0b1026',
  skyLow: '#131a3d',
  aurora: ['#2de1c2', '#8b5cf6', '#7cf29c'],
  ridge: '#0a0e22',
  ridgeEdge: '#1d2b52',
  star: '#67e8f9',
  starCore: '#ffffff',
  comet: '#fbbf24',
  cometTail: '#f59e0b',
  voidCore: '#0a0a12',
  voidRim: '#ef4444',
  storm: '#c084fc',
  skiff: '#f59e0b',
  skiffHull: '#7c4a12',
  lantern: '#fde68a',
  panel: '#141a33',
  text: '#eef1f5',
  muted: '#93a0c4',
  danger: '#ef4444',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'aurora-harvest.best';

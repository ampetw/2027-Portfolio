// Every tunable of the scene. The palette matches the CSS tokens in src/styles/tokens.css (as 0–1 RGB).
export type RGB = readonly [number, number, number];

export const PALETTE = {
  yellow: [0.96, 0.88, 0.42],
  mint: [0.66, 0.91, 0.54],
  turq: [0.31, 0.80, 0.77],
  coral: [0.91, 0.35, 0.24], // orange-red
  cyan: [0.36, 0.78, 0.96],
  cream: [1.0, 0.992, 0.976],
} as const satisfies Record<string, RGB>;

export const CFG = {
  rings: 62, lanes: 9,               // spheres = rings × lanes
  sphereR: 0.150,
  spring: 20, damping: 5.2,
  flow: 0.013,                       // loops per second along the tube
  burstFlow: 7.0,                    // flow multiplier while space is held
  hoverFlow: 8.0,                    // extra flow multiplier for spheres under the cursor
  cursorRadius: 1.1, cursorPush: 40,
  fov: 32 * Math.PI / 180, camDist: 13.6,
  particles: { streams: 10, perStream: 520, dust: 3200 },
} as const;

// Weighted colour tables: [share, colour]. Most spheres are cream; accents match the particle set.
type Table = ReadonlyArray<readonly [number, RGB]>;
const P = PALETTE;
export const BASE_TABLE: Table = [[0.55, P.cream], [0.12, P.cyan], [0.11, P.turq], [0.10, P.mint], [0.07, P.yellow], [0.05, P.coral]];
export const TONE_TABLE: Table = [[0.28, P.coral], [0.24, P.cyan], [0.22, P.turq], [0.14, P.mint], [0.12, P.yellow]];
export const BURST_TABLE: Table = [[0.22, P.coral], [0.22, P.yellow], [0.20, P.cyan], [0.18, P.turq], [0.18, P.mint]];

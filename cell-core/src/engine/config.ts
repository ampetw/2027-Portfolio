// Every tunable of the scene. The palette matches the CSS tokens in src/styles/tokens.css (as 0–1 RGB).
export type RGB = readonly [number, number, number];

export const PALETTE = {
  indigo: [0.475, 0.329, 0.961],
  violet: [0.718, 0.424, 0.957],
  pink: [0.957, 0.416, 0.773],
  peach: [0.55, 0.82, 0.97], // light blue (was peach; kept key so tables stay stable)
  cream: [0.988, 0.89, 0.953],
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

// Weighted colour tables: [share, colour]. Most spheres are the pale swatch; roughly one in five is permanently one
// of the darker ones. `tone` is the colour a sphere warms to when it wakes, `burst` the one it takes while Space is held.
type Table = ReadonlyArray<readonly [number, RGB]>;
const P = PALETTE;
export const BASE_TABLE: Table = [[0.80, P.cream], [0.07, P.violet], [0.06, P.indigo], [0.04, P.pink], [0.03, P.peach]];
export const TONE_TABLE: Table = [[0.42, P.peach], [0.36, P.pink], [0.22, P.violet]];
export const BURST_TABLE: Table = [[0.26, P.peach], [0.26, P.pink], [0.20, P.violet], [0.16, P.indigo], [0.12, P.cream]];

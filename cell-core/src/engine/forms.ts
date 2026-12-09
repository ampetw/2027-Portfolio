import { cross, norm, type Vec3 } from "./math";

// The formations the spheres flow along. Closed curves are resampled by arc length; the tube frame uses a fixed Z
// reference (valid while the tangent never points along Z), so there is no seam.
export interface Curve { orb?: false; P: Float32Array; N: Float32Array; B: Float32Array; M: number; len: number; tubeR: number }
export interface Orb { orb: true; radius: number; len?: undefined }
export type Form = Curve | Orb;

function buildCurve(fn: (t: number) => Vec3, tubeR: number, M = 720): Curve {
  const raw: Vec3[] = [], D = 4096; let len = 0; const cum = [0];
  for (let i = 0; i <= D; i++) raw.push(fn(i / D * Math.PI * 2));
  for (let i = 1; i <= D; i++) { len += Math.hypot(raw[i][0] - raw[i - 1][0], raw[i][1] - raw[i - 1][1], raw[i][2] - raw[i - 1][2]); cum.push(len); }
  const P = new Float32Array(M * 3), Nn = new Float32Array(M * 3), B = new Float32Array(M * 3);
  let j = 0;
  for (let i = 0; i < M; i++) {
    const s = i / M * len; while (cum[j + 1] < s) j++;
    const f = (s - cum[j]) / (cum[j + 1] - cum[j] || 1), a = raw[j], b = raw[j + 1];
    const p = [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f];
    const T = norm([b[0] - a[0], b[1] - a[1], b[2] - a[2]]);
    const n = norm(cross(T, [0, 0, 1])), bn = cross(T, n);
    P.set(p, i * 3); Nn.set(n, i * 3); B.set(bn, i * 3);
  }
  return { P, N: Nn, B, M, len, tubeR };
}

export const FORMS: readonly Form[] = [
  // 0 — heart: classic parametric heart, upright, with a soft Z lift so the lobes have depth
  buildCurve((t) => {
    const s = Math.sin(t), c = Math.cos(t);
    const x = 16 * s * s * s;
    const y = 13 * c - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
    const scale = 0.185;
    return [scale * x, scale * y, 0.42 * s];
  }, 0.48),
  // 1 — flower: five-petal polar bloom (radius stays positive so the tube never pinches shut)
  buildCurve((t) => {
    const petals = 5;
    const r = 1.55 * (1.15 + Math.cos(petals * t));
    return [r * Math.cos(t), r * Math.sin(t), 0.38 * Math.sin(petals * t)];
  }, 0.42),
];

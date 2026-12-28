/** World 1's own space: its land and shores, its colours by region, and where its models stand. */
import { BoardKit, createSpace, fbm } from '../../board/space';
import { clamp, lerp, smoothstep } from '../../scenery-kit';
import { ONE } from './web';
import { DAWN, UNFOLD } from './times';

/** Where each place's model stands (column, row). */
export const FOOT: Record<string, [number, number]> = { start: [0.35, 7.35], '1': [2.2, 7.5], '2': [2.2, 4.95], '3': [2.86, 3.72], '4': [2.95, -0.85], N: [6.05, 1.12], '5': [10.4, 2.95], '6': [12.4, 5.6], K: [10.0, -0.52], A: [0.05, 3.75], B: [0.22, -0.88], C: [10.25, 7.55] };

/** How far the front of the day runs from the Keep, and how wide it is. */
export const FRONT = { far: 18.5, wide: 3.6 };
const space = createSpace(ONE, {
  own: { /** the two lanterns by the Keep's door */ door: { n: 2 }, bridge: {}, /** Captain Tallow burns on his stand */ tallow: {}, /** the glare at the head of the stair to World 2 */ stair: { takes: UNFOLD }, keep: { first: 1.55 } },
  foot: FOOT, land: (c, r) => land(c, r), day: { from: FOOT.K, ...FRONT, takes: DAWN }, lamps: 2,
});
export const SPACE = space, { B, SLOT, st, lit, X, Z, base, roadAway, boardMat, HEADER } = space;
/** Shapes that stand on this board. */
export class Kit extends BoardKit { constructor(uv = false) { super(space, uv); } }

export const waterY = (r: number): number => base(r) - 0.2;
/** Signed distance to water: below 0 is wet. */
export function shore(c: number, r: number) {
  const mid = lerp(7.55, 7, smoothstep(r, 1.5, 5.6)) + 0.2 * Math.sin(r * 1.5), half = lerp(0.62, 1.22, smoothstep(r, 2.6, 5.6)) + smoothstep(r, 7.6, 9) * 0.3, pool = Math.hypot((c - 7.35) / 1.25, r + 0.35) - 1;
  return Math.min(Math.abs(c - mid) - half, pool) + (fbm(c * 1.3, r * 1.3) - 0.5) * 0.35;
}
/** Signed distance to the torn edge of the land: below 0 is sky. */
export function rim(c: number, r: number) {
  const w = (fbm(c * 0.9 + 20, r * 0.9) - 0.5) * 1.1, x = Math.abs(c - 7) - 6.45, y = Math.abs(r - 3.6) - 3.65, q = Math.hypot(Math.max(x, 0), Math.max(y, 0)) + Math.min(Math.max(x, y), 0) - 1.6;
  return Math.min(w - q, (Math.hypot((c - 12.9) / 1.9, (r - 9.35) / 1.2) - 1) * 1.2 + w * 0.3);
}
const swells = [[1.9, 3.75, 0.7, 0.26], [1.75, 3.0, 0.5, 0.18], [0.1, 6.9, 0.7, 0.24], [2.2, 7.1, 0.55, 0.16], [13.4, 1.0, 1.2, 0.3], [2.9, 1.1, 0.7, 0.2]];
/** Height of the ground. It lies flat under every road. */
export function land(c: number, r: number): number {
  let h = base(r) + (fbm(c * 0.8, r * 0.8 + 3) - 0.45) * 0.3; for (const [x, y, s, k] of swells) { const q = Math.hypot(c - x, r - y) / s; if (q < 1) h += k * Math.pow(1 - q * q, 0.8); }
  h = lerp(base(r), h, smoothstep(roadAway(c, r), 0.3, 0.68)); return lerp(waterY(r) - 0.35, h, smoothstep(shore(c, r), -0.3, 0.16));
}
export const REGIONS = [
  { id: '1', c: 2.3, r: 8.0, k: 1 }, { id: '2', c: 1.8, r: 5.2, k: 1 }, { id: '3', c: 4.6, r: 4.1, k: 0.82 }, { id: '4', c: 2.6, r: 0.2, k: 1.2 }, { id: 'N', c: 6.2, r: 1.7, k: 0.85 },
  { id: '5', c: 10.4, r: 3.9, k: 1 }, { id: '6', c: 13, r: 6.3, k: 1.15 }, { id: 'C', c: 9.7, r: 7.8, k: 0.75 }, { id: 'K', c: 11, r: 0.2, k: 1.35 }];
export const warp = (c: number, r: number): [number, number] => [(fbm(c * 1.7, r * 1.7) - 0.5) * 1.1, (fbm(c * 1.7 + 40, r * 1.7) - 0.5) * 1.1];
export function region(c: number, r: number) { const [wx, wy] = warp(c, r); let a = 0, da = 99; REGIONS.forEach((g, i) => { const d = Math.hypot(c + wx - g.c, r + wy - g.r) / g.k; if (d < da) { a = i; da = d; } }); return REGIONS[a].id; }

/** The Turning Bridge: its middle column, and half its length. */
export const BRIDGE = { c: 7, half: 1.62 };
export { ball, box, flat, mat, rod, tri, turn } from '../../board/space';
export { NOISE, TAIL } from '../../map-kit';
export { C, V, limb, type ColFn } from '../../scenery-kit';
export { clamp, fbm, lerp, smoothstep };

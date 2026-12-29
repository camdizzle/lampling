/** World 8's own space: one wide land of ash under a night without lamps, a black river across it, and where the models stand. */
import { BoardKit, createSpace, fbm } from '../../board/space';
import { clamp, lerp, smoothstep } from '../../scenery-kit';
import { NIGHT, OWN } from './states';
import { EIGHT } from './web';

/** Where each place's model stands (column, row). */
export const FOOT: Record<string, [number, number]> = { start: [-0.85, 8.35], T: [2.95, 7.75], N: [6.0, 7.5], H: [9, 8.3], I: [11, 8.3], J: [13, 8.3], A: [15.1, 3.6], '1': [11.1, 3.7], '2': [7.2, 3.65], F: [3.75, 3.7], S: [5.6, -0.45], K: [13.1, -0.55] };
const space = createSpace(EIGHT, {
  own: OWN, foot: FOOT, land: (c, r) => land(c, r), day: { from: [13, 0], far: 25, wide: 7, takes: NIGHT },
  // Before a lamp burns, a place is ink and cold ash, but never black: its edges keep a blue light.
  sleep: /* glsl */ `vec3 asleep(vec3 c){ float l = dot(c, vec3(0.3, 0.59, 0.11)); return mix(vec3(l), c, 0.26) * vec3(0.40, 0.50, 0.98) * 0.72 + vec3(0.007, 0.009, 0.030); }`,
  edge: 'vec3(2.2, 1.05, 0.25)', full: 'vec3(0.10, 0.055, 0.015)',
});
export const SPACE = space, { B, SLOT, st, lit, X, Z, base, roadAway, boardMat, HEADER } = space;
/** Shapes that stand on this board. */
export class Kit extends BoardKit { constructor(uv = false) { super(space, uv); } }

/** How high the river lies. */
export const RIVER = -0.34;
/** The river, from the west to where it runs out of the picture under the long bridge: column, row and half its width. */
const BED = [[-9, 6.35, 0.36], [2.6, 6.45, 0.36], [4.6, 6.85, 0.55], [6.2, 7.45, 0.88], [8.6, 8.2, 1.15], [11, 8.9, 2.75], [11.2, 11, 3.0], [11.2, 16, 3.4]] as const;
/** How far from the bank a place lies: above 0 on land, below 0 in the water. */
export function bank(c: number, r: number): number {
  let best = 99; for (let i = 1; i < BED.length; i++) { const [a, b, w] = BED[i - 1], [x, y, v] = BED[i], dx = x - a, dy = y - b, t = clamp(((c - a) * dx + (r - b) * dy) / (dx * dx + dy * dy), 0, 1); best = Math.min(best, Math.hypot(c - a - dx * t, r - b - dy * t) - lerp(w, v, t)); }
  return best + 0.07 * Math.sin(c * 2.1 + r * 0.9) + 0.05 * Math.sin(r * 3.3 - c * 1.7);
}
/** The hill with the Dark House, and the lower one the engine is taken for. */
const hill = (c: number, r: number) => 0.62 * smoothstep(Math.hypot((c - 13.1) * 0.62, (r + 0.75) * 1.05), 1.05, 0.55) + 0.5 * smoothstep(-1.6, -5, r) * fbm(c * 0.35 + 2, r * 0.4);
const feet = Object.entries(FOOT).filter(([id]) => id !== 'K').map(q => q[1]);
/** Height of the land. Flat under every road and under every model, in low dunes of ash between them. */
export function land(c: number, r: number): number {
  const e = bank(c, r), b = base(r), way = roadAway(c, r); let f = 9; for (const [x, y] of feet) f = Math.min(f, Math.hypot(c - x, r - y)); const off = smoothstep(way, 0.34, 0.9) * smoothstep(f, 0.8, 1.3);
  if (e < 0.3 && Math.abs(r - 9) < 0.13 && c > 6.5 && c < 15) return b; // under the planks of the long bridge runs a narrow wall
  return lerp(RIVER - 0.30, b + off * 0.36 * Math.max(0, fbm(c * 0.55 + 3, r * 0.75) - 0.25) + hill(c, r) * smoothstep(way, 0.4, 0.85), Math.pow(clamp((e + 0.02) / 0.26, 0, 1), 0.6));
}
/** What lies round each place. */
export const REGIONS = [{ id: 'T', c: 2.9, r: 8.2, k: 1.25 }, { id: 'N', c: 5.6, r: 9.0, k: 0.95 }, { id: 'H', c: 8.2, r: 9.4, k: 0.5 }, { id: 'I', c: 11, r: 9, k: 0.2 }, { id: 'J', c: 14.6, r: 9.2, k: 0.8 }, { id: 'A', c: 15.1, r: 4.1, k: 1.35 }, { id: '1', c: 11.1, r: 4.3, k: 1.4 }, { id: '2', c: 7.2, r: 4.2, k: 1.4 }, { id: 'F', c: 3.4, r: 4.2, k: 1.35 }, { id: 'S', c: 5.7, r: 0.1, k: 1.6 }, { id: 'K', c: 13.1, r: 0.0, k: 1.5 }];

export { ball, box, flat, mat, rod, tri, turn } from '../../board/space';
export { NOISE, TAIL } from '../../map-kit';
export { C, V, limb, type ColFn } from '../../scenery-kit';
export { clamp, fbm, lerp, smoothstep };

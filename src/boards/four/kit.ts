/** World 4's own space: a leaf as big as a country, its ribs, and where its models stand. */
import { BoardKit, createSpace, fbm } from '../../board/space';
import { clamp, lerp, smoothstep } from '../../scenery-kit';
import { DAWN, OWN } from './states';
import { FOUR } from './web';

/** Where each place's model stands (column, row). */
export const FOOT: Record<string, [number, number]> = { start: [0.1, 3.98], '1': [2.75, 3.95], '2': [4.7, 6.75], '3': [7.25, 6.9], D: [4.75, 1.72], A: [1.9, 1.85], '4': [11.45, 3.86], B: [13.55, 6.8], '5': [14.75, 3.7], M: [14.0, 0.75], '6': [11.4, 0.62], K: [8.75, -0.28] };
const space = createSpace(FOUR, {
  own: OWN, foot: FOOT, land: (c, r) => land(c, r), day: { from: [8, -1.6], far: 15.5, wide: 4.2, takes: DAWN }, lamps: 2,
  // Nobody is asleep in this garden, it only lies in the shade of his hat: cool and green, not blue and dark.
  sleep: /* glsl */ `vec3 asleep(vec3 c){ float l = dot(c, vec3(0.3, 0.59, 0.11)); return mix(vec3(l), c, 0.42) * vec3(0.46, 0.74, 0.78) * 0.72 + vec3(0.002, 0.012, 0.018); }`,
  edge: 'vec3(1.5, 1.25, 0.35)', full: 'vec3(0.07, 0.055, 0.0)',
});
export const SPACE = space, { B, SLOT, st, lit, X, Z, base, roadAway, boardMat, HEADER } = space;
/** Shapes that stand on this board. */
export class Kit extends BoardKit { constructor(uv = false) { super(space, uv); } }

/** The leaf: its middle row, its half width at a column, and how far inside its edge a place lies (below 0 is water). */
export const MID = 4.72, WEST = -0.95, EAST = 17.35;
export function half(c: number) {
  const t = (c - 7.9) / (c < 7.9 ? 7.9 - WEST : EAST - 7.9), k = Math.max(0, 1 - Math.pow(Math.min(1, Math.abs(t)), c < 7.9 ? 2.5 : 2.0)); return 5.75 * Math.pow(k, c < 7.9 ? 0.6 : 0.78);
}
export const rim = (c: number, r: number) => half(c) * (1 + 0.035 * Math.sin(c * 2.3 + (r > MID ? 1.7 : 0))) - Math.abs(r - MID) - 1.5 * Math.max(0, WEST - c, c - EAST);
/** How near a side rib is, 0 on it; they leave the middle one in turn and bend towards the tip. */
export function rib(c: number, r: number) { const d = Math.abs(r - 5), u = (c - 0.42 * d - 0.055 * d * d + (r > 5 ? 0.95 : 0)) / 1.9; return Math.abs(u - Math.round(u)) * 1.9 / 1.12; }
/** Height of the leaf. Flat under every road, dished between its ribs, turned up at its edge. */
export function land(c: number, r: number): number {
  const e = rim(c, r), b = base(r), mid = Math.exp(-(((r - 5) / 0.3) ** 2)) * 0.06, dish = -0.02 + 0.13 * smoothstep(rib(c, r), 0, 0.5) * smoothstep(Math.abs(r - 5), 0.2, 1.1) + 0.07 * (fbm(c * 0.9, r * 0.9) - 0.5);
  const up = 0.42 * smoothstep(e, 0.75, 0.05) * (0.55 + 0.45 * Math.sin(c * 1.13 + r)); return b + lerp(0, dish + mid * 0 + up * (r > 7 ? 0.35 : 1), smoothstep(roadAway(c, r), 0.3, 0.7));
}
/** What each place has made of the leaf round it. */
export const REGIONS = [{ id: '1', c: 2.75, r: 4.6, k: 1.25 }, { id: '2', c: 4.3, r: 7.3, k: 1.3 }, { id: '3', c: 7.7, r: 7.4, k: 1.15 }, { id: 'D', c: 4.8, r: 2.3, k: 1.2 }, { id: 'A', c: 1.9, r: 2.3, k: 0.85 }, { id: '4', c: 11.3, r: 4.4, k: 1.25 }, { id: 'B', c: 13.4, r: 7.3, k: 0.95 }, { id: '5', c: 14.5, r: 4.4, k: 1.2 }, { id: 'M', c: 14.0, r: 1.4, k: 1.1 }, { id: '6', c: 11.3, r: 1.25, k: 1.2 }, { id: 'K', c: 8.3, r: 0.35, k: 1.2 }];

export { ball, box, flat, mat, rod, tri, turn } from '../../board/space';
export { NOISE, TAIL } from '../../map-kit';
export { C, V, limb, type ColFn } from '../../scenery-kit';
export { clamp, fbm, lerp, smoothstep };

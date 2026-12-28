/** World 5's own space: a quilt with a hem, clouds above it, and where its models stand. */
import { BoardKit, createSpace, fbm } from '../../board/space';
import { clamp, lerp, smoothstep } from '../../scenery-kit';
import { DAWN, OWN } from './states';
import { FIVE } from './web';

/** Where each place's model stands (column, row). */
export const FOOT: Record<string, [number, number]> = { start: [-0.35, 7.7], '1': [1.55, 7.55], '2': [5.35, 6.05], '3': [8.35, 5.95], D: [8.55, 7.95], A: [11.35, 6.05], T: [13.55, 7.75], '4': [15.5, 2.75], '5': [10.95, 2.85], '6': [8.35, 2.95], '7': [5.55, 2.95], C: [1.75, 3.0], B: [0.1, 2.85], '8': [3.35, -0.3], '9': [6.5, -0.3], K: [9.75, -0.7] };
const space = createSpace(FIVE, {
  own: OWN, foot: FOOT, land: (c, r) => land(c, r), day: { from: [9.7, -1.5], far: 19, wide: 5, takes: DAWN }, lamps: 2,
  // Before a lamp burns, a place is damp linen: pale, blue and a little sad.
  sleep: /* glsl */ `vec3 asleep(vec3 c){ float l = dot(c, vec3(0.3, 0.59, 0.11)); return mix(vec3(l), c, 0.34) * vec3(0.50, 0.60, 0.98) * 0.72 + vec3(0.006, 0.010, 0.028); }`,
  edge: 'vec3(1.7, 1.1, 0.42)', full: 'vec3(0.075, 0.045, 0.01)',
});
export const SPACE = space, { B, SLOT, st, lit, X, Z, base, roadAway, boardMat, HEADER } = space;
/** Shapes that stand on this board. */
export class Kit extends BoardKit { constructor(uv = false) { super(space, uv); } }

/** The quilt ends here, to the north. */
export const HEM = 5.15;
const wave = (c: number) => HEM + /* the corner that was cut out, where the thread goes up */ 2.45 * smoothstep(c, 14.15, 14.75) + 0.16 * Math.sin(c * 1.1) + 0.1 * Math.sin(c * 2.7 + 1);
/** How far inside the quilt a place lies; below 0 there is only air. */
export const quilt = (c: number, r: number) => Math.min(r - wave(c), 10.35 + 0.12 * Math.sin(c * 1.6) - r, c + 1.55 + 0.12 * Math.sin(r * 2.1), 16.95 + 0.12 * Math.sin(r * 1.7) - c);
/** The clouds, each a heap of round ones: column, row, radius. */
export const PUFFS: [number, number, number][] = [[15.2, 3.6, 1.35], [14.0, 3.9, 0.95], [16.2, 3.3, 0.8], [12.6, 3.5, 1.35], [11.3, 3.8, 1.0], [9.5, 3.5, 1.4], [8.1, 3.9, 0.95], [6.5, 3.5, 1.4], [5.0, 3.9, 1.0], [3.7, 3.5, 1.45], [2.2, 3.9, 0.9], [0.4, 3.6, 1.3], [-0.6, 3.3, 0.85], [3.0, 2.2, 0.85], [3.1, 0.6, 1.4], [2.0, 0.3, 0.95], [4.6, 0.75, 0.95], [6.0, 0.8, 0.95], [7.4, 0.5, 1.4], [9.0, 0.8, 0.95], [9.6, 0.2, 1.45], [11.0, 0.55, 1.4], [12.2, 0.75, 0.9]];
export function cloud(c: number, r: number) { let m = -9; for (const [x, y, q] of PUFFS) m = Math.max(m, q - Math.hypot(c - x, (r - y) * 1.04)); return m + 0.05 * Math.sin(c * 5 + r * 3); }
export const rim = (c: number, r: number) => Math.max(quilt(c, r), cloud(c, r));
export const upThere = (r: number) => r < HEM - 0.1;
/** Height of the land. Flat under every road; the quilt is padded, the clouds are round. */
export function land(c: number, r: number): number {
  const off = smoothstep(roadAway(c, r), 0.32, 0.8), b = base(r); if (!upThere(r)) { const e = quilt(c, r), pad = 0.09 * Math.sqrt(Math.abs(Math.sin(c * 1.571) * Math.sin(r * 1.571))); return b + off * (pad - 0.03 + 0.1 * (fbm(c * 0.5, r * 0.5) - 0.5)) - 0.3 * Math.pow(1 - clamp(e / 0.35, 0, 1), 2); }
  const e = cloud(c, r), t = 1 - clamp(e / 0.75, 0, 1); let h = 0; for (const [x, y, q] of PUFFS) { const d = Math.hypot(c - x, r - y) / q; if (d < 1) h = Math.max(h, Math.sqrt(1 - d * d) * q * 0.26); } return b + off * h - 0.62 * smoothstep(roadAway(c, r), 0.04, 0.4) * (1 - Math.sqrt(Math.max(0, 1 - t * t)));
}
/** What cloth each place is cut from. */
export const REGIONS = [{ id: '1', c: 1.9, r: 8.3, k: 1.25 }, { id: '2', c: 4.7, r: 6.5, k: 1.15 }, { id: '3', c: 7.8, r: 6.5, k: 1.25 }, { id: 'D', c: 9.1, r: 8.5, k: 1.1 }, { id: 'A', c: 11.0, r: 6.6, k: 1.0 }, { id: 'T', c: 14.1, r: 8.3, k: 1.4 }, { id: '4', c: 15.3, r: 3.4, k: 1.3 }, { id: '5', c: 12.3, r: 3.4, k: 1.3 }, { id: '6', c: 9.3, r: 3.4, k: 1.3 }, { id: '7', c: 6.3, r: 3.4, k: 1.3 }, { id: 'C', c: 3.6, r: 3.4, k: 1.3 }, { id: 'B', c: 0.2, r: 3.5, k: 1.2 }, { id: '8', c: 3.2, r: 0.5, k: 1.3 }, { id: '9', c: 7.4, r: 0.5, k: 1.3 }, { id: 'K', c: 10.4, r: 0.3, k: 1.7 }];

export { ball, box, flat, mat, rod, tri, turn } from '../../board/space';
export { NOISE, TAIL } from '../../map-kit';
export { C, V, limb, type ColFn } from '../../scenery-kit';
export { clamp, fbm, lerp, smoothstep };

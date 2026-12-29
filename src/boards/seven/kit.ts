/** World 7's own space: islands in an evening sea, and where their models stand. */
import { BoardKit, createSpace, fbm } from '../../board/space';
import { clamp, lerp, smoothstep } from '../../scenery-kit';
import { DAWN, OWN } from './states';
import { SEVEN } from './web';

/** Where each place's model stands (column, row). */
export const FOOT: Record<string, [number, number]> = { start: [-0.75, 8.0], '1': [0.95, 7.65], '2': [1.95, 4.65], A: [-0.2, 4.75], '3': [5.2, 7.7], '4': [8.15, 7.7], '5': [10.95, 7.7], P: [13.05, 7.7], W: [16.0, 5.75], '6': [9.5, 4.95], B: [6.2, 4.75], '7': [10.85, 2.7], '8': [13.65, 2.55], '9': [12.35, -0.4], F: [9.0, -0.45], Q: [6.15, -0.4], K: [1.0, -0.55] };
const space = createSpace(SEVEN, {
  own: OWN, foot: FOOT, land: (c, r) => land(c, r), day: { from: [1.0, -0.6], far: 25, wide: 7, takes: DAWN }, lamps: 2,
  // Before a lamp burns, a place lies in the shade of the evening: violet, and out of breath.
  sleep: /* glsl */ `vec3 asleep(vec3 c){ float l = dot(c, vec3(0.3, 0.59, 0.11)); return mix(vec3(l), c, 0.34) * vec3(0.52, 0.42, 0.86) * 0.80 + vec3(0.010, 0.004, 0.030); }`,
  edge: 'vec3(2.0, 1.15, 0.35)', full: 'vec3(0.10, 0.055, 0.015)',
});
export const SPACE = space, { B, SLOT, st, lit, X, Z, base, roadAway, boardMat, HEADER } = space;
/** Shapes that stand on this board. */
export class Kit extends BoardKit { constructor(uv = false) { super(space, uv); } }

/** How high the sea lies. */
export const LAKE = -0.40;
/** The great organ, that stands in the sea by itself and hears all the others. */
export const ORGAN: [number, number] = [3.75, 3.35];
const walks = SEVEN.roads.filter(r => !r.bare).flatMap(r => { const c = SEVEN.cells(r); return c.slice(1).map((q, i) => [c[i][0], c[i][1], q[0], q[1], 0.80] as const); });
const plots = [...Object.entries(FOOT).map(([id, [c, r]]) => [c, r + (id === 'K' ? 0.9 : 0.15), c, r + 0.15, id === 'start' ? 0.62 : id === '4' || id === '5' || id === '6' || id === 'F' ? 1.0 : id === 'K' ? 0.0 : 1.06] as const), ...SEVEN.nodes.map(n => [n.x, n.y, n.x, n.y + 0.3, 0.80] as const), [ORGAN[0] - 0.75, ORGAN[1] + 0.05, ORGAN[0] + 0.75, ORGAN[1] + 0.05, 0.80] as const, [7.0, 5.1, 8.4, 5.1, 0.8] as const, [14.2, 2.2, 14.6, 2.4, 0.9] as const];
const parts = [...walks, ...plots].filter(p => p[4] > 0);
/** How far inside the shore of an island a place lies; below 0 is the sea. */
export function rim(c: number, r: number): number {
  let best = -9; for (const [a, b, x, y, w] of parts) { const dx = x - a, dy = y - b, q = dx * dx + dy * dy, t = q ? clamp(((c - a) * dx + (r - b) * dy) / q, 0, 1) : 0, d = w - Math.hypot(c - a - dx * t, r - b - dy * t), k = clamp(0.5 + (d - best) / 0.7, 0, 1); best = best < -3 ? Math.max(best, d) : lerp(best, d, k) + 0.35 * k * (1 - k); }
  return best + 0.05 * Math.sin(c * 2.3 + r * 1.1) + 0.04 * Math.sin(r * 3.7 - c * 1.9);
}
const feet = Object.values(FOOT);
/** Height of the land. Flat under every road and under every model, a little round between them. */
export function land(c: number, r: number): number {
  const e = rim(c, r), b = base(r); let f = 9; for (const [x, y] of feet) f = Math.min(f, Math.hypot(c - x, r - y)); const off = smoothstep(roadAway(c, r), 0.34, 0.9) * smoothstep(f, 0.7, 1.2);
  return lerp(LAKE - 0.34, b + 0.03 * smoothstep(roadAway(c, r), 0.2, 0.5) + off * 0.35 * Math.max(0, fbm(c * 0.7 + 3, r * 0.7) - 0.2), Math.pow(clamp((e + 0.05) / 0.32, 0, 1), 0.5));
}
/** What lies round each place. */
export const REGIONS = [{ id: '1', c: 1.0, r: 8.1, k: 1.05 }, { id: '2', c: 2.0, r: 5.1, k: 1.05 }, { id: 'A', c: -0.2, r: 5.2, k: 0.95 }, { id: '3', c: 5.2, r: 8.1, k: 1.1 }, { id: '4', c: 8.15, r: 8.1, k: 1.1 }, { id: '5', c: 10.9, r: 8.1, k: 1.0 }, { id: 'P', c: 13.1, r: 8.1, k: 1.05 }, { id: 'W', c: 15.8, r: 6.1, k: 1.1 }, { id: '6', c: 9.2, r: 5.2, k: 1.1 }, { id: 'B', c: 6.2, r: 5.2, k: 1.0 }, { id: '7', c: 10.9, r: 3.1, k: 1.15 }, { id: '8', c: 14.0, r: 2.8, k: 1.2 }, { id: '9', c: 12.3, r: 0.1, k: 1.1 }, { id: 'F', c: 9.0, r: 0.05, k: 1.1 }, { id: 'Q', c: 6.1, r: 0.1, k: 1.1 }, { id: 'K', c: 1.0, r: 1.0, k: 0.8 }];
/** Whose land it is. */
export const whose = (c: number, r: number) => { let b = 0, d = 99; REGIONS.forEach((g, j) => { const q = Math.hypot(c - g.c, r - g.r) - g.k; if (q < d) { d = q; b = j; } }); return REGIONS[b].id; };

export { ball, box, flat, mat, rod, tri, turn } from '../../board/space';
export { NOISE, TAIL } from '../../map-kit';
export { C, V, limb, type ColFn } from '../../scenery-kit';
export { clamp, fbm, lerp, smoothstep };

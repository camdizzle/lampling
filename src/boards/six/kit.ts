/** World 6's own space: an island under snow, and where its models stand. */
import { BoardKit, createSpace, fbm } from '../../board/space';
import { clamp, lerp, smoothstep } from '../../scenery-kit';
import { DAWN, OWN } from './states';
import { SIX } from './web';

/** Where each place's model stands (column, row). */
export const FOOT: Record<string, [number, number]> = { start: [-0.55, 7.85], '1': [1.55, 7.6], '2': [4.6, 7.75], '3': [7.75, 7.75], D: [10.2, 7.55], A: [12.35, 6.85], '4': [14.05, 7.35], '5': [15.35, 3.75], '6': [11.9, 3.7], '7': [8.3, 3.55], C: [4.55, 3.65], B: [2.75, 6.85], '8': [1.65, 3.7], '9': [2.5, -0.35], '10': [6.0, -0.4], W: [9.75, -0.4], K: [13.45, -0.55] };
const space = createSpace(SIX, {
  own: OWN, foot: FOOT, land: (c, r) => land(c, r), day: { from: [13.4, -1.2], far: 24, wide: 6, takes: DAWN }, lamps: 2,
  // Before a lamp burns, a place lies in moonlight: blue, and as quiet as snow makes things.
  sleep: /* glsl */ `vec3 asleep(vec3 c){ float l = dot(c, vec3(0.3, 0.59, 0.11)); return mix(vec3(l), c, 0.36) * vec3(0.34, 0.46, 0.92) * 0.74 + vec3(0.004, 0.009, 0.034); }`,
  edge: 'vec3(1.8, 1.0, 0.36)', full: 'vec3(0.07, 0.045, 0.01)',
});
export const SPACE = space, { B, SLOT, st, lit, X, Z, base, roadAway, boardMat, HEADER } = space;
/** Shapes that stand on this board. */
export class Kit extends BoardKit { constructor(uv = false) { super(space, uv); } }

/** How high the ice of the lake lies. */
export const LAKE = -0.42;
/** How far inside the shore a place lies; below 0 is the lake. */
export function rim(c: number, r: number): number {
  const n = 0.16 * Math.sin(c * 1.3 + r * 0.6) + 0.10 * Math.sin(c * 2.9 - r * 1.7 + 1) + 0.07 * Math.sin(r * 4.1 + c), x = Math.max(-1.75 - c, c - 16.75, 0), y = Math.max(-1.75 - r, r - 10.45, 0), m = Math.min(c + 1.75, 16.75 - c, r + 1.75, 10.45 - r);
  // The corners are round, and in the north-east the lake comes right up to the sledge.
  const k = 2.1, u = Math.max(k - Math.min(c + 1.75, 16.75 - c), 0), v = Math.max(k - Math.min(r + 1.75, 10.45 - r), 0), e = x || y ? -Math.hypot(x, y) : u && v ? k - Math.hypot(u, v) : m;
  return Math.min(e + n, Math.hypot((c - 17.1) * 0.95, r - 0.9) - 1.45);
}
const hills = (c: number, r: number) => { const q = fbm(c * 0.45 + 3, r * 0.45), b = Math.max(0, q - 0.36) * 1.7; return b + 0.10 * fbm(c * 1.7, r * 1.7); };
const feet = Object.values(FOOT);
/** Height of the land. Flat under every road and under every model; drifts between them. */
export function land(c: number, r: number): number {
  const e = rim(c, r), b = base(r); let f = 9; for (const [x, y] of feet) f = Math.min(f, Math.hypot(c - x, r - y)); const off = smoothstep(roadAway(c, r), 0.34, 1.0) * smoothstep(f, 0.75, 1.5);
  return lerp(LAKE - 0.12, b + 0.035 * smoothstep(roadAway(c, r), 0.2, 0.5) + off * hills(c, r) * (r < 0 ? 1.3 : 1), Math.sqrt(clamp(e / 0.42, 0, 1)));
}
/** What lies round each place. */
export const REGIONS = [{ id: '1', c: 1.75, r: 7.8, k: 1.05 }, { id: '2', c: 4.75, r: 8.2, k: 1.15 }, { id: '3', c: 7.8, r: 8.2, k: 1.15 }, { id: 'D', c: 10.4, r: 8.1, k: 1.0 }, { id: 'A', c: 12.1, r: 6.95, k: 0.8 }, { id: '4', c: 14.3, r: 7.9, k: 1.25 }, { id: '5', c: 15.2, r: 4.2, k: 1.1 }, { id: '6', c: 11.95, r: 4.0, k: 1.2 }, { id: '7', c: 8.25, r: 4.0, k: 1.25 }, { id: 'C', c: 4.5, r: 4.1, k: 1.1 }, { id: 'B', c: 3.05, r: 6.9, k: 0.8 }, { id: '8', c: 1.3, r: 4.15, k: 1.2 }, { id: '9', c: 2.4, r: 0.15, k: 1.2 }, { id: '10', c: 6.0, r: 0.15, k: 1.2 }, { id: 'W', c: 9.85, r: 0.15, k: 1.2 }, { id: 'K', c: 13.6, r: 0.0, k: 1.45 }];
/** Whose land it is. */
export const whose = (c: number, r: number) => { let b = 0, d = 99; REGIONS.forEach((g, j) => { const q = Math.hypot(c - g.c, r - g.r) - g.k; if (q < d) { d = q; b = j; } }); return REGIONS[b].id; };

export { ball, box, flat, mat, rod, tri, turn } from '../../board/space';
export { NOISE, TAIL } from '../../map-kit';
export { C, V, limb, type ColFn } from '../../scenery-kit';
export { clamp, fbm, lerp, smoothstep };

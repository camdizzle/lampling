/**
 * World 3's own space: some twenty islands laid out in a spiral, a sea that lies at one of two heights between them, the round pools of First Morning that every lit place spills, and the paint everything there is made of.
 * The rule of the whole picture: the land knows nothing of the sea, but whatever is painted asks how high the sea stands where it is (`seaLv`), takes its tint below, its glow just above, and the pearl line between.
 */
import * as THREE from 'three';
import { NOISE, TAIL } from '../../map-kit';
import { BoardKit, V, createSpace, fbm, mat, type RGB } from '../../board/space';
import { C, clamp, lerp, limb, smoothstep, type ColFn } from '../../scenery-kit';
import { OWN } from './states';
import { THREE as WEB } from './web';

// ------------------------------------------------------------------ where things stand
/** Where each place's model stands (column, row): docs/world3/plan.md 4.8, moved a little where the real picture asked for it. */
export const FOOT: Record<string, [number, number]> = { start: [0.95, 9.2], '1': [2.85, 9.3], '2': [8.35, 10.15], '3': [13.95, 9.25], D: [17.85, 5.4], '4': [14.8, 3.25], '5': [15.6, -0.5], '6': [10.25, 0.4], '7': [1.3, 0.4], '8': [6.15, 2.8], M: [0.0, 3.3], '9': [11.33, 5.15], K: [9, 3.3], T: [7.95, 7.35], P: [1.3, 7.5] };
/** The three places of the ferry and of Nana Fathom, and where the empty bed lies before the sea fetches it. */
export const BERTHS: [number, number][] = [[11.0, 9.35], [8.75, 2.15], [9.5, 7.1]], NANA: [number, number][] = [[5.0, -0.7], [18.75, 2.5], [10.9, 9.45]], BED: [number, number] = [6.55, 10.2];

/** The heights of the sea, counted from the ground under the roads: the board leans a little towards us, and the sea leans with it. */
export const HIGH = -0.12, LOW = -0.80;
/** Islands: chains of round patches (column, row, half width). Between them is water; roads cross it on arches. */
export const ISLES: [number, number, number][][] = [
  /* the first hill */ [[0.95, 9.45, 0.62], [1.05, 10.0, 0.66], [1.15, 10.7, 0.5]], /* the town */ [[2.75, 9.5, 0.78], [3.5, 9.6, 0.72], [4.05, 10.15, 0.68], [4.0, 10.95, 0.6], [3.2, 11.0, 0.62], [2.45, 10.75, 0.62]], /* its boatyard */ [[5.35, 11.25, 0.56], [5.85, 11.25, 0.5]],
  /* the shore of beds */ [[6.95, 11.15, 0.66], [7.7, 11.15, 0.72], [8.6, 11.0, 0.56]], /* nets */ [[9.95, 11.15, 0.54], [10.75, 11.2, 0.54]], /* the meadow of the ferry */ [[12.35, 11.2, 0.56], [13.0, 10.6, 0.82], [13.9, 10.7, 0.72], [14.2, 10.2, 0.5]],
  /* the last houses */ [[16.1, 10.35, 0.56], [17.0, 10.5, 0.72], [17.65, 9.9, 0.74], [17.45, 8.8, 0.58]], /* Mr. Wend's */ [[17.05, 7.1, 0.46], [17.35, 6.3, 0.78], [17.85, 5.55, 0.78], [17.05, 5.0, 0.48]], /* where stones and beds begin */ [[17.05, 4.0, 0.6]],
  /* the ridge */ [[14.0, 4.05, 0.58], [14.2, 3.3, 0.6], [14.9, 3.15, 0.66]], /* the copse */ [[13.85, 2.0, 0.5], [13.1, 2.15, 0.62], [12.7, 1.75, 0.42]], /* the orchard */ [[14.3, 0.0, 0.52], [14.9, 0.1, 0.72], [15.45, -0.6, 0.66]], /* a rock with a lamp */ [[12.6, -0.1, 0.46]],
  /* the needle */ [[11.1, 0.05, 0.48], [10.95, 1.0, 0.68], [10.25, 0.6, 0.66], [11.05, 1.95, 0.48]], /* */ [[8.6, 0.8, 0.56], [9.1, 0.65, 0.54]], /* where the roads part */ [[7.0, 0.9, 0.68], [6.35, 0.55, 0.66]], /* */ [[4.6, 0.75, 0.6], [4.05, 0.7, 0.54]],
  /* the market */ [[2.95, 1.0, 0.44], [2.0, 0.95, 0.76], [1.2, 0.7, 0.82], [2.0, 1.85, 0.44]], /* the laundry */ [[2.05, 3.1, 0.46], [2.15, 4.0, 0.68], [2.95, 3.7, 0.62], [2.05, 4.9, 0.46]], /* */ [[0.0, 4.05, 0.56]],
  /* the bay in the west */ [[2.05, 6.1, 0.54], [3.0, 6.1, 0.74], [3.9, 6.15, 0.58]], /* the foot of the stairs */ [[5.9, 6.05, 0.54], [6.95, 5.95, 0.70], [7.95, 6.1, 0.56]], /* the gorge */ [[7.0, 3.0, 0.62], [6.3, 2.85, 0.72], [5.6, 2.9, 0.5], [7.0, 4.0, 0.46]],
  /* the terraces */ [[10.2, 6.1, 0.52], [11.2, 5.8, 0.80], [12.05, 6.1, 0.76]], /* the seat */ [[9.0, 3.55, 1.1]], /* the loft */ [[7.95, 7.35, 0.44], [7.05, 7.92, 0.40]], /* a landing beside the hill; the hill itself stands on no rock, and only the low sea shows on what */ [[2.12, 8.06, 0.34]],
];
/** Ground that lies bare only when the sea is low: sandbars along the lane, by the shores, under what floats. Column, row, half length, half width, how far turned. */
export const SHOALS: [number, number, number, number, number][] = [
  [8.6, 10.0, 0.95, 0.30, 0.15], [6.5, 10.15, 0.42, 0.30, 0], [11.0, 9.35, 1.15, 0.34, 0.04], [13.95, 9.25, 0.62, 0.42, 0], [10.0, 8.75, 0.8, 0.13, 0.12], [13.0, 8.6, 1.0, 0.15, -0.06], [5.2, 9.1, 0.9, 0.17, -0.1], [4.9, 7.5, 0.9, 0.14, 0.08], [11.8, 7.25, 1.1, 0.16, -0.1], [15.6, 8.9, 0.6, 0.15, -0.4],
  [14.0, 6.0, 0.24, 0.85, 0.12], [15.75, 5.1, 0.5, 0.16, 0.5], [15.7, 1.6, 0.9, 0.17, 0.15], [10.3, 2.75, 0.5, 0.14, -0.5], [5.1, 4.4, 0.8, 0.17, 0.35], [3.9, 2.5, 0.95, 0.17, -0.15], [4.6, 3.4, 0.16, 0.55, 0.2], [9.7, 5.05, 0.75, 0.13, 0.1], [12.6, 3.3, 0.16, 0.6, -0.15], [0.9, 5.7, 0.2, 0.6, 0.15], [8.75, 2.15, 0.62, 0.20, 0.1], [5.0, -0.5, 0.8, 0.3, 0], [1.35, 7.6, 1.15, 0.85, 0.1],
];
const seg = (c: number, r: number, a: [number, number, number], b: [number, number, number]) => { const dx = b[0] - a[0], dy = b[1] - a[1], t = clamp(((c - a[0]) * dx + (r - a[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1); return lerp(a[2], b[2], t) - Math.hypot(c - a[0] - dx * t, r - a[1] - dy * t); };
const BOUNDS = ISLES.map(isle => [Math.min(...isle.map(p => p[0] - p[2])), Math.max(...isle.map(p => p[0] + p[2])), Math.min(...isle.map(p => p[1] - p[2])), Math.max(...isle.map(p => p[1] + p[2]))]);
/** How far inside the shore of the high sea; below 0 is water. */
export function shore(c: number, r: number) {
  let m = -9; for (let n = 0; n < ISLES.length; n++) { const isle = ISLES[n], b = BOUNDS[n]; let d = -9; if (Math.hypot(Math.max(0, b[0] - c, c - b[1]), Math.max(0, b[2] - r, r - b[3])) > 2.7) continue; if (isle.length === 1) d = seg(c, r, isle[0], isle[0]); for (let i = 1; i < isle.length; i++) { const e = seg(c, r, isle[i - 1], isle[i]), k = 0.12, h = clamp(0.5 + 0.5 * (e - d) / k, 0, 1); d = d < -8 ? e : lerp(d, e, h) + k * h * (1 - h); } m = Math.max(m, d); }
  if (m < -2.6) return m; return m + (fbm(c * 1.5 + 3, r * 1.5 + 1) - 0.5) * 0.20 + (fbm(c * 4.3, r * 4.3 + 7) - 0.5) * 0.09;
}
/** How far a sandbar rises there, 0 to 1. */
export const shoal = (c: number, r: number) => { let m = 0; for (const [x, y, a, b, w] of SHOALS) { const dx = c - x, dy = r - y; if (Math.abs(dx) > 1.6 || Math.abs(dy) > 1.6) continue; const cs = Math.cos(w), sn = Math.sin(w), u = (dx * cs + dy * sn) / a, v = (dy * cs - dx * sn + 0.12 * Math.sin(u * 2.6)) / b; m = Math.max(m, 1 - Math.hypot(u, v)); } return m <= 0 ? 0 : clamp(m * 1.7 + (fbm(c * 3, r * 3) - 0.5) * 0.35, 0, 1); };

/** The last night does not fade: the beam of her lamp wipes it off the board, once round, and behind it is day. `A0` is where the beam begins (0 east, a quarter turn is south, towards us), and `turn` how far it goes until all is lit. Further out the day comes a little later, so that its edge bends like the arm of a spiral. */
export const SWEEP = { from: 2.45, lag: 0.085, wide: 0.62, turn: 6.2832 + 1.15 + 0.62, takes: 4.2, glsl: '' };
SWEEP.glsl = /* glsl */ `vec2 q = w - FROM; float r = min(12.5, length(q)) * ${SWEEP.lag}, a = mod(atan(q.y, q.x) - ${SWEEP.from.toFixed(3)}, 6.28318), g = uDay * ${SWEEP.turn.toFixed(3)} - r, d = max(clamp((g - a) / ${SWEEP.wide.toFixed(2)}, 0.0, 1.0), smoothstep(5.75, 6.28318, a) * smoothstep(0.0, 0.7, g)); return d * d * (3.0 - 2.0 * d);`;
const space = createSpace(WEB, { own: OWN, foot: FOOT, /* what one can stand on: the ground, and where a road crosses water the deck of its arches */ land: (c: number, r: number): number => (roadAway(c, r) < 0.24 ? base(r) - 0.018 : land(c, r)), day: { from: [9, 3.3], far: 17, wide: 3.2, takes: SWEEP.takes, front: SWEEP.glsl }, lamps: 3 });
export const { B, SLOT, st, lit, X, Z, base, row, roadAway } = space;
/** Nearness of any stop or road, bare ones too: there the ground stays flat. */
const near = (c: number, r: number, away: number) => { let m = away; for (const n of WEB.nodes) m = Math.min(m, Math.max(0, Math.hypot(n.x - c, n.y - r) - 0.25)); return m; };
/** How high the hills are, by island (its first patch), where no road is. */
const HILLS = [0.26, 0.42, 0.05, 0.05, 0.10, 0.26, 0.24, 0.10, 0, 0.55, 0.25, 0.22, 0.30, 0.45, 0.15, 0.18, 0.20, 0.08, 0.12, 0, 0.26, 0.05, 0.40, 0.10, 0, 0, 0.35];
/** Height of the ground: flat under roads, falling to the shore, then the skirt that only the low sea shows. */
export function land(c: number, r: number, d = shore(c, r), away?: number): number {
  const b = base(r), n = d < -1 ? 0 : fbm(c * 2.2 + 9, r * 2.2) - 0.5; let y = b - 0.018;
  if (d < 0.10) { const o = 0.10 - d; y -= 0.06 * smoothstep(o, 0, 0.08) + 0.44 * smoothstep(o, 0.05, 0.20) + 0.30 * smoothstep(o, 0.18, 0.42) + 0.8 * smoothstep(o, 0.40, 0.85) + n * 0.10 * smoothstep(o, 0.05, 0.15) * smoothstep(0.7, 0.4, o); }
  else { const a = near(c, r, away ?? roadAway(c, r)); if (a > 0.36) { let h = 0.2, best = -9; ISLES.forEach((isle, i) => { for (const p of isle) { const e = p[2] - Math.hypot(p[0] - c, p[1] - r); if (e > best) { best = e; h = HILLS[i] ?? 0.2; } } }); y += h * smoothstep(d, 0.10, 0.62) * smoothstep(a, 0.36, 0.95) * (0.85 + n * 1.3); } }
  if (d < 0) { const s = shoal(c, r); if (s > 0) y = Math.max(y, b - 1.25 + (0.51 + 0.05 * n) * smoothstep(s, 0, 0.55)); }
  return y;
}
/** Reduced motion is asked for: the sea and all that lies on it hold still. */
export const CALM = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches; const GO = CALM ? '0.0' : '1.0', TIME = CALM ? '0.0' : 'uTime';
/** Height of the sea anywhere on the board, now: for whatever floats and moves by itself. `x`, `z` in the board's space. */
/** How far the sea has come at a place while it is on its way: it runs in from the rim, a little sooner along the lane between the arms, and holds a small crest before it. */
const RUN = { long: 0.40, reach: 2.12, far: 1.55 }, away_ = (x: number, z: number) => { const l = Math.hypot(x / 9.5, (z + 1.5) / 6.6), qx = x / 1.5, qz = z + 1.95; return clamp(l + 0.17 * Math.cos(6.28318 * (Math.atan2(qz, qx) / 6.28318 - Math.log(Math.hypot(qx, qz) + 0.22) * 1.45)) * smoothstep(l, 0.1, 0.5), 0, RUN.far); };
export function seaTop(x: number, z: number, t = B.uTime.value) { const time = CALM ? 0 : t, S = B.uS.value, k = S[SLOT.tide], q = S[SLOT.come], up = q > 0 ? smoothstep(q * RUN.reach - RUN.far + away_(x, z), 0, RUN.long) : k * k * (3 - 2 * k), crest = q > 0 ? 0.40 * up * (1 - up) : 0; return base(row(z)) + lerp(LOW, HIGH, up) + crest + 0.014 * Math.sin(x * 1.7 + time * 0.8 + z * 0.6) + 0.009 * Math.sin(x * 3.1 - time * 1.1 + z * 1.4); }

// ------------------------------------------------------------------ colours
/** The night's sea by its names, and what the land is painted with. */
export const SEA = { shallow: 0xff9c8c, apricot: 0xffb878, mid: 0xa02456, deep: 0x4a1238, line: 0xfff0dc, night: 0x0b4a42, dark: 0x02201c };
export interface Pool { id: string; c: number; r: number; /** how far its morning reaches */ w: number; /** its meadow by day, its rock, and what blooms on it */ grass: number; rock: number; bloom: number }
export const POOLS: Pool[] = [
  { id: '1', c: 3.45, r: 9.85, w: 2.05, grass: 0x3f9a3c, rock: 0xd89070, bloom: 0xffe07a }, { id: '2', c: 7.6, r: 10.7, w: 1.95, grass: 0x4fb878, rock: 0xe8d0a0, bloom: 0xffffff }, { id: '3', c: 13.45, r: 10.0, w: 2.15, grass: 0x2fa83e, rock: 0xd8803c, bloom: 0xffc04a },
  { id: 'D', c: 17.35, r: 6.1, w: 2.25, grass: 0x1f9a88, rock: 0x5a9aa0, bloom: 0xff5a3c }, { id: '4', c: 14.45, r: 3.5, w: 1.8, grass: 0x6a62b8, rock: 0x6a70b0, bloom: 0xe48af0 }, { id: '5', c: 15.2, r: -0.1, w: 2.0, grass: 0x7a3a5a, rock: 0x9a3a6a, bloom: 0xc8f03a },
  { id: '6', c: 10.85, r: 1.0, w: 1.95, grass: 0x239a86, rock: 0x4a8ab0, bloom: 0xf0e4ff }, { id: '7', c: 1.75, r: 0.95, w: 2.15, grass: 0x1f9a90, rock: 0xd88a3a, bloom: 0xffd040 }, { id: '8', c: 6.6, r: 3.05, w: 1.75, grass: 0x1fa078, rock: 0x3aa888, bloom: 0xff7ac0 },
  { id: 'M', c: 0.05, r: 3.75, w: 1.25, grass: 0x6a3a68, rock: 0x4a2a52, bloom: 0xffb04a }, { id: '9', c: 11.5, r: 5.8, w: 1.9, grass: 0x86b83a, rock: 0x9a7ad0, bloom: 0xfff08a }, { id: 'K', c: 9.0, r: 3.55, w: 1.6, grass: 0x3f9a58, rock: 0xd8c8b0, bloom: 0xffffff },
  { id: 'T', c: 7.5, r: 7.7, w: 1.05, grass: 0x4aa870, rock: 0xc89868, bloom: 0xffffff }, { id: 'P', c: 1.6, r: 7.75, w: 1.1, grass: 0x4aa048, rock: 0xf0f0f0, bloom: 0xffffff },
];
/** The place a spot on the board belongs to: whose lamp wakes what grows there. */
export const keeper = (c: number, r: number) => { let best = POOLS[0], m = 99; for (const p of POOLS) { if (p.id === 'T' || p.id === 'P' || p.id === 'K') { if (Math.hypot(p.c - c, p.r - r) > p.w * 0.8) continue; } const d = Math.hypot(p.c - c, p.r - r) / p.w; if (d < m) { m = d; best = p; } } return { pool: best, away: m }; };

const vec = (h: number) => { const q = C(h); return `vec3(${q.r.toFixed(4)}, ${q.g.toFixed(4)}, ${q.b.toFixed(4)})`; }, f2 = (v: number) => v.toFixed(3), NP = POOLS.length;
export const HEADER = space.HEADER;
/** How high the sea stands there. Needs `uS`. */
export const LEVEL = /* glsl */ `
float baseZ(float z){ return ${f2(space.base(0))} - 0.055 * (z + 5.5); }
float seaUp(vec2 w){ float k = uS[${SLOT.tide}], q = uS[${SLOT.come}]; if (q <= 0.0) return k * k * (3.0 - 2.0 * k); float l = length(vec2(w.x / 9.5, (w.y + 1.5) / 6.6)); vec2 v = vec2(w.x / 1.5, w.y + 1.95); l += 0.17 * cos(atan(v.y, v.x) - 9.1106 * log(length(v) + 0.22)) * smoothstep(0.1, 0.5, l); return smoothstep(0.0, ${f2(RUN.long)}, q * ${f2(RUN.reach)} - ${f2(RUN.far)} + min(l, ${f2(RUN.far)})); }
float seaLv(vec2 w, float t){ t *= ${GO}; float up = seaUp(w); return baseZ(w.y) + mix(${f2(LOW)}, ${f2(HIGH)}, up) + (uS[${SLOT.come}] > 0.0 ? 0.40 * up * (1.0 - up) : 0.0) + 0.014 * sin(w.x * 1.7 + t * 0.8 + w.y * 0.6) + 0.009 * sin(w.x * 3.1 - t * 1.1 + w.y * 1.4); }`;
/** Where it is First Morning, 0 to 1: a pool round every lit place, and in the end everywhere but round a lamp he passed by. Needs `HEADER`. */
export const MORNING = /* glsl */ `
const vec3 PL[${NP}] = vec3[${NP}](${POOLS.map(p => `vec3(${f2(X(p.c))}, ${f2(Z(p.r))}, ${f2(p.w)})`).join(', ')}); const int PS[${NP}] = int[${NP}](${POOLS.map(p => st(p.id)).join(', ')});
float poolD(int i, vec2 w){ vec2 v = (w - PL[i].xy) * vec2(1.0, 1.12); float a = atan(v.y, v.x), s = float(i) * 2.3; return length(v) + 0.09 * sin(a * 3.0 + s + ${TIME} * 0.05) + 0.05 * sin(a * 5.0 - s * 2.0 - ${TIME} * 0.07); }
/** x: how far it is morning. y: the thin gold rim where it meets the night. z: how near an open place with its lamp on. */
vec3 mornAt(vec2 w){ float in_ = -9.0, dawn = dawnAt(w), left = 0.0, open_ = 0.0; for (int i = 0; i < ${NP}; i++) { float s = uS[PS[i]], k = clamp(s - 1.0, 0.0, 1.0), d = poolD(i, w); open_ = max(open_, min(s, 1.0) * smoothstep(PL[i].z, PL[i].z * 0.35, d)); if (k > 0.0) in_ = max(in_, PL[i].z * (1.0 - pow(1.0 - k, 2.2)) - d); else if (dawn > 0.0 && i < ${NP - 3}) left = max(left, smoothstep(PL[i].z * 0.95, PL[i].z * 0.6, d)); }
  return vec3(max(smoothstep(-0.02, 0.30, in_), dawn * (1.0 - left)), (smoothstep(0.10, 0.0, abs(in_ - 0.03)) + 0.35 * smoothstep(0.55, 0.0, abs(in_ - 0.03))) * (1.0 - dawn) + dawn * (1.0 - dawn) * 3.0, open_); }`;
export { vec, f2 };

// ------------------------------------------------------------------ paint
/** `ground`: the land itself, painted by the pixel from two pictures of the whole board (`maps`, land.ts). */
export interface PaintOptions { leaf?: boolean; through?: number; ground?: { a: THREE.IUniform; b: THREE.IUniform; c: THREE.IUniform; glsl: string } }
/** Floating: whatever is tagged with a mooring rises and falls with the sea, sways on it, and lies tilted when it has gone. */
const AFLOAT = /* glsl */ `
vec3 afloat(vec3 p, inout vec3 n){ if (aM.w < 0.5) return p; int own = int(floor(aM.w) + 0.5) - 1; float up = seaLv(aM.yz, uTime) - aM.x, k = own > 0 ? uS[own] : 1.0; float on = smoothstep(-0.02, 0.10, up) * k, lift = max(0.0, up) * k, s = aM.y * 5.0 + aM.z * 3.0, a = mix(0.13 * sin(s * 3.7), 0.035 * sin(${TIME} * 1.1 + s), on), b = mix(0.10 * cos(s * 2.9), 0.028 * cos(${TIME} * 0.9 + s * 1.3), on);
  vec3 o = p - vec3(aM.y, aM.x, aM.z); o = vec3(o.x + a * o.y, o.y - a * o.x + b * o.z, o.z - b * o.y); n = normalize(vec3(n.x + a * n.y, n.y - a * n.x + b * n.z, n.z - b * n.y)); return o + vec3(aM.y, aM.x + lift, aM.z); }`;
export function paint(p: THREE.MeshStandardMaterialParameters = {}, o: PaintOptions = {}) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: !o.ground, roughness: 1, side: THREE.DoubleSide, envMapIntensity: 0, fog: false, ...p });
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, B); if (o.ground) Object.assign(sh.uniforms, { uMa: o.ground.a, uMb: o.ground.b, uMc: o.ground.c });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\n${o.ground ? '' : 'attribute vec4 aT, aM; attribute float aSway;'} uniform float uS[${space.size}], uTime; varying vec4 vT; varying vec3 vMW; ${LEVEL} ${o.ground ? '' : AFLOAT}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n${o.ground ? 'vT = vec4(0.0);' : /* glsl */ `
        { float ph = aT.w > 0.0 ? aT.w * 7.3 : position.x * 1.7 + position.z * 1.3; transformed += ${GO} * aSway * vec3(sin(uTime * 1.15 + ph) + 0.45 * sin(uTime * 2.6 + ph * 2.1), 0.45 * sin(uTime * 1.5 + ph * 1.7), 0.5 * cos(uTime * 0.95 + ph));
          vec3 n0 = objectNormal; transformed = afloat(transformed, n0); vNormal = normalize(normalMatrix * n0); vT = vec4(uS[int(aT.x + 0.5)], max(0.0, aT.y) * uS[int(aT.z + 0.5)], aT.y < 0.0 ? 1.0 : 0.0, 0.0); }`}`)
      .replace('#include <project_vertex>', `#include <project_vertex>
        { vec4 w = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
          w = instanceMatrix * w;
        #endif
        vMW = (modelMatrix * w).xyz; }`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec4 vT; varying vec3 vMW; vec3 paintC; float gOpen; ${NOISE} ${HEADER} ${LEVEL} ${MORNING} ${o.ground?.glsl ?? ''}`)
      .replace('#include <color_fragment>', '#include <color_fragment>\npaintC = diffuseColor.rgb; gOpen = clamp(vT.x, 0.0, 1.0); diffuseColor.rgb = vec3(1.0);')
      .replace('#include <normal_fragment_begin>', `#include <normal_fragment_begin>\n${o.leaf ? 'normal = normalize(vNormal);' : ''}`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n${o.ground ? 'paintC = groundAt(vMW, inverseTransformDirection(normal, viewMatrix));' : ''}`)
      .replace('#include <opaque_fragment>', /* glsl */ `
        { vec3 wn = inverseTransformDirection(normal, viewMatrix), v = normalize(vViewPosition); float sun = min(1.15, reflectedLight.directDiffuse.g), f = 1.0 - abs(dot(normal, v)), y = vMW.y - seaLv(vMW.xz, uTime), up = max(0.0, y), hero = smoothstep(uHero.w, uHero.w * 0.3, distance(vMW.xz, uHero.xz)); vec3 mo = mornAt(vMW.xz); float day = mo.x, high = seaUp(vMW.xz); gOpen = max(gOpen, mo.z);
          // Night: bottle green from above, and the sea is the lamp from beneath.
          float l = dot(paintC, vec3(0.3, 0.59, 0.11)); vec3 base_ = mix(mix(vec3(l), paintC, 0.62 + 0.20 * gOpen), paintC, hero); vec3 sky = mix(vec3(0.10, 0.20, 0.24), vec3(0.20, 0.52, 0.50), 0.5 + 0.5 * wn.y);
          vec3 glow = ${vec(0xff7a70)} * (exp(-up * 3.2) * (0.62 - 0.42 * wn.y) * 1.25 + exp(-up * 1.1) * 0.10) * mix(0.55, 1.0, high);
          vec3 night = base_ * (sky * (0.62 + 0.18 * gOpen) + ${vec(0xb8ffe0)} * sun * 0.40 + glow + lampLight(vMW, wn) * 1.15 + vec3(1.0, 0.62, 0.30) * hero * 0.28) + pow(f, 3.0) * mix(vec3(0.04, 0.16, 0.15), ${vec(0xff8a78)} * 0.35, exp(-up * 2.0)) + paintC * vT.y;
          // First Morning: its own colours, a low warm sun, a blue sky.
          vec3 morn = paintC * (mix(vec3(0.30, 0.30, 0.26), vec3(0.44, 0.62, 0.74), wn.y * 0.5 + 0.5) * 0.80 + vec3(1.18, 0.94, 0.62) * sun * 0.92) + paintC * min(vT.y, 1.4) * 0.45 + pow(f, 3.0) * vec3(0.10, 0.12, 0.10); morn /= 1.0 + 0.45 * max(0.0, dot(morn, vec3(0.3, 0.5, 0.2)) - 0.55);
          ${o.through ? `night += base_ * ${o.through.toFixed(2)}; morn += paintC * ${o.through.toFixed(2)};` : ''} vec3 shine = vec3(vT.z) * pow(max(0.0, dot(reflect(-v, normal), normalize((viewMatrix * vec4(-0.40, 0.72, 0.56, 0.0)).xyz))), 12.0); night += shine * vec3(1.2, 0.85, 0.4); morn += shine * vec3(1.5, 1.1, 0.6);
          vec3 q = mix(night, morn, day) + mo.y * vec3(1.0, 0.55, 0.20) * (0.10 + 0.30 * paintC);
          // Under the surface it is seen through the sea; where the sea touches it there is a line of light.
          float under = smoothstep(0.0, -0.30, y); q = mix(q, q * mix(vec3(1.35, 0.55, 0.62), vec3(0.35, 0.95, 1.0), day) + mix(${vec(SEA.mid)}, vec3(0.02, 0.36, 0.42), day) * 0.10, under); float fy = fwidth(y), w = 0.016 + 0.6 * min(fy, 0.03), rim = exp(-pow((y - 0.012) / w, 2.0)) * smoothstep(0.16, 0.05, fy); q += rim * mix(${vec(SEA.line)} * 0.80, vec3(1.0, 1.0, 0.95) * 0.62, day) * mix(0.8, 1.0, high);
          outgoingLight = q; }
        #include <opaque_fragment>`);
  };
  const key = `paint three ${o.leaf} ${o.through} ${!!o.ground}`; m.customProgramCacheKey = () => key; return m;
}
export const SPACE = { ...space, boardMat: paint as typeof space.boardMat };

// ------------------------------------------------------------------ shapes
/** Shapes that stand on this board, or float on its sea. */
export class Kit extends BoardKit {
  private m: number[] = []; private moor: [number, number, number, number] = [0, 0, 0, 0];
  constructor(uv = false) { super(SPACE, uv); }
  /** What `f` adds floats: it rests at (column, row) on the ground, or at `y`, and rides on the sea when that is higher. Built with its waterline at 0. `slot`: rises only as far as this state number says. */
  afloat(c: number, r: number, f: () => void, o: { ry?: number; s?: number; y?: number; slot?: number } = {}) { const rest = o.y ?? Math.max(land(c, r), base(r) - 1.15) + 0.03; this.at(c, r, o.s ?? 1, o.ry ?? 0, rest); this.moor = [rest, X(c), Z(r), 1 + (o.slot ?? 0)]; f(); this.moor = [0, 0, 0, 0]; }
  /** Ground things: they belong to whichever place lies nearest. */
  near(c: number, r: number) { const { pool } = keeper(c, r); this.slot = st(pool.id); this.glowSlot = SLOT.one; return this; }
  override vert(x: number, y: number, z: number, nx: number, ny: number, nz: number, c: THREE.Color, sway = 0, u = 0, v = 0) { super.vert(x, y, z, nx, ny, nz, c, sway, u, v); this.m.push(...this.moor); }
  override build() { const g = super.build(); g.setAttribute('aM', new THREE.BufferAttribute(new Float32Array(this.m), 4)); this.m = []; return g; }
}
export { ball, box, flat, rod, tri, turn } from '../../board/space';
export { NOISE, TAIL };
export { C, V, clamp, fbm, lerp, limb, mat, smoothstep, type ColFn, type RGB };

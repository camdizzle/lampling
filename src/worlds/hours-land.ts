/** The dial: a country of stacked card with hour lines cut into it, combed paper grass, and flowers that lie flat by day and stand up in the night. */
import * as THREE from 'three';
import { noise, rng } from '../art';
import { level } from '../level';
import { C, Card, Cards, FOLD, HOUR, LAYERS, PAPER, TAU, cardDepth, cardMat, clamp, fold, lerp, rise, smooth, stretches, swell, type Dab, type Stretch } from './hours-kit';

const { ivory, celery, mist, blue, cobalt, sea } = PAPER, FRONT = 1.25, FAR_Z = -300, HOLLOW_Z = -2.2;
const DEPTHS = [FRONT, 1.1, 0.5, FOLD, -2, -3, -4.2, -5.6, -7.5, -10, -13, -17, -22, -28, -38, -55, -85, -130, -200, FAR_Z];
/** The front edge of the card wanders a hair, as if cut by hand. */
const edge = (x: number) => FRONT + 0.07 * (noise(x * 0.55, 3) - 0.5) + 0.03 * (noise(x * 2.3, 8) - 0.5);
/** Read from the level when it is built. */
let S: Stretch[] = [], NUMERALS: { x: number; n: number }[] = [];
export function survey() { S = stretches(); NUMERALS = level.roll!.stops.slice(0, 4).map((x, i) => ({ x: x + 5.2, n: i + 1 })); }
const stretchAt = (x: number) => S.find(s => x >= s.x0 && x < s.x1);
/** Height of the plain at a place on the dial, or null over a gap. */
export const landY = (x: number, z: number) => { const s = stretchAt(x); return s ? s.y + rise(s, x, z) : x < S[0].x0 ? 0 : x > S[S.length - 1].x1 ? S[S.length - 1].y : null; };
const LOW = -2, /** An upright phone sees a long way down. */ DEEP = -34;

/** Tops, side walls and cut faces. */
export function land(into: THREE.Object3D) {
  const top = new Card(), face = new Cards(30), walls = new Card(), first = S[0], last = S[S.length - 1];
  const strata = (x0: number, x1: number, y: number, bottom: number, bend: (x: number) => number, z: (x: number) => number, below = false) => {
    const h = face.at((x0 + x1) / 2), n = Math.max(1, Math.round((x1 - x0) / (below ? 0.3 : 0.6))), up = y > -2 && !below ? y : 0; let was = 0;
    const put = (a: number, b: number, kind: number, tall: number, out: number, c: THREE.Color, seed: number, v0: number, v1: number) => {
      if (out > was + 0.001) h.sheet(n, 1, (u, v, p) => { const x = lerp(x0, x1, u); p.set(x, a + bend(x), z(x) + lerp(out, was, v)); }, (_u, _v, _p, d) => { d.c.copy(c); d.a = 0; d.b = 0.3; d.d = 0.3; d.e = seed; });
      h.sheet(n, 1, (u, v, p) => { const x = lerp(x0, x1, u); p.set(x, lerp(b, a, v) + bend(x), z(x) + out + (kind ? 0 : 0.035 * (noise(x * 0.8 + seed * 50, a) - 0.5))); }, (_u, v, _p, d) => { d.c.copy(c); d.a = kind; d.b = lerp(v1, v0, v); d.d = tall; d.e = seed; }); was = out;
    };
    if (below) { // Only what lies under the top sheet bends.
      const lid = y - 0.3, over = (x: number) => fold(x), ply = (up: (x: number) => number, lo: (x: number) => number, L: { kind: number; h: number; out: number; c: THREE.Color; seed: number }, top0: (x: number) => number) => {
        if (L.out > was + 0.001) h.sheet(n, 1, (u, v, p) => { const x = lerp(x0, x1, u); p.set(x, up(x), z(x) + lerp(L.out, was, v)); }, (_u, _v, _p, d) => { d.c.copy(L.c); d.a = 0; d.b = 0.3; d.d = 0.3; d.e = L.seed; });
        h.sheet(n, 1, (u, v, p) => { const x = lerp(x0, x1, u); p.set(x, lerp(lo(x), up(x), v), z(x) + L.out); }, (_u, _v, p, d) => { d.c.copy(L.c); d.a = L.kind; d.b = (top0(p.x) - p.y) / L.h; d.d = L.h; d.e = L.seed; }); was = L.out; };
      ply(() => y, () => lid, { kind: 0, h: 0.3, out: 0.07, c: ivory, seed: 5 }, () => y);
      for (const L of LAYERS) { const a = (x: number) => L.y + over(x), hi = (x: number) => Math.max(bottom, Math.min(a(x), lid)), lo = (x: number) => Math.max(bottom, Math.min(a(x) - L.h, lid)); let most = 0; for (let i = 0; i <= n; i++) { const x = lerp(x0, x1, i / n); most = Math.max(most, hi(x) - lo(x)); } if (most > 0.03) ply(hi, lo, L, a); }
      return;
    }
    put(y, y - 0.3, 0, 0.3, 0.07, ivory, 5, 0, 1);
    for (const L of LAYERS) { const a = L.y + up, b = a - L.h; if (b > y - 0.31 || a < bottom + 0.001) continue; const t = Math.min(a, y - 0.3), e = Math.max(b, bottom); if (t - e < 0.03) continue; put(t, e, L.kind, L.h, L.out, L.c, L.seed, (a - t) / L.h, (a - e) / L.h); }
  };
  /** A wall across the path's direction: `right` is the way it faces. */
  const wall = (x: number, y: (z: number) => number, bottom: number, right: boolean, z1 = FAR_Z, lift = 0, z0 = FRONT, bend?: (z: number) => number) => {
    const zs = DEPTHS.filter(z => z >= z1 && z <= z0); if (zs[zs.length - 1] > z1) zs.push(z1); if (zs[0] < z0) zs.unshift(z0); const h = walls, m = zs.length - 1, cap = 0.3;
    const strip = (a: (z: number) => number, b: (z: number) => number, kind: number, tall: number, c: THREE.Color, seed: number, top0: (z: number) => number) => h.sheet(m, 1, (u, v, p) => { const z = zs[Math.round(u * m)]; p.set(x, lerp(Math.min(b(z), a(z)), a(z), v), z === FRONT ? edge(x) + 0.05 : z); }, (u, _v, p, d) => { d.c.copy(c); d.a = kind; d.b = clamp((top0(zs[Math.round(u * m)]) - p.y) / tall, 0, 1); d.d = tall; d.e = seed; }, !right);
    strip(y, z => y(z) - cap, 0, cap, ivory, 5, y);
    const over = (z: number) => (bend ? bend(z) : 0);
    for (const L of LAYERS) { const a = (z: number) => L.y + lift + over(z), hi = (z: number) => Math.max(bottom, Math.min(a(z), y(z) - cap)), lo = (z: number) => Math.max(bottom, Math.min(a(z) - L.h, y(z) - cap)); if (zs.every(z => hi(z) - lo(z) < 0.03)) continue; strip(hi, lo, L.kind, L.h, L.c, L.seed, a); }
  };
  const sheet = (x0: number, x1: number, y: number, front: number, n: number, zs = DEPTHS) => { const d = zs.filter(z => z <= front), m = d.length - 1; top.sheet(n, m, (u, v, p) => { const x = lerp(x0, x1, u), z = d[Math.round(v * m)]; p.set(x, y + (y < LOW || x0 > 144.9 ? 0 : swell(x, z)), z === FRONT ? edge(x) + 0.07 : z); }, (_u, _v, p, q) => { q.c.set(0xffffff); q.b = y < LOW ? 1 : 0; q.d = y < LOW ? Math.min(p.x - x0, x1 - p.x) : 9; }); };
  // Far to both sides the plain just goes on.
  sheet(-9000, first.x0, 0, FOLD, 6); sheet(-46, first.x0, 0, FRONT, 4, [FRONT, 1.1, 0.5, FOLD]); strata(-46, first.x0, 0, DEEP, () => 0, edge);
  for (const [i, s] of S.entries()) {
    const n = s.x0 === 128 ? 44 : Math.max(4, Math.round((s.x1 - s.x0) / 0.8)); sheet(s.x0, s.x1, s.y, FRONT, n);
    strata(s.x0, s.x1, s.y, s.thin ? s.y - s.thin : DEEP, x => (s.x0 === 128 || s.x1 === 128 ? swell(x) : 0), edge, s.x0 > 144.9 && s.x0 < 151);
    if (s.thin) { // The slab: under it a hollow, open to us, lined with fluted board.
      const b = s.y - s.thin, f = -2.6, h = face.at((s.x0 + s.x1) / 2), dark = C(0xb9c6dc); strata(s.x0, s.x1, f, DEEP, () => 0, edge); sheet(s.x0, s.x1, f, FRONT, 6, [FRONT, 1.1, 0.5, FOLD, HOLLOW_Z]);
      h.sheet(12, 1, (u, v, p) => p.set(lerp(s.x0, s.x1, u), lerp(f, b, v), HOLLOW_Z), (_u, v, _p, d) => { d.c.copy(dark); d.a = 1; d.b = 1 - v; d.d = b - f; d.e = 0.41; });
      h.sheet(8, 3, (u, v, p) => p.set(lerp(s.x0, s.x1, u), b, lerp(HOLLOW_Z, FRONT, v)), (_u, _v, _p, d) => { d.c.copy(blue); d.b = 0.4; d.d = 0.3; d.e = 0.2; });
      h.sheet(3, 1, (u, v, p) => p.set(s.x0, lerp(f, b, v), lerp(FRONT, HOLLOW_Z, u)), (_u, v, _p, d) => { d.c.copy(dark); d.a = 1; d.b = 1 - v; d.d = b - f; d.e = 0.7; }); // the closed end
    }
    const next = S[i + 1], yr = (z: number) => s.y + rise(s, s.x1 - 0.001, z); if (!next) continue; const yl = (z: number) => next.y + rise(next, next.x0 + 0.001, z);
    if (next.x0 - s.x1 > 0.01) { wall(s.x1, yr, DEEP, true); wall(next.x0, yl, DEEP, false, FAR_Z, next.y > LOW && next.y < 0 ? next.y : 0); }
    else if (yr(0) > yl(0) + 0.001) { if (s.thin) { wall(s.x1, yr, s.y - s.thin, true, HOLLOW_Z); wall(s.x1, yr, next.y, true, FAR_Z, 0, HOLLOW_Z); } else wall(s.x1, yr, next.y, true, FAR_Z, 0, FRONT, s.x0 === 128 ? z => swell(144.9, z) : z => fold(s.x1, z)); }
    else if (yr(0) < yl(0) - 0.001) wall(next.x0, yl, s.y, false);
  }
  sheet(last.x1, last.x1 + 60, last.y, FRONT, 4, [FRONT, 1.1, 0.5, FOLD]); sheet(last.x1, 9000, last.y, FOLD, 6); strata(last.x1, last.x1 + 60, last.y, DEEP, () => 0, edge);
  const depth = cardDepth('plain'), m = new THREE.Mesh(top.geometry(), cardMat({ cut: 'plain', pin: true, side: THREE.DoubleSide })); m.receiveShadow = true; m.frustumCulled = m.matrixAutoUpdate = false; into.add(m);
  const cut = cardMat({ cut: 'face', pin: true, side: THREE.DoubleSide }), w = new THREE.Mesh(walls.geometry(), cut); w.customDepthMaterial = depth; w.castShadow = w.receiveShadow = true; w.frustumCulled = w.matrixAutoUpdate = false; into.add(w); face.build(cut, into, true, 1, depth);
  // The last of the plain, out where the lines have run together.
  const out = new Card(), blank = (_u: number, _v: number, _p: THREE.Vector3, d: Dab) => { d.c.set(0xffffff); d.d = 9; }; out.sheet(1, 1, (u, v, p) => p.set(lerp(-700, 900, u), -0.03, lerp(-285, -590, v)), blank); out.sheet(1, 1, (u, v, p) => p.set(lerp(-700, 900, u), lerp(-16, -0.03, v), -285), blank);
  const o = new THREE.Mesh(out.geometry(), cardMat({ cut: 'plain', side: THREE.DoubleSide })); o.frustumCulled = false; into.add(o);
}

// ---------------------------------------------------------------- cut leaves
/** Flat shapes with a rib, each about one unit tall, rooted at the origin. */
class Leaf {
  p: number[] = []; n: number[] = []; l: number[] = []; i: number[] = [];
  /** A ribbon along `pts`, `w` wide on each side. */
  strip(pts: [number, number][], w: (v: number) => number, glow: number, tone: number, v0 = 0, v1 = 1, z = 0, seg = pts.length - 1) {
    const at = this.p.length / 3, c = (t: number): [number, number] => { const m = pts.length - 1, x = clamp(t, 0, 1) * m, i = Math.min(m - 1, Math.floor(x)), f = x - i, q = (k: 0 | 1) => { const a = pts[Math.max(0, i - 1)][k], b = pts[i][k], d = pts[i + 1][k], e = pts[Math.min(m, i + 2)][k]; return 0.5 * (2 * b + (d - a) * f + (2 * a - 5 * b + 4 * d - e) * f * f + (3 * b - a - 3 * d + e) * f * f * f); }; return [q(0), q(1)]; };
    for (let j = 0; j <= seg; j++) { const v = j / seg, [x, y] = c(v), [ax, ay] = c(v - 0.02), [bx, by] = c(v + 0.02), k = Math.hypot(bx - ax, by - ay) || 1, nx = -(by - ay) / k, ny = (bx - ax) / k, r = w(v); for (const s of [1, -1]) { this.p.push(x + nx * r * s, y + ny * r * s, z); this.n.push(nx * s * 0.45, ny * s * 0.45, 0.8); this.l.push(-s, lerp(v0, v1, v), glow, tone); } }
    for (let j = 0; j < seg; j++) { const a = at + j * 2; this.i.push(a, a + 1, a + 3, a, a + 3, a + 2); } return this;
  }
  disc(x: number, y: number, r: number, k: number, glow: number, tone: number, v: number, z = 0, wave = 0) { const at = this.p.length / 3; this.p.push(x, y, z); this.n.push(0, 0, 1); this.l.push(0, v, glow, tone); for (let i = 0; i <= k; i++) { const a = (i / k) * TAU, q = r * (1 + (i % 2 ? wave : 0)); this.p.push(x + Math.cos(a) * q, y + Math.sin(a) * q, z); this.n.push(Math.cos(a) * 0.4, Math.sin(a) * 0.4, 0.8); this.l.push(1, v, glow, tone); if (i < k) this.i.push(at, at + 1 + i, at + 2 + i); } return this; }
}
const thin = (r: number) => (v: number) => r * (1 - 0.45 * v), blade = (r: number) => (v: number) => r * Math.pow(Math.sin(Math.PI * (0.12 + 0.88 * v)), 0.7) * (v > 0.99 ? 0.05 : 1);
/** A dandelion clock: the flower that tells the time. */
function clock() { const l = new Leaf(), cx = 0.05, cy = 0.76; l.strip([[0, 0], [0.03, 0.35], [cx, cy]], thin(0.012), 0.9, 0.5, 0, 0.7); for (let i = 0; i < 26; i++) { const a = (i / 26) * TAU, r = i % 2 ? 0.215 : 0.165, c = Math.cos(a), s = Math.sin(a); l.strip([[cx + c * 0.03, cy + s * 0.03], [cx + c * r, cy + s * r]], () => 0.0035, 1, 0.3, 0.6, 1); l.strip([[cx + c * (r - 0.03), cy + s * (r - 0.03)], [cx + c * r, cy + s * r], [cx + c * (r + 0.028), cy + s * (r + 0.028)]], v => 0.004 + 0.017 * v, 1.9, 0.1, 0.9, 1); } l.disc(cx, cy, 0.034, 10, 1.4, 0.8, 1, 0.01); for (const s of [1, -1]) l.strip([[0, 0], [0.09 * s, 0.10], [0.19 * s, 0.12], [0.27 * s, 0.07]], v => 0.026 * Math.sin(Math.PI * (0.1 + 0.88 * v)) * (1 + 0.35 * Math.sin(v * 24)), 0.8, 0.7, 0, 0.4, 0, 8); return l; }
function umbel() { const l = new Leaf(), y0 = 0.6; l.strip([[0, 0], [-0.02, 0.3], [0, y0]], thin(0.014), 0.9, 0.5, 0, 0.6); for (let i = 0; i < 9; i++) { const a = Math.PI * (0.10 + (0.8 * i) / 8), x = Math.cos(a) * 0.34, y = y0 + Math.sin(a) * 0.30; l.strip([[0, y0], [x * 0.55, y0 + (y - y0) * 0.75], [x, y]], () => 0.0055, 1, 0.4, 0.6, 0.95, 0, 4); l.disc(x, y + 0.012, 0.042, 9, 1.7, 0.2, 1, 0.01, -0.28); if (i % 2) l.disc(x * 0.72, y0 + (y - y0) * 0.98, 0.026, 7, 1.7, 0.2, 1, 0.01, -0.28); } l.strip([[0, 0.02], [0.1, 0.16], [0.24, 0.24]], blade(0.03), 0.9, 0.7, 0, 0.5, 0, 6); return l; }
/** A pleated fan. */
function fan() { const l = new Leaf(), k = 11, y0 = 0.36; l.strip([[0, 0], [0.02, 0.2], [0, y0]], thin(0.016), 0.8, 0.6, 0, 0.5); for (let i = 0; i < k; i++) { const a0 = Math.PI * (0.12 + (0.76 * i) / k), a1 = Math.PI * (0.12 + (0.76 * (i + 1)) / k), m = (a0 + a1) / 2, r = 0.60 * (0.90 + 0.12 * Math.sin((i / (k - 1)) * Math.PI)), at = l.p.length / 3; for (const [u, a] of [[-1, a0], [0, m], [1, a1]] as const) for (const v of [0.04, 0.55, 1]) { const q = r * v * (v === 1 && u ? 0.93 : 1); l.p.push(Math.cos(a) * q, y0 + Math.sin(a) * q, 0); l.n.push(u * 0.5, 0, 0.8); l.l.push(u, 0.25 + 0.75 * v, 0.62, 0.35); } for (let c = 0; c < 2; c++) for (let r2 = 0; r2 < 2; r2++) { const a = at + c * 3 + r2, b = a + 1, d = a + 3, e = d + 1; l.i.push(a, e, b, a, d, e); } } return l; }
function reeds() { const l = new Leaf(); for (const [x, y, b, w] of [[-0.24, 0.62, -0.05, 0.022], [0.34, 0.70, 0.08, 0.024], [0.10, 1.0, 0.02, 0.026], [-0.10, 0.88, -0.05, 0.022], [0.52, 0.46, 0.17, 0.020]]) l.strip([[b * 0.3, 0], [b, y * 0.45], [x * 0.55, y * 0.82], [x, y]], blade(w), 1, 0.6, 0, 1, 0, 9); l.strip([[0.02, 0], [0.0, 0.5], [-0.01, 0.94]], () => 0.006, 0.9, 0.4, 0, 0.8, 0.01); l.strip([[0, 0.66], [-0.004, 0.74], [-0.008, 0.86]], v => 0.026 * Math.pow(Math.sin(Math.PI * (0.08 + 0.84 * v)), 0.4), 1.7, 0.9, 0.8, 1, 0.02, 6); return l; }
/** Night bells on a bowed stem. */
function bells() { const l = new Leaf(), P: [number, number][] = [[0, 0], [-0.04, 0.42], [0.06, 0.78], [0.30, 0.90], [0.50, 0.78]]; l.strip(P, thin(0.013), 0.9, 0.5, 0, 0.8, 0, 14); for (const [x, y, s] of [[0.12, 0.84, 0.8], [0.25, 0.895, 1], [0.38, 0.88, 0.95], [0.49, 0.785, 0.75]]) { l.strip([[x, y], [x + 0.005, y - 0.05 * s]], () => 0.004, 1, 0.4, 0.8, 0.9, 0.01); l.strip([[x + 0.005, y - 0.04 * s], [x + 0.005, y - 0.09 * s], [x + 0.005, y - 0.155 * s], [x + 0.005, y - 0.175 * s]], v => s * (0.012 + 0.034 * Math.sqrt(v) + (v > 0.8 ? 0.016 : 0)), 1.9, 0.1, 0.85, 1, 0.02, 6); } for (const s of [1, -1]) l.strip([[0, 0.01], [0.10 * s, 0.26], [0.20 * s, 0.40], [0.30 * s, 0.36]], blade(0.034), 0.9, 0.7, 0, 0.6, 0, 9); return l; }
function fern() { const l = new Leaf(), R: [number, number][] = [[0, 0], [0.02, 0.36], [0.14, 0.72], [0.36, 0.94], [0.52, 0.90]], c = new THREE.CatmullRomCurve3(R.map(p => new THREE.Vector3(p[0], p[1], 0))), p = new THREE.Vector3(), t = new THREE.Vector3(); l.strip(R, thin(0.011), 1, 0.4, 0, 1, 0.01, 12); for (let i = 1; i < 15; i++) { const v = 0.08 + (i / 15) * 0.9, len = 0.25 * Math.sin(Math.PI * Math.pow(1 - v * 0.96, 0.7)) + 0.015; c.getPoint(v, p); c.getTangent(v, t); for (const s of [1, -1]) { const nx = -t.y * s, ny = t.x * s; l.strip([[p.x, p.y], [p.x + (nx * 0.55 + t.x * 0.3) * len, p.y + (ny * 0.55 + t.y * 0.3) * len], [p.x + (nx * 0.92 + t.x * 0.62) * len, p.y + (ny * 0.92 + t.y * 0.62) * len]], blade(0.017), 1, 0.55, v * 0.8, v * 0.8 + 0.2, 0, 4); } } return l; }
/** A round flower like a clock face, twelve petals. */
function dial() { const l = new Leaf(), cx = -0.02, cy = 0.70; l.strip([[0, 0], [0.03, 0.34], [cx, cy]], thin(0.015), 0.9, 0.5, 0, 0.6, -0.01); for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU + 0.13, r = i % 3 ? 0.225 : 0.275, x = Math.cos(a), y = Math.sin(a); l.strip([[cx + x * 0.05, cy + y * 0.05], [cx + x * r * 0.62, cy + y * r * 0.62], [cx + x * r, cy + y * r]], v => 0.012 + 0.036 * Math.sin(Math.PI * Math.min(0.97, 0.12 + 0.86 * v)), 1.25, 0.25, 0.6, 1, 0, 5); } l.disc(cx, cy, 0.062, 14, 2.2, 0.8, 1, 0.012); l.strip([[0.01, 0.05], [0.16, 0.20], [0.28, 0.17]], blade(0.036), 0.9, 0.7, 0, 0.5, 0, 6); l.strip([[0.01, 0.12], [-0.13, 0.27], [-0.25, 0.27]], blade(0.032), 0.9, 0.7, 0, 0.5, 0, 6); return l; }
function tuft(n: number, seg: number) { const l = new Leaf(), r = rng(31); for (let i = 0; i < n; i++) { const x = (r() - 0.5) * 0.95, z = (r() - 0.5) * 0.5, h = 0.20 + 0.15 * r(), len = 0.42 + 0.40 * r(); l.strip([[x, 0], [x + len * 0.20, h * 0.72], [x + len * 0.62, h], [x + len, h * 0.72]], v => 0.026 * (1 - v * 0.92), 1, r(), 0, 1, z, seg); } return l; }

interface Seat { x: number; y: number; z: number; s: number; yaw: number; hue: number; seed: number; mode: 0 | 1 | 2 }
/** Copies of one shape, in stretches of the path so that what is off the screen is skipped. */
function plant(l: Leaf, seats: Seat[], size: number, mat: THREE.Material, depth: THREE.Material, into: THREE.Object3D, cast = true) {
  const pos = new THREE.Float32BufferAttribute(l.p, 3), nor = new THREE.Float32BufferAttribute(l.n, 3), lf = new THREE.Float32BufferAttribute(l.l, 4), idx = new THREE.Uint16BufferAttribute(l.i, 1), bins = new Map<number, Seat[]>();
  for (const s of seats) { const k = Math.floor(s.x / size), b = bins.get(k); if (b) b.push(s); else bins.set(k, [s]); }
  for (const [k, b] of bins) { b.sort((p, q) => q.z - p.z); const g = new THREE.InstancedBufferGeometry(), a = new Float32Array(b.length * 4), c = new Float32Array(b.length * 4); b.forEach((s, i) => { a.set([s.x, s.y, s.z, s.s], i * 4); c.set([s.yaw, s.hue, s.seed, s.mode], i * 4); });
    g.setAttribute('position', pos); g.setAttribute('normal', nor); g.setAttribute('aLeaf', lf); g.setIndex(idx); g.setAttribute('aAt', new THREE.InstancedBufferAttribute(a, 4)); g.setAttribute('aBt', new THREE.InstancedBufferAttribute(c, 4)); g.instanceCount = b.length;
    const deep = Math.min(...b.map(s => s.z)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3((k + 0.5) * size - deep * 0.22, 1, deep / 2), size / 2 + 2 - deep * 0.42);
    const m = new THREE.Mesh(g, mat); m.castShadow = cast; m.receiveShadow = true; m.customDepthMaterial = depth; m.matrixAutoUpdate = false; into.add(m);
    // A third of the blades throw shadow enough.
    const all = l.i.length; m.onBeforeShadow = () => g.setDrawRange(0, Math.floor(all / 54) * 18); m.onAfterShadow = () => g.setDrawRange(0, Infinity); }
}
/** Every shape in one mesh per stretch: many different plants, few to each. */
function bake(shapes: Leaf[], beds: Seat[][], size: number, mat: THREE.Material, depth: THREE.Material, into: THREE.Object3D, cast: boolean) {
  const bins = new Map<number, [Leaf, Seat][]>(); beds.forEach((b, i) => { for (const s of b) { const k = Math.floor(s.x / size), q = bins.get(k); if (q) q.push([shapes[i], s]); else bins.set(k, [[shapes[i], s]]); } });
  for (const [k, list] of bins) { list.sort((a, b) => b[1].z - a[1].z); let n = 0, m = 0, deep = 0; for (const [l, s] of list) { n += l.p.length / 3; m += l.i.length; deep = Math.min(deep, s.z); }
    const W = 18, v = new Float32Array(n * W), idx = new Uint32Array(m); let a = 0, b = 0;
    for (const [l, s] of list) { for (let i = 0; i < l.p.length / 3; i++) { const o = (a + i) * W; for (let c = 0; c < 3; c++) { v[o + c] = l.p[i * 3 + c]; v[o + 3 + c] = l.n[i * 3 + c]; } for (let c = 0; c < 4; c++) v[o + 6 + c] = l.l[i * 4 + c]; v[o + 10] = s.x; v[o + 11] = s.y; v[o + 12] = s.z; v[o + 13] = s.s; v[o + 14] = s.yaw; v[o + 15] = s.hue; v[o + 16] = s.seed; v[o + 17] = s.mode; } for (const i of l.i) idx[b++] = a + i; a += l.p.length / 3; }
    const g = new THREE.BufferGeometry(), buf = new THREE.InterleavedBuffer(v, W); for (const [name, c, o] of [['position', 3, 0], ['normal', 3, 3], ['aLeaf', 4, 6], ['aAt', 4, 10], ['aBt', 4, 14]] as const) g.setAttribute(name, new THREE.InterleavedBufferAttribute(buf, c, o)); g.setIndex(new THREE.BufferAttribute(idx, 1));
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3((k + 0.5) * size - deep * 0.22, 1, deep / 2), size / 2 + 4 - deep * 0.42); const o = new THREE.Mesh(g, mat); o.castShadow = cast; o.receiveShadow = true; o.customDepthMaterial = depth; o.matrixAutoUpdate = false; into.add(o); }
}
/** Which places on the dial must stay clear: the numerals. */
const onNumeral = (x: number, z: number) => z < -2.3 && z > -19 && NUMERALS.some(q => Math.abs(x - q.x) < 1.05 * q.n + 0.55);
const grassy = (x: number) => ((Math.floor(x / HOUR) % 2) + 2) % 2 === 0;

export function growth(into: THREE.Object3D) {
  const r = rng(12), mat = cardMat({ cut: 'leaf', side: THREE.DoubleSide }), depth = cardDepth('leaf'), grass: Seat[] = [], put = (list: Seat[], x: number, z: number, s: number, yaw: number, mode: 0 | 1 | 2 = 0, hue = r()) => { const y = landY(x, z); if (y === null || y < LOW) return; list.push({ x, y, z, s, yaw, hue, seed: r(), mode }); };
  for (let x = -30; x < 262; x += 0.52) { if (!grassy(x)) continue; const e = ((x % HOUR) + HOUR) % HOUR, soft = Math.min(e, HOUR - e);
    for (let z = -2.0; z > -19; z -= 0.42 + -z * 0.045) { const px = x + (r() - 0.5) * 0.5, pz = z + (r() - 0.5) * 0.3; if (soft < 0.35 || onNumeral(px, pz) || (pz < -8.8 && pz > -9.7)) continue; put(grass, px, pz, 0.85 + 0.45 * r() + 0.02 * -z, (r() - 0.5) * 0.35, 2); } }
  // A few blades that grow over the edge.
  for (let x = -20; x < 250; x += 0.9 + r() * 2.4) if (noise(x * 0.3, 5) > 0.42) put(grass, x, 1.0 + 0.14 * r(), 0.45 + 0.35 * r(), (r() - 0.5) * 0.5, 2);
  plant(tuft(9, 3), grass.filter(g => g.z > -6), 24, mat, depth, into, true); plant(tuft(7, 2), grass.filter(g => g.z <= -6), 24, mat, depth, into, false);
  const shapes = [clock(), umbel(), fan(), reeds(), bells(), fern(), dial()], beds: Seat[][] = shapes.map(() => []);
  /** Beds of flowers, each with its own mix, near ones small and low, far ones tall. */
  for (let x = -24; x < 262; x += 0.62) for (const [z0, z1, s0, s1, many] of [[-2.0, -3.4, 0.8, 1.5, 0.42], [-3.6, -8.2, 1.5, 2.9, 0.62], [-9.8, -17, 2.6, 4.6, 0.66], [-18, -32, 4.4, 7.5, 0.50]] as const) {
    const px = x + r() * 0.6, z = lerp(z0, z1, r()), bed = noise(px * 0.13 + z * 0.05, z0 * 3.1); if (r() > many * smooth(bed, 0.28, 0.62) * 1.25 || onNumeral(px, z)) continue;
    const pick = Math.floor(clamp(noise(px * 0.21, z0 + 40) * 1.5 - 0.25 + (r() - 0.5) * 0.55, 0, 0.999) * 7), hue = clamp(noise(px * 0.09, z0 + 11) * 1.3 - 0.15 + (r() - 0.5) * 0.3, 0, 1); put(beds[pick], px, z, lerp(s0, s1, r()), (r() - 0.5) * 0.5, 0, hue); }
  // Pressed between the sheets of the cut face, as in a book.
  for (let x = -16; x < 250; x += 3.2 + r() * 3.4) { const s = stretchAt(x); if (!s || s.thin || s.y < LOW || x > s.x1 - 1.4 || x < s.x0 + 1) continue; const y = s.y + rise(s, x) + (r() < 0.6 ? -2.0 : -4.45) + (s.x0 === 128 ? 0 : 0), k = Math.floor(r() * 7); beds[k].push({ x, y: y - 0.15 * r(), z: edge(x) + 0.13, s: 0.8 + 0.5 * r(), yaw: -Math.PI / 2 + (r() - 0.5) * 0.7 + (r() < 0.5 ? Math.PI : 0), hue: r(), seed: r(), mode: 1 }); }
  bake(shapes, beds.map(b => b.filter(s => s.z > -9)), 24, mat, depth, into, true); bake(shapes, beds.map(b => b.filter(s => s.z <= -9)), 24, mat, depth, into, false);
}

// ---------------------------------------------------------------- things on the plain
const flat = (c: THREE.Color, light = 0, inkt = 0) => (_u: number, _v: number, _p: THREE.Vector3, d: Dab) => { d.c.copy(c); d.a = light; d.b = 1; d.d = inkt; };
/** A closed parasol: a long furled spindle, its folds wound round the pole. */
export function furled(h: Card, x: number, y: number, z: number, tall: number, seed: number, foot: number, inkt: number) {
  const lean = 0.05 * Math.sin(seed * 5), bend = (p: THREE.Vector3) => { p.x += (p.y - foot) * lean; }, R = 0.17 * Math.sqrt(tall), prof: [number, number][] = [0, 0.05, 0.13, 0.25, 0.4, 0.55, 0.7, 0.84, 0.95, 1].map(v => [R * Math.pow(Math.sin(Math.PI * Math.min(0.985, 0.10 + 0.88 * Math.pow(v, 0.72))), 0.85) + 0.012, y + v * tall]);
  h.turned([[0.05, foot], [0.05, y + 0.1]], 8, x, z, flat(sea, 0.25, inkt + 0.2), 0, bend);
  h.turned(prof, 40, x, z, (u, v, _p, d) => { const f = ((u * 8 + v * 0.8) % 1 + 1) % 1; d.c.copy(f < 0.5 ? ivory : celery).lerp(cobalt, f > 0.86 ? 0.6 : 0); d.a = 0.10 + (f > 0.8 ? 0.7 : 0.12); d.b = 1; d.d = inkt + 0.30 * (1 - Math.abs(f * 2 - 1)); }, 0, (p, u, v) => { const f = (u * 8 + v * 0.8) % 1, k = 0.82 + 0.30 * Math.pow(f, 1.6); p.x *= k; p.z *= k; bend(p); });
  h.turned([[0.085, 0], [0.095, 0.05], [0.085, 0.10]], 10, x, z, flat(cobalt, 0.6, 0.2), y + tall * 0.42, p => { p.x *= 1.9 * R / 0.2 * 0.62; p.z *= 1.9 * R / 0.2 * 0.62; p.x += (y + tall * 0.42 - foot) * lean; });
  h.turned([[0.03, 0], [0.055, 0.10], [0.02, 0.20], [0.004, 0.42]], 8, x, z, flat(cobalt, 1.2, 0.1), y + tall - 0.03, p => { p.x += (y + tall - foot) * lean; });
}
export function things(into: THREE.Object3D) {
  const near = new Cards(30), far = new Cards(80);
  // A paper fastener on every hour line, where it leaves the path.
  for (let i = -4; i * HOUR < 262; i++) { const x = i * HOUR, y = landY(x + 0.01, FOLD), y2 = landY(x - 0.2, FOLD); if (y === null || y2 === null || y < LOW || y2 < LOW) continue; near.at(x).turned([[0.21, 0], [0.205, 0.035], [0.15, 0.09], [0.07, 0.12], [0.002, 0.125]], 16, x, FOLD, (_u, v, _p, d) => { d.c.copy(v > 0.5 ? mist : blue); d.a = 0.5 + 0.9 * v; d.b = 1; d.d = 0.25 + 0.3 * (1 - v); }, y + 0.01); }
  // The hours themselves, inlaid in dark card. They lie flat, so they are cut very long.
  for (const { x, n } of NUMERALS) for (let i = 0; i < n; i++) { const px = x + (i - (n - 1) / 2) * 2.1, y = landY(px, -6)! + 0.035, h = near.at(px); for (const [w, z0, z1] of [[0.78, -3.3, -16.2], [1.62, -2.75, -3.3], [1.62, -16.2, -18.4]]) h.sheet(1, 8, (u, v, p) => p.set(px + (u - 0.5) * w, y, lerp(z0, z1, v)), (u, _v, _p, d) => { d.c.set(0x4f7fd8); d.a = 0; d.b = u; d.d = 0.62; d.e = 7; }); }
  // Furled parasols: a few tall ones just behind the path, small ones far out for scale. None stands between us and the play.
  for (const [x, z, up, t] of [[17.6, -7.2, 3.1, 3.2], [47.0, -6.4, 2.7, 2.8], [81.6, -7.6, 3.3, 3.3], [110.0, -6.6, 2.9, 3.0], [156.6, -7.4, 3.2, 3.3], [204.6, -6.6, 3.0, 3.0], [230.6, -7.4, 3.0, 3.2]]) { const y = landY(x, z)!; furled(near.at(x), x, y + up, z, t, x, y, 0.12); }
  const r = rng(9); for (let x = -20; x < 330; x += 13 + r() * 17) { const z = -lerp(16, 74, Math.pow(r(), 0.8)), y = landY(x, z); if (y === null || y < LOW) continue; furled(far.at(x), x, y + 2.6 + r() * 1.6, z, 2.4 + r() * 1.2, x, y, 0.12); }
  // On the left the rest of the dial has not been unrolled yet. The roll shows us its open end, so that from the start it is a roll and not a pipe.
  { const h = near.at(-16), turns = 3.35, R0 = 4.75, cx = -14.2, cz = -1.6, co = Math.cos(0.55), si = Math.sin(0.55), turn = (p: THREE.Vector3, x: number, y: number, z: number) => p.set(cx + x * co + z * si, y, cz - x * si + z * co), spiral = (v: number, w: number, p: THREE.Vector3, z: number) => { const a = v * turns * TAU, R = R0 - 1.02 * v * turns + w; turn(p, -Math.sin(a) * R, R0 - Math.cos(a) * R, z); };
    h.sheet(8, 188, (u, v, p) => spiral(v, 0, p, lerp(1.05, -9, u)), (u, v, _p, d) => { const q = v * turns * 14; d.c.copy(ivory); if (Math.floor(q / 4) % 2) d.c.set(0x9fbf95); d.a = q % 4 < 0.35 ? 1.1 : 0.10; d.b = 1; d.d = q % 4 < 0.35 ? 0.9 : 0.05 + 0.5 * smooth(v, 0.25, 0.9); d.e = 8; });
    h.sheet(150, 1, (u, v, p) => spiral(1 - u, lerp(-0.13, 0.13, v), p, 1.1), (u, v, _p, d) => { d.c.copy(ivory); d.a = 0.55; d.b = v; d.d = v < 0.5 ? 0.3 : 0; d.e = u; });
    h.sheet(28, 1, (u, v, p) => turn(p, Math.cos(u * TAU) * 3.8 * v, R0 + Math.sin(u * TAU) * 3.8 * v, -4), (_u, _v, _p, d) => { d.c.copy(ivory); d.d = 0.3; }); }
  const depth = cardDepth('paper'); near.build(cardMat({ cut: 'paper', pin: true, side: THREE.DoubleSide }), into, true, 14, depth); far.build(cardMat({ cut: 'paper', pin: true }), into, false, 80);
}

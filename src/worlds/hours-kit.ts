/** What the Rolling Hours are made of: stacked card, engraved lines and cut paper. One material in several cuts, and a small sheet builder. */
import * as THREE from 'three';
import { NIGHT_GLSL, U, enliven } from '../art';
import { level, type Solid } from '../level';
import { NOISE, base } from './noon-kit';

export const { lerp, clamp, smoothstep: smooth } = THREE.MathUtils;
export const TAU = Math.PI * 2;
export const C = (c: THREE.ColorRepresentation) => new THREE.Color(c);
export const PAPER = { ivory: C(0xeef0dc), celery: C(0xc9d8bd), pale: C(0xdfe7d6), mist: C(0xbccfd0), blue: C(0x9db4d8), cobalt: C(0x3450b4), ink: C(0x24327c), sea: C(0x6fae9f), jade: C(0x3f8f80) };
export const LIGHT = { jade: C(0x1fae8a), sea: C(0x5fd9c0), silver: C(0xdfeef2), deep: C(0x0f5f66), none: C(0x000000) };

/** The far point all hour lines run to: the foot of the blade, x and z. */
export const FAR = { value: new THREE.Vector2(253, -600) };
/** Where the blade really stands just now, x and z, and in z how far dawn has come. */
export const FOOT_AT = { value: new THREE.Vector3(253, -600, 0) };
/** The real camera: while shadows are drawn, `cameraPosition` is the sun's. */
export const EYE = { value: new THREE.Vector3() };
/** Between the front edge and here the ground is drawn square; behind it everything leans to the far point. */
export const FOLD = -1.2;
/** Width of one hour on the dial. */
export const HOUR = 6;

/** pin: where a mark that stands at x on the path has moved to at depth z. dial: the other way round. */
export const PIN = /* glsl */ `uniform vec2 uFar;
float lean01(float z){ return max(0.0, ${FOLD.toFixed(2)} - z) / (-uFar.y + ${FOLD.toFixed(2)}); }
float pin(float x, float z){ return x + (uFar.x - x) * lean01(z); }
float dial(float x, float z){ float k = lean01(z); return (x - uFar.x * k) / max(0.02, 1.0 - k); }`;
/** The blade's shadow. Stuck at noon it is a pool at its foot; when the bell has rung it swings out over the whole plain. x: inside it, y: its bright edges, z: where it has already been. */
const SWING = /* glsl */ `uniform vec3 uFoot;
vec3 swing(vec2 p){ if (uFoot.z < 0.002) return vec3(0.0); vec2 d = p - uFoot.xy; float len = length(d), off = atan(d.y, d.x) - mix(0.2, 2.72, uFoot.z), side = off * len, w = 1.0 + 0.085 * len, on = smoothstep(0.0, 0.05, uFoot.z), fw = fwidth(side); return vec3(smoothstep(w + fw, w * 0.86, abs(side)) * on, smoothstep(0.14 + fw, 0.0, abs(abs(side) - w * 0.96)) * on, smoothstep(0.0, 0.3, -off) * on); }`;

/** Night over the plain and in the sky: ink, jade and sea-green, with silver stars. `raw` is height over the horizon. */
export const HOURS_SKY = /* glsl */ `
vec3 hoursNight(float az, float raw, float t){ float e = max(0.0, raw); vec3 c = mix(vec3(0.006, 0.034, 0.068), vec3(0.003, 0.008, 0.034), smoothstep(0.0, 0.26, e)); c += vec3(0.004, 0.092, 0.078) * exp(-e * 11.0) + vec3(0.04, 0.26, 0.20) * exp(-e * 60.0);
  // Curtains of sea-green, hanging in folds.
  float w = vn(vec2(az * 9.0 + t * 0.02, 1.0)) + 0.5 * vn(vec2(az * 23.0 - t * 0.03, 5.0)), foot = 0.055 + 0.13 * w, up = e - foot, ray = 0.18 + 1.15 * vn(vec2(az * 74.0 + 4.0 * w, t * 0.10)) * (0.35 + 1.0 * vn(vec2(az * 21.0 - t * 0.05, 2.0)));
  float veil = smoothstep(-0.012, 0.016, up) * exp(-max(0.0, up) * 10.5) * ray * smoothstep(0.25, 0.75, vn(vec2(az * 5.3 + 7.0, t * 0.015)) + 0.22); c += veil * mix(vec3(0.05, 0.62, 0.42), vec3(0.03, 0.22, 0.42), smoothstep(0.0, 0.22, up)) * 1.05;
  vec2 q = vec2(az * 3.4 - e * 2.6, e * 4.0 + az * 1.3); float b = exp(-pow((q.y - 1.0 - 0.22 * vn(q * 2.0)) * 2.3, 2.0)), n = fbm(q * 3.4 + 4.0); c += b * (vec3(0.02, 0.10, 0.13) * n + vec3(0.10, 0.34, 0.33) * smoothstep(0.42, 0.78, n) * 0.55);
  for (int k = 0; k < 3; k++) { float fk = float(k); vec2 g = vec2(az, raw) * (24.0 + 36.0 * fk), i = floor(g), f = fract(g) - 0.5; float h = h21(i + fk * 17.0 + 2.0); vec2 o = vec2(h21(i + 3.0), h21(i + 9.0)) - 0.5;
    float d = length(f - o * 0.8), s = smoothstep(0.070 + 0.022 * fk, 0.0, d) * step(0.60 - 0.10 * fk - 0.22 * b, h); c += s * (0.62 + 0.38 * sin(t * (1.0 + h * 2.0) + h * 90.0)) * (2.5 - fk * 0.75) * mix(vec3(0.55, 1.0, 0.88), vec3(0.92, 0.97, 1.0), h21(i + 5.0)); }
  return c; }`;

/** The layers of card the land is made of, from the top down: `kind` 0 a sheet seen from its edge, 1 a fluted board. y is the top of each. */
export interface Layer { y: number; h: number; kind: number; out: number; c: THREE.Color; seed: number }
export const LAYERS: Layer[] = (() => {
  const a: Layer[] = []; let y = 0, n = 0; const put = (h: number, kind: number, out: number, c: THREE.Color) => { a.push({ y, h, kind, out, c, seed: (n++ * 0.377) % 1 }); y -= h; }, { ivory, celery, pale, mist, blue, sea, cobalt } = PAPER;
  for (const [h, kind, out, c] of [[0.30, 0, 0.07, ivory], [0.13, 0, -0.05, blue], [0.17, 0, 0, pale], [0.10, 0, -0.07, sea], [0.16, 0, 0.03, ivory], [0.62, 1, -0.04, ivory], [0.12, 0, 0.05, ivory], [0.10, 0, -0.06, cobalt], [0.22, 0, 0.01, pale], [0.12, 0, -0.04, mist], [0.30, 0, 0.03, ivory], [0.26, 0, -0.02, celery],
    // The floor of the cuts lies here.
    [0.26, 0, 0.09, ivory], [0.12, 0, -0.03, mist], [0.16, 0, 0.02, ivory], [0.80, 1, -0.04, pale], [0.14, 0, 0.05, ivory], [0.10, 0, -0.05, sea], [0.28, 0, 0.02, pale], [0.12, 0, -0.05, blue], [0.34, 0, 0.03, ivory], [0.24, 0, -0.01, celery], [0.95, 1, -0.03, pale], [0.3, 0, 0.04, ivory], [0.3, 0, -0.02, mist],
    // Below here only an upright phone looks: ever thicker boards, going pale.
    [0.6, 0, 0.03, ivory], [0.2, 0, -0.05, blue], [1.3, 1, -0.03, pale], [0.5, 0, 0.03, ivory], [0.3, 0, -0.04, sea], [1.2, 0, 0.01, pale], [0.3, 0, -0.05, blue], [1.9, 1, -0.03, pale], [0.8, 0, 0.03, ivory], [0.4, 0, -0.04, mist], [2.0, 0, 0.01, pale], [0.4, 0, -0.05, blue], [2.6, 1, -0.03, pale], [60, 0, 0, pale]] as [number, number, number, THREE.Color][]) put(h, kind, out, c);
  return a;
})();

// ---------------------------------------------------------------- the lie of the land
export const isSwell = (o: Solid) => o.kind === 'ground' && o.x > 127.9 && o.x + o.w < 145.1;
/** The one hill, as a height over the plain: straight enough to lie on its steps, round where it starts. */
export function swell(x: number, z = 0) { if (x < 126 || x > 145.01) return 0; const s = (x - 128) * 0.25 + 0.1, soft = 0.12, y = x > 140.3 ? 3 : Math.min(3.0, 0.5 * (s + Math.sqrt(s * s + soft * soft)) + 0.0), q = 3.0 - y; return (3.0 - 0.5 * (q + Math.sqrt(q * q + 0.002))) * (1 - smooth(-z, 5, 26)); }
/** The same over one stretch: the hill ends in a cut face, and what starts at its foot is flat. */
export const rise = (q: Stretch, x: number, z = 0) => (q.x0 > 144.9 ? 0 : swell(x, z));
/** Past that face the sheets further down come back from the hill to where they lie elsewhere. */
export const fold = (x: number, z = 0) => (x > 144.9 && x < 151 ? 3 * (1 - smooth(x, 145, 151)) * (1 - smooth(-z, 5, 26)) : 0);
export interface Stretch { x0: number; x1: number; y: number; /** how thick, before it is hollow */ thin?: number }
/** The ground as stretches of one height, left to right; the steps of the swell count as flat. */
export function stretches(): Stretch[] {
  const out: Stretch[] = []; let hill = false;
  for (const o of level.solids.filter(o => o.kind === 'ground' && o.w > 0.5 && o.y + o.h < 5).sort((a, b) => a.x - b.x || b.y - a.y)) {
    if (isSwell(o)) { if (!hill) out.push({ x0: 128, x1: 145, y: 0 }); hill = true; continue; }
    const last = out[out.length - 1], x0 = o.x < 90 && o.x >= 86 && o.y + o.h < -1 ? 94 : o.x; if (o.h <= 1.01) { out.push({ x0: o.x, x1: o.x + o.w, y: o.y + o.h, thin: o.h }); continue; }
    if (last && !last.thin && last.y === o.y + o.h && Math.abs(last.x1 - x0) < 0.01) last.x1 = o.x + o.w; else out.push({ x0, x1: o.x + o.w, y: o.y + o.h });
  }
  return out.sort((a, b) => a.x0 - b.x0);
}

// ---------------------------------------------------------------- sheets
export interface Dab { c: THREE.Color; /** four numbers for the shader; what they mean depends on the cut */ a: number; b: number; d: number; e: number }
const P = new THREE.Vector3(), D: Dab = { c: new THREE.Color(), a: 0, b: 0, d: 0, e: 0 }, N = 13;
type At = (u: number, v: number, p: THREE.Vector3) => void; type Paint = (u: number, v: number, p: THREE.Vector3, d: Dab) => void;
/** Indexed triangles that grow as sheets are added. */
export class Card {
  v = new Float32Array(N * 256); i = new Uint32Array(1024); nv = 0; ni = 0;
  /** cols x rows cells. The front is the side from which u runs right and v runs up. */
  sheet(cols: number, rows: number, at: At, dab: Paint, flip = false) {
    const w = cols + 1, n0 = this.nv, need = (n0 + w * (rows + 1)) * N, ni = this.ni + cols * rows * 6; if (need > this.v.length) { const o = this.v; this.v = new Float32Array(Math.max(need, o.length * 2)); this.v.set(o); } if (ni > this.i.length) { const o = this.i; this.i = new Uint32Array(Math.max(ni, o.length * 2)); this.i.set(o); } const v = this.v;
    for (let r = 0; r <= rows; r++) for (let c = 0; c <= cols; c++) { at(c / cols, r / rows, P); const k = (n0 + r * w + c) * N; v[k] = P.x; v[k + 1] = P.y; v[k + 2] = P.z; }
    for (let r = 0; r <= rows; r++) for (let c = 0; c <= cols; c++) {
      const a = (n0 + r * w + Math.max(0, c - 1)) * N, b = (n0 + r * w + Math.min(cols, c + 1)) * N, e = (n0 + Math.max(0, r - 1) * w + c) * N, f = (n0 + Math.min(rows, r + 1) * w + c) * N, k = (n0 + r * w + c) * N, s = flip ? -1 : 1;
      const ax = v[b] - v[a], ay = v[b + 1] - v[a + 1], az = v[b + 2] - v[a + 2], bx = v[f] - v[e], by = v[f + 1] - v[e + 1], bz = v[f + 2] - v[e + 2], x = ay * bz - az * by, y = az * bx - ax * bz, z = ax * by - ay * bx, l = Math.hypot(x, y, z) * s;
      if (Math.abs(l) > 1e-10) { v[k + 3] = x / l; v[k + 4] = y / l; v[k + 5] = z / l; } else v[k + 4] = 1;
      P.set(v[k], v[k + 1], v[k + 2]); D.a = D.b = D.d = D.e = 0; dab(c / cols, r / rows, P, D); v[k + 6] = D.c.r; v[k + 7] = D.c.g; v[k + 8] = D.c.b; v[k + 9] = D.a; v[k + 10] = D.b; v[k + 11] = D.d; v[k + 12] = D.e;
    }
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const a = n0 + r * w + c, b = a + 1, e = a + w, f = e + 1, t = flip ? [a, f, b, a, e, f] : [a, b, f, a, f, e]; for (const q of t) this.i[this.ni++] = q; }
    this.nv += w * (rows + 1); return this;
  }
  /** A flat box with edges, for strips and pegs: `m` places it. */
  box(w: number, h: number, d: number, m: THREE.Matrix4, dab: Paint) {
    const f = (o: [number, number, number], x: [number, number, number], y: [number, number, number]) => this.sheet(1, 1, (u, v, p) => p.set((o[0] + x[0] * u + y[0] * v) * w, (o[1] + x[1] * u + y[1] * v) * h, (o[2] + x[2] * u + y[2] * v) * d).applyMatrix4(m), dab);
    f([-0.5, -0.5, 0.5], [1, 0, 0], [0, 1, 0]); f([0.5, -0.5, 0.5], [0, 0, -1], [0, 1, 0]); f([-0.5, -0.5, -0.5], [0, 0, 1], [0, 1, 0]); f([-0.5, 0.5, 0.5], [1, 0, 0], [0, 0, -1]); f([0.5, -0.5, -0.5], [-1, 0, 0], [0, 1, 0]); return this;
  }
  /** Something turned: profile [radius, height] from the bottom up, round (x, z). */
  turned(prof: [number, number][], rad: number, x: number, z: number, dab: Paint, y = 0, bend?: (p: THREE.Vector3, u: number, v: number) => void) {
    const m = prof.length - 1; return this.sheet(rad, m, (u, v, p) => { const q = prof[Math.round(v * m)], a = u * TAU; p.set(Math.sin(a) * q[0], q[1], Math.cos(a) * q[0]); bend?.(p, u, v); p.x += x; p.y += y; p.z += z; }, dab);
  }
  geometry() {
    const g = new THREE.BufferGeometry(), b = new THREE.InterleavedBuffer(this.v.slice(0, this.nv * N), N), f = (n: string, s: number, o: number) => g.setAttribute(n, new THREE.InterleavedBufferAttribute(b, s, o)); f('position', 3, 0); f('normal', 3, 3); f('color', 3, 6); f('aMark', 4, 9);
    g.setIndex(new THREE.BufferAttribute(this.i.slice(0, this.ni), 1)); g.computeBoundingSphere(); return g;
  }
}
/** One bin per stretch of x. */
export class Cards {
  m = new Map<number, Card>(); constructor(public size = 24) {}
  at(x: number) { const k = Math.floor(x / this.size); let h = this.m.get(k); if (!h) this.m.set(k, (h = new Card())); return h; }
  /** `reach`: how far to the side leaning may carry things. */
  build(mat: THREE.Material, into: THREE.Object3D, cast = true, reach = 0, depth?: THREE.Material) { for (const h of this.m.values()) { if (!h.ni) continue; const o = new THREE.Mesh(h.geometry(), mat); o.geometry.boundingSphere!.radius += reach; o.castShadow = cast; if (depth) o.customDepthMaterial = depth; o.receiveShadow = true; o.matrixAutoUpdate = false; into.add(o); } this.m.clear(); }
}

// ---------------------------------------------------------------- the material
/** Standing things that fold: flowers lie flat on the card by day and stand up in the night; grass is combed to the right. Shared by picture and shadow. */
/** A bed of cut leaves is baked into one mesh, each vertex knowing where its plant stands. */
const SPRUNG = /* glsl */ `attribute vec4 aAt, aBt; attribute vec4 aLeaf; varying vec4 vLeaf, vWay; uniform vec3 uEye; ${NIGHT_GLSL.replace(/cameraPosition/g, 'uEye')}
vec3 gN; float gUp;
vec3 sprung(vec3 p, vec3 n, float t){ vec3 root = vec3(pin(aAt.x, aAt.z), aAt.y, aAt.z); float s = aAt.w, f = nightField(root + vec3(0.0, 0.5, 0.0)); gUp = 0.0;
  if (aBt.w > 1.5) { // grass
    float g = sin(t * 1.5 - aAt.x * 0.42 + aAt.z * 0.25) + 0.45 * sin(t * 3.7 - aAt.x * 1.1 + p.x * 3.0), n1 = smoothstep(0.4, -1.4, f); gUp = n1; p *= s; p.x += p.y * (0.30 * g + 0.10); p.y *= 1.0 + 0.45 * n1 - 0.12 * g; float c = cos(aBt.x), d = sin(aBt.x); gN = normalize(vec3(n.x * c + n.z * d, n.y, -n.x * d + n.z * c)); return root + vec3(p.x * c + p.z * d, p.y, -p.x * d + p.z * c); }
  if (aBt.w > 0.5) { p *= s; float c = cos(aBt.x), d = sin(aBt.x); p = vec3(p.x * c - p.y * d, p.x * d + p.y * c, p.z); gN = n; gUp = 1.0; return root + p; } // pressed between the sheets
  float late = fract(aBt.z * 7.31) * 0.9, k = clamp((0.55 - late - f) / 1.9, 0.0, 1.0); k = k * k * (3.0 - 2.0 * k); gUp = k; s *= mix(smoothstep(-9.5, -4.0, aAt.z), 1.0, smoothstep(0.0, 0.35, k)); float over = k + 0.16 * sin(k * 3.1416) * k, a = mix(0.035, 1.54, over), hi = p.y * s; p *= s;
  float sway = (0.05 * sin(t * 1.1 + aAt.x * 0.5 + aAt.z) + 0.03 * sin(t * 2.3 + aBt.z * 40.0)) * k; p.x += sway * hi * (0.4 + 0.12 * hi) + 0.05 * k * hi * hi * 0.35 * (aBt.z - 0.4);
  vec3 q = vec3(p.x, p.y * sin(a) + p.z * cos(a), -p.y * cos(a) + p.z * sin(a)); gN = normalize(vec3(n.x, n.z * cos(a) + n.y * sin(a), n.z * sin(a) - n.y * cos(a))); float c = cos(aBt.x), d = sin(aBt.x); gN = vec3(gN.x * c + gN.z * d, gN.y, -gN.x * d + gN.z * c); return root + vec3(q.x * c + q.z * d, q.y + 0.03, -q.x * d + q.z * c); }`;
export type Cut = 'plain' | 'face' | 'paper' | 'leaf';
export interface CardOpts { cut: Cut; /** follow the lean of the hour lines */ pin?: boolean; /** air in front of it, 0..1 */ air?: number; side?: THREE.Side; /** no haze by depth */ clear?: boolean }

const PLAIN = /* glsl */ `
  { float x0 = dial(vWP.x, vWP.z), z = vWP.z, fx = max(1e-4, fwidth(x0)), fz = max(1e-4, fwidth(z)), s = x0 / ${HOUR.toFixed(1)}, far = smoothstep(24.0, 110.0, -z), top = smoothstep(0.5, 0.8, vUp.y);
    // Every second hour is grass, combed; the others are bare card.
    float back = smoothstep(${FOLD.toFixed(1)} + fz, ${FOLD.toFixed(1)} - fz, z), even = clamp(0.5 + sin(3.14159 * s) / max(1e-3, fx * 1.05), 0.0, 1.0) * back, low = vMark.y;
    float fibre = vn(vec2(x0 * 5.0, z * 23.0)) - 0.5, blot = fbm(vec2(x0 * 0.16, z * 0.22)) - 0.5, comb = vn(vec2(x0 * 1.6 + z * 0.4, z * 13.0)), comb2 = vn(vec2(x0 * 0.5, z * 3.1 + 7.0)); float fine = smoothstep(0.10, 0.02, fz), mid = smoothstep(0.7, 0.12, fz);
    vec3 bare = vec3(0.735, 0.765, 0.590) * (1.0 + 0.05 * fibre * fine + 0.11 * blot), lawn = mix(vec3(0.380, 0.535, 0.345), vec3(0.530, 0.665, 0.430), 0.55 * comb * mid + 0.45 * comb2) * (1.0 + 0.10 * blot); paint = mix(bare, lawn, even * (1.0 - low) * 0.92); paint = mix(paint, mix(vec3(0.46, 0.60, 0.565), vec3(0.56, 0.68, 0.61), 0.5 + 0.5 * comb2) * (1.0 + 0.05 * fibre * fine + 0.14 * blot), low);
    // What was cut out still lies about on the floor of the cuts: round punchings and slivers.
    float chad = 0.0, under = 0.0; if (low > 0.5) for (int k = 0; k < 2; k++) { vec2 g = vec2(x0, z * 1.15) * (k == 0 ? 1.3 : 2.6) + float(k) * 7.3, i = floor(g), o = 0.55 * (vec2(h21(i + 3.0), h21(i + 9.0)) - 0.5), f = fract(g) - 0.5 - o; float h = h21(i + 1.7), a = h * 40.0; vec2 q = vec2(f.x * cos(a) - f.y * sin(a), f.x * sin(a) + f.y * cos(a)); q *= h > 0.86 ? vec2(1.0) : vec2(0.45, 2.6); float d = length(q), wide = max(fx, fz) * 1.6; if (h > 0.60) { chad = max(chad, smoothstep(0.17 + wide, 0.17, d)); under = max(under, smoothstep(0.24 + wide, 0.17, length(q - vec2(0.06, 0.05)))); } } chad *= smoothstep(0.3, 0.1, fz); under *= smoothstep(0.3, 0.1, fz) * (1.0 - chad); paint = mix(paint, vec3(0.80, 0.83, 0.68), chad);
    // Hour lines are grooves: the side towards the sun lies in shade, the other catches it.
    float q = (fract(s + 0.5) - 0.5) * ${HOUR.toFixed(1)}, hw = 0.12, aw = max(hw, fx * 0.75), hour = (1.0 - smoothstep(aw - fx * 0.5, aw + fx * 0.5, abs(q))) * hw / aw * mix(1.0, 2.0, far); hour = min(1.0, hour) * mix(1.0, back, low); float shine = (1.0 - smoothstep(0.03, 0.05 + fx, abs(q - 0.14))) * smoothstep(0.05, 0.02, fx);
    float q4 = (fract(s * 4.0 + 0.5) - 0.5) * ${(HOUR / 4).toFixed(2)}, w4 = max(0.016, fx * 0.7), quart = (1.0 - smoothstep(w4 - fx * 0.5, w4 + fx * 0.5, abs(q4))) * 0.016 / w4 * 1.8 * (1.0 - even * (1.0 - low));
    // Rails: lines the other way, ruler-straight, with a track of minutes between the first two.
    #define RAIL(at, hw) ((1.0 - smoothstep(max(hw, fz * 0.75) - fz * 0.5, max(hw, fz * 0.75) + fz * 0.5, abs(z - (at)))) * min(1.0, (hw) / max(hw, fz * 0.75) * 1.3))
    float rail = max(max(RAIL(${FOLD.toFixed(2)}, 0.03), RAIL(-1.72, 0.03)), max(max(RAIL(-9.0, 0.05), RAIL(-9.5, 0.02)), max(RAIL(-26.0, 0.10), RAIL(-27.2, 0.05)))) * (1.0 - low);
    float inTrack = smoothstep(${(FOLD - 0.05).toFixed(2)}, ${(FOLD - 0.05).toFixed(2)} - fz, z) * smoothstep(-1.67 - fz, -1.67, z) * (1.0 - low), beat = clamp(0.5 + sin(3.14159 * s * 12.0) / max(1e-3, fx * 12.0), 0.0, 1.0); paint = mix(paint, bare, inTrack);
    float track = inTrack * beat, track2 = smoothstep(-9.08, -9.08 - fz, z) * smoothstep(-9.42 - fz, -9.42, z) * clamp(0.5 + sin(3.14159 * s * 6.0) / max(1e-3, fx * 6.0), 0.0, 1.0) * (1.0 - low);
    // The very edge is worn pale, with small strokes for the minutes.
    float edge = smoothstep(0.98, 1.06, z) * step(-0.5, z), mm = (fract(s * 12.0 + 0.5) - 0.5) * 0.5, tick = (1.0 - smoothstep(0.012, 0.012 + fx, abs(mm))) * smoothstep(0.55 - fz, 0.55, z) * (1.0 - low) * step(z, 1.5); float five = (1.0 - smoothstep(0.022, 0.022 + fx, abs(q4))) * smoothstep(0.1 - fz, 0.1, z) * (1.0 - low); tick = max(tick * 0.7, five);
    float inkt = max(max(hour * 0.92, quart * 0.5), max(max(rail * 0.62, track * 0.60), max(track2 * 0.45, tick * 0.55))); gInk = inkt * top; paint += shine * 0.10 * top * (1.0 - low); paint = mix(paint, vec3(0.86, 0.88, 0.74), edge * 0.5);
    float foot = smoothstep(1.4, 0.0, vMark.z) * low; gInk = max(gInk, foot * 0.30 + 0.05 * low + under * 0.5) * (1.0 - 0.9 * chad);
    // At night the grooves are full of light, which runs outward from under the wheel.
    float run = 0.5 + 0.5 * sin(length(vec2((x0 - uNights[2].x) * 0.7, z)) * 0.55 - uTime * 2.2), core = (1.0 - smoothstep(aw * 0.32, aw * 0.32 + fx, abs(q))) * mix(1.0, 0.4, far), halo = exp(-abs(q) * 3.6) * (1.0 - far) * (1.0 - low * 0.5);
    vec3 J = vec3(0.012, 0.42, 0.26), S = vec3(0.115, 0.69, 0.53), W = vec3(0.74, 0.86, 0.89);
    gLum = (J * halo * (0.30 + 0.35 * run) * mix(0.4, 1.0, back) + (S * hour * (1.0 + 1.3 * pow(run, 3.0)) + W * core * hour * (0.8 + 1.8 * pow(run, 4.0))) * mix(0.42, 1.0, back) + S * quart * 1.0 + S * (rail * 0.85 + track * 0.42 + track2 * 0.35) + S * tick * 0.95) * top;
    // Dew, and a slow sheen as if the card were wet with sky.
    vec2 g = vec2(x0, z * 1.6) * 3.1, i = floor(g); float hh = h21(i), dew = smoothstep(0.16, 0.0, length((fract(g) - 0.5 - 0.6 * (vec2(h21(i + 3.0), h21(i + 9.0)) - 0.5)) * vec2(1.0, 0.8))) * step(0.90, hh) * smoothstep(0.16, 0.03, max(fx, fz * 0.5)); gLum += W * dew * (0.35 + 0.65 * sin(uTime * (0.7 + hh) + hh * 70.0) * 0.5 + 0.3) * top * 0.9;
    float wash = fbm(vec2(x0 * 0.22 + uTime * 0.05, z * 0.34)); gLum += (vec3(0.004, 0.085, 0.070) * smoothstep(0.35, 0.75, wash) + vec3(0.003, 0.045, 0.036) * even * comb) * top; gDark = mix(vec3(0.016, 0.050, 0.085), vec3(0.010, 0.085, 0.075), even * 0.8) * (0.8 + 0.5 * blot + 0.3 * comb * even); 
    { // The blade's shadow: a pool at its foot for as long as noon lasts.
      gInk = max(gInk, 0.75 * exp(-length(vWP.xz - uFoot.xy) * 0.35) * top); vec3 sw = swing(vWP.xz); gLum *= mix(1.0 + 0.7 * sw.z, 0.04, sw.x); gDark *= 1.0 - 0.85 * sw.x; gLum += vec3(0.45, 0.95, 0.85) * sw.y * 0.9 * top; }
    gHigh = -hour * 0.05 * smoothstep(0.05, 0.015, fx) + 0.012 * comb * even * fine; }`;
const FACE = /* glsl */ `
  { float al = abs(vUp.x) > 0.6 ? vWP.z : vWP.x, kind = vMark.x, v = vMark.y, hh = vMark.z, seed = vMark.w, y = v * hh; vec3 V = vWP - cameraPosition; vec2 r = abs(vUp.x) > 0.6 ? vec2(V.z, V.y) / max(0.05, abs(V.x)) : vec2(V.x, V.y) / max(0.05, abs(V.z)); r = clamp(r, -4.0, 4.0); float fa = max(1e-4, fwidth(al)), fy = max(1e-4, fwidth(y)), fine = smoothstep(0.09, 0.02, fa), sink = smoothstep(-3.4, -8.0, vWP.y);
    if (kind < 0.5) { float f = vn(vec2(al * 2.0 + seed * 40.0, y * 46.0)), g = vn(vec2(al * 14.0, y * 90.0 + seed * 9.0)), n = vn(vec2(al * 0.35 + seed * 90.0, 1.0)); paint = vColor.rgb * (0.86 + 0.14 * f * fine + 0.05 * g * fine + 0.10 * (n - 0.5)); float gap = smoothstep(max(0.035, fy * 1.2), 0.0, hh - y), crown = smoothstep(max(0.03, fy), 0.0, y); gInk = gap * 0.85 + 0.05 * (1.0 - f) * fine; paint += crown * 0.05; gHigh = 0.012 * f * fine;
      float lip = step(4.5, seed); if (lip > 0.5) { float l = smoothstep(0.035, 0.05, y) * smoothstep(0.15, 0.13, y); gInk = max(l * 0.94, gap * 0.8); paint = vec3(0.78, 0.80, 0.64) * (0.94 + 0.08 * f); gLum = vec3(0.06, 0.60, 0.42) * l * 0.9 + vec3(0.7, 0.86, 0.89) * smoothstep(0.022, 0.0, abs(y - 0.09)) * 1.1; }
      gDark = vColor.rgb * vec3(0.030, 0.105, 0.135) * (0.8 + 0.4 * f); gLum += vec3(0.010, 0.30, 0.22) * gap * 0.55; }
    else { // Fluted board: a wavy sheet between two flat ones, and long hollows that run away behind it.
      float P = hh * 1.75, th = 0.026 + 0.020 * hh; vec2 q = vec2(al, y), d = vec2(r.x, -r.y); float A = hh * 0.5 - th;
      #define WAVE(x) (hh * 0.5 + A * sin(6.28318 * (x) / P + seed * 6.0 + 0.5 * sin((x) * 0.21)))
      float slope = sqrt(1.0 + pow(6.28318 * A / P * cos(6.28318 * al / P + seed * 6.0 + 0.5 * sin(al * 0.21)), 2.0)), w0 = (q.y - WAVE(q.x)) / slope, rib = 1.0 - smoothstep(th - max(fa, fy) * 0.6, th + max(fa, fy) * 0.6, abs(w0)), side = sign(w0), deep = 2.6, t = 0.0;
      for (int k = 0; k < 8; k++) { float was = t; t += 0.05 + 0.055 * float(k); vec2 p = q + d * t; if (p.y < 0.0 || p.y > hh || (p.y - WAVE(p.x)) * side < 0.0) { float a = was, b = t; for (int j = 0; j < 4; j++) { float m = 0.5 * (a + b); vec2 u = q + d * m; if (u.y < 0.0 || u.y > hh || (u.y - WAVE(u.x)) * side < 0.0) b = m; else a = m; } deep = b; break; } }
      float shade = exp(-deep * 1.5), up = side > 0.0 ? 0.75 : 1.0, line = 0.5 + 0.5 * sin(deep * 22.0); paint = vColor.rgb * (0.80 + 0.05 * line * fine) * up; gInk = clamp(0.90 - 0.86 * shade, 0.0, 0.93); paint = mix(paint, vColor.rgb * 0.94 * (0.93 + 0.1 * vn(vec2(al * 6.0, y * 40.0))), rib); gInk = mix(gInk, 0.03, rib); float seam = smoothstep(0.07, 0.0, min(y, hh - y)) * (1.0 - rib); gInk = max(gInk, seam * 0.55);
      float cell = h21(vec2(floor(al / P + seed * 0.95), floor(seed * 40.0 + 0.5))), pulse = 0.72 + 0.28 * sin(uTime * (0.5 + cell) + cell * 40.0); vec3 glow = mix(vec3(0.010, 0.42, 0.30), vec3(0.03, 0.30, 0.42), step(0.55, cell)); gLum = glow * (0.10 + 1.15 * smoothstep(0.1, 2.2, deep)) * pulse * (1.0 - rib) * (0.5 + 0.5 * cell) + vec3(0.09, 0.42, 0.36) * rib * 0.16; gDark = vColor.rgb * mix(vec3(0.010, 0.050, 0.070), vec3(0.045, 0.150, 0.175), rib); }
    gLum *= 1.0 - 0.75 * sink; }`;
/** Folded and cut paper of any colour. aMark: x how strongly it shines at night, y how near its edge, z cobalt drawn on by day, w run along it. */
const SOLID = /* glsl */ `
  { float f = vn(vRaw.xy * vec2(3.0, 9.0) + vRaw.z * 5.0), g = vn(vRaw.xy * 21.0 + vRaw.z * 13.0), fine = smoothstep(0.08, 0.02, length(fwidth(vRaw))); paint = vColor.rgb * (0.95 + 0.07 * f + 0.05 * (g - 0.5) * fine); gInk = vMark.z; gLum = vColor.rgb * (0.35 + 0.65 * vColor.rgb) * vMark.x * (0.6 + 0.6 * vMark.y) * vec3(0.42, 0.95, 0.85); gDark = vColor.rgb * vec3(0.05, 0.15, 0.19);
    if (vMark.w > 7.5) { // The blade's side: engraved like the face of an instrument.
      float y = vRaw.y, z = vRaw.z, w = max(fwidth(y), fwidth(z)), k = y / 1.5, r = length(vec2(z * 0.55 - 6.0, y - 3.0)); float l = smoothstep(0.05 + w, 0.02, abs(fract(k + 0.5) - 0.5) * 1.5) * 0.45, m = smoothstep(0.04 + w, 0.015, abs(fract(r / 4.0 + 0.5) - 0.5) * 4.0); float tick = smoothstep(0.035 + w, 0.01, abs(fract(z / 0.75 + 0.5) - 0.5) * 0.75) * step(fract(k * 0.5), 0.10); float cut = max(max(l, m), tick * 0.8) * smoothstep(0.5, 0.1, w); paint = vColor.rgb * (0.86 + 0.16 * f + 0.10 * (fbm(vec2(z * 0.4, y * 0.5)) - 0.5)); gInk = clamp(vMark.z + cut * 0.55, 0.0, 1.0); gLum = vec3(0.05, 0.74, 0.48) * cut * 0.75 + vec3(0.004, 0.05, 0.05); gDark = vec3(0.008, 0.045, 0.075) * (0.7 + 0.5 * f); }
    else if (vMark.w > 6.0) { float e = min(vMark.y, 1.0 - vMark.y), b = smoothstep(0.09, 0.05, e); gLum = mix(vec3(0.010, 0.26, 0.20), vec3(0.40, 0.95, 0.80), b) * 0.9; gInk += b * 0.3; gDark = vec3(0.0, 0.03, 0.03); } }`;
/** Cut leaves. aLeaf: x -1..1 across, y 0..1 up, z light, w tone. */
const LEAF = /* glsl */ `
  { float a = abs(vLeaf.x), fa = fwidth(vLeaf.x), rim = smoothstep(0.62 - fa, 0.90, a), rib = 1.0 - smoothstep(0.04, 0.10 + fa, a), up = vLeaf.y, hue = vWay.y, k = vWay.x; vec3 J = vec3(0.004, 0.40, 0.20), S = vec3(0.05, 0.74, 0.48), W = vec3(0.74, 0.90, 0.92), T = vec3(0.02, 0.24, 0.46), low = hue < 0.4 ? J : hue < 0.7 ? vec3(0.004, 0.30, 0.30) : T, high = hue < 0.4 ? mix(S, vec3(0.22, 0.86, 0.46), 0.5 - hue) : hue < 0.7 ? S : vec3(0.10, 0.56, 0.86), col = mix(low, high, smoothstep(0.25, 1.0, up));
    if (vWay.w > 1.5) { paint = mix(vec3(0.26, 0.42, 0.30), mix(vec3(0.60, 0.74, 0.46), vec3(0.78, 0.84, 0.62), hue), smoothstep(0.0, 0.75, up)); gInk = 0.38 * smoothstep(0.45, 0.0, up); gLum = mix(J * 0.05, mix(S, W, hue * hue * 0.8), pow(up, 2.6)) * (0.10 + 0.75 * k); gDark = vec3(0.004, 0.040, 0.042) * (0.5 + up); }
    else { float haze = vWay.z; paint = mix(vec3(0.74, 0.79, 0.64), vec3(0.50, 0.66, 0.60), vLeaf.w) * (0.97 - 0.05 * rib); gInk = clamp(rim * 0.42 + rib * 0.20, 0.0, 0.6); if (vWay.w > 0.5) { gInk = clamp(0.30 + 0.45 * rim + 0.3 * rib, 0.0, 0.85); }
      float spark = smoothstep(1.2, 1.9, vLeaf.z); gLum = (col * (0.02 + 0.30 * up * up + rim * (0.22 + 0.95 * up * up) + rib * (0.12 + 0.45 * up * up)) * min(vLeaf.z, 1.3) + W * (spark * 0.85 * (0.7 + 0.3 * sin(uTime * 1.3 + vWP.x * 3.0)) + rim * smoothstep(0.75, 1.0, up) * 0.35)) * (0.35 + 0.65 * k); gLum = mix(gLum, vec3(0.004, 0.07, 0.07) * (0.6 + rim), haze); gDark = mix(low * 0.050 + vec3(0.002, 0.010, 0.026), vec3(0.003, 0.026, 0.038), haze); }
    vec3 sw = swing(vWP.xz); gLum *= 1.0 - 0.92 * sw.x; gDark *= 1.0 - 0.8 * sw.x; }`;

/** Paper that knows noon and night. */
export function cardMat(o: CardOpts) {
  const m = enliven(new THREE.MeshStandardMaterial({ vertexColors: o.cut !== 'leaf', roughness: 0.95, side: o.side ?? THREE.FrontSide, shadowSide: THREE.DoubleSide, envMapIntensity: 0.35 }), { rim: 0 }), first = m.onBeforeCompile, leaf = o.cut === 'leaf';
  m.onBeforeCompile = (sh, r) => {
    first.call(m, sh, r); Object.assign(sh.uniforms, { uHor: base().uHor, uFar: FAR, uEye: EYE, uFoot: FOOT_AT });
    sh.vertexShader = sh.vertexShader.replace('uniform vec3 uHero;', `uniform vec3 uHero; varying vec3 vRaw, vUp; ${PIN} ${leaf ? SPRUNG : 'attribute vec4 aMark; varying vec4 vMark;'}`);
    if (leaf) sh.vertexShader = sh.vertexShader.replace('#include <beginnormal_vertex>', 'vec3 leafAt = sprung(position, normal, uTime); vec3 objectNormal = gN;').replace('#include <begin_vertex>', `vec3 transformed = leafAt; vRaw = position; vUp = gN; vLeaf = aLeaf; vWay = vec4(gUp, aBt.y, aBt.w > 1.5 ? 0.0 : smoothstep(-7.0, -30.0, aAt.z), aBt.w);`);
    else sh.vertexShader = sh.vertexShader.replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nvUp = objectNormal;').replace('#include <begin_vertex>', `#include <begin_vertex>\nvRaw = position; vMark = aMark; ${o.pin ? 'transformed.x = pin(position.x, position.z);' : ''}`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vRaw, vUp; ${leaf ? 'varying vec4 vLeaf, vWay;' : 'varying vec4 vMark;'} uniform float uTime; uniform vec3 uHor, uHero; float gInk, gHigh; vec3 gLum, gDark; ${NOISE} ${PIN} ${SWING} ${HOURS_SKY}`)
      .replace('gLife = lifeAt(vWP.xy);', /* glsl */ `gLife = 0.0; gInk = 0.0; gHigh = 0.0; gLum = vec3(0.0); gDark = vec3(0.01, 0.04, 0.06); vec3 paint = vec3(0.8); ${{ plain: PLAIN, face: FACE, paper: SOLID, leaf: LEAF }[o.cut]} diffuseColor.rgb = paint;`)
      .replace(/vec3 day = mix\(vec3\(l\)[^;]+; day = mix\(day, vec3\(0\.96, 0\.88, 0\.78\)[^;]+;/, 'vec3 day = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.14, 0.23, 0.72) + vec3(0.010, 0.022, 0.13), clamp(gInk, 0.0, 1.0));')
      .replace('diffuseColor.rgb * vec3(0.13, 0.17, 0.44) + vec3(0.004, 0.006, 0.020)', 'gDark')
      .replace('#include <normal_fragment_maps>', /* glsl */ `#include <normal_fragment_maps>
        ${o.cut === 'plain' || o.cut === 'face' ? '{ vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition), a = cross(sy, normal), b = cross(normal, sx); float det = dot(sx, a); vec3 g = sign(det) * (dFdx(gHigh) * a + dFdy(gHigh) * b); normal = normalize(abs(det) * normal - g); }' : ''}`)
      .replace('#include <emissivemap_fragment>', /* glsl */ `#include <emissivemap_fragment>
        { totalEmissiveRadiance += gLum * gLife * smoothstep(0.0, -0.9, gEdge); float side = pow(1.0 - abs(dot(normalize(normal), normalize(vViewPosition))), 3.0); totalEmissiveRadiance += ${o.cut === 'plain' ? 'vec3(0.0)' : 'vec3(0.02, 0.16, 0.13) * side * gLife'};
          // His own lantern warms whatever he stands beside in the dark.
          vec3 L = uHero + vec3(0.0, 0.7, 0.5) - vWP; float q = dot(L, L); totalEmissiveRadiance += (gDark * 2.2 + 0.03) * vec3(1.0, 0.44, 0.14) * gLife * 1.6 * (0.25 + 0.75 * max(0.0, dot(normalize(normal), mat3(viewMatrix) * (L / sqrt(q + 0.01))))) / (1.0 + q * 0.42); }`)
      // Hard cobalt wherever the sun does not reach.
      .replace('#include <opaque_fragment>', /* glsl */ `{ const vec3 Y = vec3(0.3, 0.59, 0.11); float sun = dot(reflectedLight.directDiffuse, Y) / max(0.02, dot(diffuseColor.rgb, Y)), lit = smoothstep(0.03, 0.42, sun); vec3 day = reflectedLight.directDiffuse * vec3(0.90, 0.95, 0.93) + reflectedLight.indirectDiffuse * mix(vec3(0.46, 0.80, 1.80), vec3(0.95, 1.0, 0.90), lit) + totalEmissiveRadiance; day = min(day, vec3(1.10, 1.12, 1.02)); outgoingLight = mix(day, outgoingLight - totalSpecular * 0.9, gLife);
        // Along the edge of a thin sliver the colours run far past their ends, and one such dot would bloom like a lamp.
        outgoingLight = clamp(outgoingLight, vec3(0.0), vec3(5.0)); }
        #include <opaque_fragment>`)
      .replace(/float fogFactor = smoothstep[^;]+;/, /* glsl */ `vec3 fv = vWP - cameraPosition; float fr = fv.y / max(0.05, length(fv.xz)), deep = -vWP.z, fogFactor = max(${(o.air ?? 0).toFixed(3)}, ${o.clear ? '0.0' : `smoothstep(${o.cut === 'plain' ? '40.0, 380.0' : '26.0, 230.0'}, deep)`}); float gone = ${o.cut === 'face' ? '0.80 * smoothstep(-3.6, -8.6, vWP.y) + 0.20 * smoothstep(-9.0, -24.0, vWP.y)' : '0.0'};
        vec3 dayFog = ${o.cut === 'plain' ? 'vec3(0.80, 0.845, 0.70)' : 'uHor'}, nightFog = vec3(0.0); if (gLife > 0.01) { ${o.clear ? '' : 'fogFactor = mix(fogFactor, max(fogFactor, smoothstep(14.0, 120.0, deep) * 0.94), gLife);'} nightFog = mix(vec3(0.004, 0.046, 0.058), hoursNight(atan(fv.x, -fv.z) + cameraPosition.x * 0.0009, 0.0, uTime), 0.12 + 0.75 * smoothstep(50.0, 230.0, deep)); } fogFactor = max(fogFactor, gone);`)
      .replace('uNoon > 0.5 ? mix(fogColor, uInk, gLife) : fogColor', 'mix(dayFog, nightFog, gLife) + rimGlow(gEdge)');
  };
  const key = 'hours' + JSON.stringify([o.cut, o.pin, o.air, o.clear]); m.customProgramCacheKey = () => key; return m;
}
/** Shadows of what is placed in the vertex shader. */
export function cardDepth(cut: Cut) {
  const m = new THREE.MeshDepthMaterial({ side: THREE.DoubleSide }), leaf = cut === 'leaf'; m.onBeforeCompile = sh => { Object.assign(sh.uniforms, U, { uFar: FAR, uEye: EYE });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\nuniform float uTime; ${PIN} ${leaf ? SPRUNG : ''}`).replace('#include <begin_vertex>', leaf ? 'vec3 transformed = sprung(position, vec3(0.0, 0.0, 1.0), uTime);' : 'vec3 transformed = vec3(pin(position.x, position.z), position.yz);'); }; m.customProgramCacheKey = () => 'hoursdepth' + leaf; return m;
}


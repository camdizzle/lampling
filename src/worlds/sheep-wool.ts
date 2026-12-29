/** The sheep: loaves of wool in curls, with dark tired faces and a number painted on each. The near ones are placed one by one, the rest walk by themselves in the vertex shader, and the furthest are painted on cards. */
import * as THREE from 'three';
import { rng } from '../art';
import { C, HUE, TAU, lerp, sheepDepth, sheepMat } from './sheep-kit';

/** Height of the model's back over its feet, and the parts of it. */
export const BACK = 1.3;
const PART = { wool: 0, face: 1, ear: 2, leg: 3, tail: 7, cap: 8, tag: 9 };
const N = 16;
class Fleece {
  v: number[] = []; i: number[] = []; private p = new THREE.Vector3();
  vert(p: THREE.Vector3, n: THREE.Vector3, c: THREE.Color, part: number, a: number, b: number, seed: number, off?: THREE.Vector3) { this.v.push(p.x, p.y, p.z, n.x, n.y, n.z, c.r, c.g, c.b, part, a, b, seed, off?.x ?? 0, off?.y ?? 0, off?.z ?? 0); return this.v.length / N - 1; }
  /** One curl of wool: a dome of radius r, h high, on the point c, looking along n. */
  curl(c: THREE.Vector3, n: THREE.Vector3, r: number, h: number, seg: number, rings: number, part: number, seed: number, tint = HUE.linen) {
    const t = new THREE.Vector3(Math.abs(n.x) < 0.8 ? 1 : 0, Math.abs(n.x) < 0.8 ? 0 : 1, 0).cross(n).normalize(), b = n.clone().cross(t), off = new THREE.Vector3(), q = new THREE.Vector3(), at: number[] = [];
    off.copy(n).multiplyScalar(h); at.push(this.vert(this.p.copy(c).add(off), n, tint, part, 0, 0, seed, off));
    for (let k = 1; k <= rings; k++) for (let j = 0; j < seg; j++) {
      const f = (k / rings) * 1.72, a = ((j + 0.5 * (k % 2)) / seg) * TAU, x = Math.sin(f) * Math.cos(a), y = Math.sin(f) * Math.sin(a), z = Math.cos(f); off.copy(n).multiplyScalar(z * h); this.p.copy(c).addScaledVector(t, x * r).addScaledVector(b, y * r).add(off);
      q.set(0, 0, 0).addScaledVector(t, x / r).addScaledVector(b, y / r).addScaledVector(n, z / h).normalize(); at.push(this.vert(this.p, q, tint, part, (k / rings) * Math.cos(a), (k / rings) * Math.sin(a), seed, off));
    }
    for (let j = 0; j < seg; j++) { const m = (j + 1) % seg; this.i.push(at[0], at[1 + j], at[1 + m]); for (let k = 1; k < rings; k++) { const u = at[1 + (k - 1) * seg + j], w = at[1 + (k - 1) * seg + m], d = at[1 + k * seg + j], e = at[1 + k * seg + m]; if (k % 2) this.i.push(u, d, w, w, d, e); else this.i.push(u, d, e, u, e, w); } }
  }
  sheet(cols: number, rows: number, at: (u: number, v: number, p: THREE.Vector3) => void, c: (u: number, v: number) => THREE.Color, part: number, thin = false) {
    const a = 9, b = 9, seed = 0;
    const w = cols + 1, q: THREE.Vector3[] = [], n = new THREE.Vector3(), e = new THREE.Vector3(), f = new THREE.Vector3(), i0 = this.v.length / N; for (let r = 0; r <= rows; r++) for (let k = 0; k <= cols; k++) { const p = new THREE.Vector3(); at(k / cols, r / rows, p); q.push(p); }
    for (let r = 0; r <= rows; r++) for (let k = 0; k <= cols; k++) { e.copy(q[r * w + Math.min(cols, k + 1)]).sub(q[r * w + Math.max(0, k - 1)]); f.copy(q[Math.min(rows, r + 1) * w + k]).sub(q[Math.max(0, r - 1) * w + k]); n.crossVectors(e, f); if (n.lengthSq() < 1e-12) n.set(1, 0, 0); this.vert(q[r * w + k], n.normalize(), c(k / cols, r / rows), part, a, b, seed); }
    for (let r = 0; r < rows; r++) for (let k = 0; k < cols; k++) { const a0 = i0 + r * w + k, b0 = a0 + 1, c0 = a0 + w, d0 = c0 + 1; this.i.push(a0, b0, d0, a0, d0, c0); if (thin) this.i.push(a0, d0, b0, a0, c0, d0); }
  }
  geometry() { const g = new THREE.InstancedBufferGeometry(), b = new THREE.InterleavedBuffer(new Float32Array(this.v), N), f = (n: string, s: number, o: number) => g.setAttribute(n, new THREE.InterleavedBufferAttribute(b, s, o)); f('position', 3, 0); f('normal', 3, 3); f('color', 3, 6); f('aMark', 4, 9); f('aOff', 3, 13); g.setIndex(this.i); return g; }
}
const MID = new THREE.Vector3(-0.07, 0.80, 0), HALF = new THREE.Vector3(1.24, 0.43, 0.56), E = 2.5;
/** Points on the loaf, as far from each other as they can be, with the way they look. */
function seats(n: number, seed: number) {
  const r = rng(seed), all: [THREE.Vector3, THREE.Vector3][] = []; for (let i = 0; i < 1400; i++) {
    const z = r() * 2 - 1, a = r() * TAU, s = Math.sqrt(1 - z * z), d = new THREE.Vector3(Math.cos(a) * s, Math.sin(a) * s, z); d.multiplyScalar(1 / Math.pow(Math.abs(d.x) ** E + Math.abs(d.y) ** E + Math.abs(d.z) ** E, 1 / E)); if (d.y < -0.86) continue;
    const g = new THREE.Vector3(Math.sign(d.x) * Math.abs(d.x) ** (E - 1) / HALF.x, Math.sign(d.y) * Math.abs(d.y) ** (E - 1) / HALF.y, Math.sign(d.z) * Math.abs(d.z) ** (E - 1) / HALF.z).normalize(); all.push([d.multiply(HALF).add(MID), g]);
  }
  const out = [all[0]], far = all.map(() => 9); while (out.length < n) { const last = out[out.length - 1][0]; let best = 0; all.forEach(([p], i) => { far[i] = Math.min(far[i], p.distanceTo(last)); if (far[i] > far[best]) best = i; }); out.push(all[best]); } return out;
}
/** How fine: 0 for the ones he rides, 1 for those close by, 2 for the river. */
export function sheepGeometry(fine: 0 | 1 | 2) {
  const f = new Fleece(), r = rng(77 + fine), [n, seg, rings, size, high] = ([[66, 8, 2, 0.235, 0.115], [24, 6, 2, 0.43, 0.16], [11, 5, 1, 0.54, 0.19]] as const)[fine], V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  f.sheet(fine ? 8 : 14, fine ? 4 : 7, (u, v, p) => { const a = -u * TAU, b = (v - 0.5) * Math.PI, d = V(Math.cos(a) * Math.cos(b), Math.sin(b), Math.sin(a) * Math.cos(b)); d.multiplyScalar(0.985 / Math.pow(Math.abs(d.x) ** E + Math.abs(d.y) ** E + Math.abs(d.z) ** E, 1 / E)); p.copy(d.multiply(HALF).add(MID)); }, () => HUE.powder, PART.wool);
  for (const [p, d] of seats(n, 5)) f.curl(p.clone().addScaledVector(d, -0.02), d, size * (0.86 + 0.3 * r()), high * (0.85 + 0.4 * r()), seg, rings, PART.wool, r());
  f.curl(V(-1.36, 0.92, 0), V(-0.95, 0.3, 0).normalize(), 0.15, 0.17, fine ? 5 : 8, fine ? 1 : 3, PART.tail, 0.3);
  // Face: long, dark, bent a little downwards.
  const skin = HUE.slate, dark = HUE.ink, seg2 = fine === 0 ? 12 : fine === 1 ? 7 : 5, along = fine === 0 ? 8 : 3;
  f.sheet(seg2, along, (u, v, p) => { const a = u * TAU, k = v, end = Math.sqrt(Math.max(0, 1 - Math.pow(Math.max(0, (k - 0.72) / 0.28), 2.4))), r1 = lerp(0.205, 0.118, k ** 0.8) * end, r2 = lerp(0.165, 0.108, k) * end; p.set(1.0 + 0.62 * k, 1.05 - 0.27 * k ** 1.2 + Math.cos(a) * r1 + 0.02 * Math.sin(k * 3.1), Math.sin(a) * r2); }, (_u, v) => (v > 0.8 ? dark : skin), PART.face);
  for (const s of [1, -1]) f.sheet(fine ? 2 : 4, fine ? 2 : 5, (u, v, p) => { const w = (u - 0.5) * 0.19 * Math.sin(Math.PI * Math.min(0.97, 0.12 + v * 0.86)), l = 0.13 + 0.36 * v; p.set(1.08 + w * s, 1.17 - 0.16 * v * v + 0.03 * Math.abs(u - 0.5), s * l); }, () => skin, PART.ear, true);
  if (fine < 2) for (const s of [1, -1]) f.curl(V(1.235, 1.075, s * 0.128), V(0.25, 0.25, s).normalize(), 0.055, 0.032, fine ? 5 : 8, fine ? 1 : 2, PART.face, s > 0 ? 0.5 : 0.6, C(0x5d6da0)); // a heavy lid
  if (!fine) { for (const s of [1, -1]) f.curl(V(1.59, 0.80, s * 0.055), V(0.8, 0.2, s * 0.6).normalize(), 0.018, 0.006, 5, 1, PART.face, 0.7, C(0x0c1230)); for (const s of [1, -1]) f.sheet(5, 1, (u, v, p) => { const a = u * Math.PI; p.set(1.18 + 0.11 * u, 1.055 - 0.022 * Math.sin(a) - 0.014 * v, s * (0.155 - 0.006 * u + 0.004)); }, () => C(0x0c1230), PART.face, true); }
  for (const [x, y, z, k] of fine > 1 ? [[1.08, 1.25, 0, 0.19]] : [[1.02, 1.24, 0.08, 0.13], [1.02, 1.25, -0.08, 0.13], [1.14, 1.255, 0.0, 0.115], [1.20, 1.21, 0.06, 0.08], [1.20, 1.21, -0.06, 0.08]]) f.curl(V(x, y - 0.06, z), V(0.25, 1, z * 2).normalize(), k, k * 0.85, fine ? 6 : 8, fine ? 1 : 3, PART.cap, r());
  if (fine < 2) { const b = V(0, 0, 1); for (const e of [1, -1]) f.sheet(fine ? 1 : 3, 1, (u, v, p) => p.set(1.09 + (u - 0.5) * 0.17 * e, 0.99 + (v - 0.5) * 0.15, 0.40 + 0.012 * e), () => HUE.brass, PART.tag, true); void b; }
  if (fine) for (let i = 0; i < f.v.length; i += N) if ([PART.face, PART.ear, PART.cap].includes(f.v[i + 9])) { const g = fine > 1 ? 1.45 : 1.22; f.v[i] = 1.0 + (f.v[i] - 1.0) * g; f.v[i + 1] = 1.06 + (f.v[i + 1] - 1.02) * g; f.v[i + 2] *= g; }
  const legs: [number, number][] = fine > 1 ? [] : [[0.72, 0.27], [0.78, -0.27], [-0.82, 0.27], [-0.76, -0.27]];
  legs.forEach(([x, z], k) => f.sheet(fine ? 4 : 7, fine ? 1 : 3, (u, v, p) => { const a = -u * TAU, q = 1 - v, w = v > 0.9 ? 0.095 : v < 0.05 ? 0.078 : lerp(0.058, 0.095, v); p.set(x + Math.cos(a) * w + (q > 0.95 ? 0.015 : 0), v * 0.56, z + Math.sin(a) * w); }, (_u, v) => (v < 0.2 ? dark : skin), PART.leg + k));
  return f.geometry();
}

/** Every sheep's joints. P: middle, feet, depth, how much shorter its legs are. Q: stride, 0 lying to 1 standing, 0 still 1 walking 2 galloping, lean. A: over a fence, seed, scale. */
const POSE = /* glsl */ `attribute vec3 aOff;
vec3 pose(vec3 p, vec3 n0, vec4 P, vec4 Q, vec4 A, float yaw, out vec3 n){ n = n0; float part = aMark.x, up = Q.y, go = min(Q.z, 1.0), fast = max(0.0, Q.z - 1.0), ph = Q.x, air = A.x, seed = A.y, down = 1.0 - up;
  if (part < 0.5 || part > 6.5 && part < 7.5) { p -= aOff * down * 0.80; n = normalize(mix(n, normalize(p - vec3(-0.07, 0.62, 0.0)), down * 0.6)); p.y += 0.018 * sin(ph * 2.0 + p.x * 2.0) * go; }
  else if (part < 2.5 || part > 7.5) { if (part > 1.5 && part < 2.5 || part > 8.5) { float l = max(0.0, abs(p.z) - 0.12); p.y += l * (0.95 * air + 0.22 * sin(ph * 2.0 + 0.8) * go - 0.45 * down + 0.30 * fast * sin(ph)); p.x -= l * (0.5 * fast + 0.2 * air); }
    vec3 h = vec3(0.98, 1.02, 0.0), q = p - h; float a = (0.055 + 0.05 * fast) * sin(ph + 0.6) * go - 0.62 * down + 0.16 * air + 0.05 * sin(uTime * 0.7 + seed * 40.0) * (1.0 - go) * up + 0.12 * fast - 0.85 * Q.w, c = cos(a), s = sin(a); q.xy = mat2(c, s, -s, c) * q.xy; n.xy = mat2(c, s, -s, c) * n.xy;
    float t = (0.46 + 0.30 * sin(seed * 50.0 + uTime * (0.23 + 0.1 * seed))) * (1.0 - 0.45 * fast) * up + 0.5 * down; c = cos(t); s = sin(t); q.xz = vec2(q.x * c - q.z * s, q.x * s + q.z * c); n.xz = vec2(n.x * c - n.z * s, n.x * s + n.z * c); p = q + h; p.x -= 0.20 * down; p.y -= 0.12 * down; }
  else { float k = part - 3.0, front = k < 1.5 ? 1.0 : -1.0, off = k < 0.5 ? 0.0 : k < 1.5 ? mix(3.14, 0.7, step(0.5, fast)) : k < 2.5 ? mix(3.14, 3.4, step(0.5, fast)) : mix(0.0, 4.1, step(0.5, fast)); vec3 h = vec3(front > 0.0 ? 0.75 : -0.79, 0.56, 0.0);
    float sw = sin(ph + off), a = sw * (0.42 + 0.42 * fast) * go * (1.0 - air) + air * front * 0.85, lift = max(0.0, cos(ph + off)) * (0.10 + 0.08 * fast) * go * (1.0 - air), foot = P.w + 0.42 * down + lift, l = 1.0 - foot / 0.56; vec3 q = p - h; q.y *= l; float c = cos(a), s = sin(a); q.xy = mat2(c, s, -s, c) * q.xy; n.xy = mat2(c, s, -s, c) * n.xy; p = q + h; p.z *= 1.0 + 0.25 * down; }
  p.y += (0.016 + 0.03 * fast) * sin(ph * 2.0) * go * up; { float c = cos(Q.w), s = sin(Q.w); vec2 q = p.xy - vec2(0.0, 0.9); p.xy = vec2(q.x * c - q.y * s, q.x * s + q.y * c) + vec2(0.0, 0.9); n.xy = vec2(n.x * c - n.y * s, n.x * s + n.y * c); }
  { float c = cos(yaw), s = sin(yaw); p.xz = vec2(p.x * c - p.z * s, p.x * s + p.z * c); n.xz = vec2(n.x * c - n.z * s, n.x * s + n.z * c); } return p * A.z + P.xyz; }`;
const CARRY = 'varying vec3 vModel; varying vec4 vWay; flat varying vec4 vNum;';
/** vWay: x 0 stone to 1 sheep, y seed, z how deep in the crowd, w gallop. vNum: the number, and how many figures it has. */
const WOOL = /* glsl */ `{ float part = vMark.x, up = vWay.x, seed = vWay.y, fur = part < 0.5 || part > 6.5 && part < 8.5 ? 1.0 : 0.0, under = smoothstep(0.95, 0.35, vModel.y), px = length(fwidth(vModel.xy));
  if (fur > 0.5) { vec2 l = vMark.yz; float r = length(l), a = atan(l.y, l.x), w = max(fwidth(l.x), fwidth(l.y)), has = step(r, 2.0), turns = 2.1, s = r * turns - a / 6.28318 * (fract(vMark.w * 7.0) > 0.5 ? 1.0 : -1.0) + vMark.w, d = abs(fract(s) - 0.5) * 2.0 / turns, line = smoothstep(0.085 + w * 1.2, 0.02, d * 0.5) * smoothstep(1.02, 0.80, r) * smoothstep(0.55, 0.12, w * turns) * has;
    float edge = smoothstep(0.50, 1.0, r) * has + (1.0 - has) * mix(1.0, 0.55, step(0.05, vWay.z)); float num = 0.0, cloth = 0.0, hem = 0.0; if (part < 0.5 && vNum.z > 0.5 && vUp.z > 0.05) { float h = vNum.z < 2.5 ? 0.74 : vNum.z < 3.5 ? 0.66 : 0.44, on = smoothstep(0.05, 0.3, vUp.z) * up; vec2 q = (vModel.xy - vec2(-0.10, 0.84)) / h, e = abs(q) - vec2(vNum.z * 0.32 + 0.06, 0.52); num = smoothstep(0.35, 0.62, sum(q * 1.06, vNum.x, vNum.y, vNum.z)) * on; float out0 = length(max(e, 0.0)) + min(max(e.x, e.y), 0.0) - 0.10; cloth = smoothstep(px / h, -px / h, out0) * on; hem = smoothstep(0.030 + px / h, 0.012, abs(out0 + 0.075)) * step(0.45, fract((abs(e.x) > abs(e.y) ? q.y : q.x) * 5.0)) * cloth; }
    paint = mix(vec3(0.99, 0.955, 0.885), vec3(0.95, 0.925, 0.89), fract(seed * 13.0)); gInk = (line * 0.34 + edge * 0.30) * mix(0.25, 1.0, up) + under * mix(0.34, 0.16, step(0.05, vWay.z)); gInk = min(gInk, 0.9); gHigh = -line * 0.012; gSoft = up;
    paint = mix(paint, vec3(0.86, 0.90, 0.95) * (0.92 + 0.12 * vn(vModel.xy * 5.0 + seed * 9.0)), (1.0 - up) * 0.75); // a white stone, a little weathered
    if (up < 0.99) { float lichen = smoothstep(0.66, 0.74, vn(vModel.xy * vec2(3.2, 4.4) + seed * 30.0)) * (1.0 - up) * smoothstep(0.5, 0.9, vModel.y); paint = mix(paint, vec3(0.74, 0.80, 0.78), lichen); }
    // In the crowd some have been through the dye.
    if (vWay.z > 0.05) { float d0 = fract(seed * 71.0); vec3 dye = d0 < 0.09 ? vec3(0.980, 0.520, 0.440) : d0 < 0.18 ? vec3(0.985, 0.760, 0.300) : d0 < 0.27 ? vec3(0.440, 0.680, 0.960) : d0 < 0.34 ? vec3(0.560, 0.830, 0.640) : paint; paint = mix(paint, dye, 0.85); }
    // The number is sewn on: coral for the odd ones, cobalt for the even.
    vec3 patch0 = mod(vNum.y, 2.0) > 0.5 ? vec3(0.830, 0.150, 0.110) : vec3(0.060, 0.170, 0.680); paint = mix(paint, patch0, cloth); paint = mix(paint, vec3(1.0, 0.930, 0.760), max(num, hem * 0.8)); gInk *= 1.0 - cloth;
    gDark = mix(vec3(0.050, 0.110, 0.205), vec3(0.120, 0.205, 0.330), smoothstep(0.35, 1.3, vModel.y)) * (1.0 - 0.45 * edge) * mix(0.62, 1.0, up); gLum = (vec3(0.115, 0.185, 0.275) * (1.0 - edge) * (0.35 + 0.65 * smoothstep(0.5, 1.3, vModel.y)) + vec3(0.30, 0.45, 0.62) * line * 0.55) * up * (1.0 - 0.7 * under); gDark = mix(gDark, patch0 * 0.16, cloth); gLum = mix(gLum, patch0 * 0.10, cloth); gLum = mix(gLum, vec3(1.45, 0.72, 0.16), max(num, hem * 0.35)); gDark *= 1.0 - num; }
  else if (part > 8.5) { paint = vec3(0.70, 0.42, 0.06); gLum = vec3(1.1, 0.55, 0.12); gDark = vec3(0.1, 0.05, 0.01); }
  else { paint = mix(vColor.rgb, vec3(0.16, 0.22, 0.46), min(1.0, vWay.z * 3.0)); float leg = step(2.5, part); gInk = 0.25 * leg * smoothstep(0.2, 0.55, vModel.y); gDark = vColor.rgb * vec3(0.16, 0.22, 0.34) + vec3(0.004, 0.010, 0.022); gLum = vec3(0.012, 0.022, 0.040); }
  // By day whoever cannot be ridden stands back in blue, so that the numbered cream ones and he himself stand out.
  paint *= mix(vec3(1.0), vec3(0.50, 0.63, 0.88), fur * max(step(0.05, vWay.z), 0.6 * (1.0 - step(0.5, vNum.z))));
  { float deep = vWay.z; gInk = min(0.95, gInk + deep * (0.45 + 1.9 * fur * max(smoothstep(0.30, 0.60, abs(vModel.z)), smoothstep(0.85, 1.35, abs(vModel.x + 0.07))))); gDark *= 1.0 - 1.6 * deep * fur * smoothstep(0.34, 0.60, abs(vModel.z)); gLum *= 1.0 - deep; gDark *= 1.0 - 0.6 * deep; } }`;

/* ------------------------------------------------------------------ the ones he rides */

export interface Seat { x: number; /** feet */ y: number; z: number; /** how much shorter its legs are */ low: number; stride: number; up: number; run: number; lean: number; air: number; seed: number; /** 0: none */ number: number; /** towards us */ yaw: number; /** 0 a white stone, 1 a sheep */ sheep: number }
const NEAR = `attribute vec4 iP, iQ, iA, iN; ${POSE}`, own = (body: string) => `vec3 put(out vec3 n){ ${body} }`;
export class Herd {
  mesh: THREE.Mesh; private g: THREE.InstancedBufferGeometry; private a: THREE.InstancedBufferAttribute[]; private n = 0;
  constructor(public max: number, fine: 0 | 1, cast = true) {
    this.g = sheepGeometry(fine); this.a = ['iP', 'iQ', 'iA', 'iN'].map(k => { const a = new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4); a.setUsage(THREE.DynamicDrawUsage); this.g.setAttribute(k, a); return a; });
    const head = NEAR + own('return pose(position, normal, iP, iQ, iA, iA.w, n);');
    this.mesh = new THREE.Mesh(this.g, sheepMat({ name: 'herd', own: true, carry: CARRY, head: NEAR + own('vModel = position; vWay = vec4(iN.w, iA.y, 0.0, iQ.z); vNum = iN; return pose(position, normal, iP, iQ, iA, iA.w, n);'), frag: WOOL }));
    this.mesh.customDepthMaterial = sheepDepth('herd', 'attribute vec4 aMark; ' + head); this.mesh.frustumCulled = false; this.mesh.castShadow = cast; this.mesh.receiveShadow = true; this.mesh.matrixAutoUpdate = false;
  }
  clear() { this.n = 0; }
  put(s: Seat) {
    if (this.n >= this.max) return; const i = this.n++ * 4, [P, Q, A, I] = this.a.map(a => a.array as Float32Array); P.set([s.x, s.y, s.z, s.low], i); Q.set([s.stride % (TAU * 64), s.up, s.run, s.lean], i); A.set([s.air, s.seed, 1, s.yaw], i);
    I.set(s.number > 0 ? [Math.floor(s.number / 1000), s.number % 1000, String(s.number).length, s.sheep] : [0, 0, 0, s.sheep], i);
  }
  done() { this.g.instanceCount = this.n; this.mesh.visible = this.n > 0; for (const a of this.a) { a.clearUpdateRanges(); a.addUpdateRange(0, this.n * 4); a.needsUpdate = true; } }
}

/* ------------------------------------------------------------------ the river */

/** How far the crowd has walked: one clock for all of it, so that it can hurry and stop. */
export const WALKED = { value: 0 };
/** Height of the backs in the wide river, and in the gorge, where they come pouring towards us and down. */
export const RIVER_Y = -2.3, POUR = { back: -1.72, edge: 0.7, z0: -7.4, bend: 0.32, far: 3 };
/** Their way, by how far they have come: level at first, then bending over the edge, then straight down the chalk. [z, y of the backs, how steep] */
export const over = (t: number): [z: number, y: number, tip: number] => { const { back, edge, z0, bend: k, far } = POUR, d = t - (edge - z0), q = Math.max(0, Math.min(d, far)), r = Math.max(0, d - far), a = k * q; return [Math.min(d, 0) + edge + Math.sin(a) / k + r * Math.cos(k * far), back - (1 - Math.cos(a)) / k - r * Math.sin(k * far) - 0.10 * Math.max(0, z0 * -1 - t - 2), a]; };
export interface Walker { x: number; y: number; z: number; speed: number; span: number; seed: number; scale: number }
const ACROSS = `attribute vec4 cA, cB; uniform float uWalked; ${POSE}
vec4 seat(){ float x = mod(cA.x + uWalked * cA.w - uEye.x + cB.x * 0.5, cB.x) - cB.x * 0.5 + uEye.x; return vec4(x, cA.y, cA.z, 0.0); }`, across = own(`vec4 P = seat(); float go = 1.0 - uRest; P.y -= 0.42 * uRest; return pose(position, normal, P, vec4(P.x * 5.4 + cB.y * 30.0, go, go, 0.0), vec4(0.0, cB.y, cB.z, 0.0), 0.16 * sin(cB.y * 90.0), n);`);
/** Sheep that walk along behind the land, for ever, wherever we look. */
export function river(list: Walker[], fine: 1 | 2) {
  const g = sheepGeometry(fine), a = new Float32Array(list.length * 4), b = new Float32Array(list.length * 4); list.sort((p, q) => q.z - p.z).forEach((w, i) => { a.set([w.x, w.y - BACK * w.scale, w.z, w.speed], i * 4); b.set([w.span, w.seed, w.scale, 0], i * 4); }); g.setAttribute('cA', new THREE.InstancedBufferAttribute(a, 4)); g.setAttribute('cB', new THREE.InstancedBufferAttribute(b, 4)); g.instanceCount = list.length;
  const m = new THREE.Mesh(g, sheepMat({ name: 'river', own: true, carry: CARRY, uniforms: { uWalked: WALKED }, head: ACROSS + across.replace('return pose', 'vModel = position; vWay = vec4(1.0, cB.y, 0.20, 0.0); vNum = vec4(4817.0, floor(cB.y * 999.0), cA.z > -30.0 ? 7.0 : 0.0, 0.0); return pose'), frag: WOOL })); m.frustumCulled = false; m.receiveShadow = true; m.matrixAutoUpdate = false; return m;
}
const POURING = `attribute vec4 cA, cB; uniform float uWalked; ${POSE}
vec4 seat(out float tip){ float t = mod(cA.z + uWalked * cA.w, cB.x) + cB.w, d = t - ${(POUR.edge - POUR.z0).toFixed(3)}, k = ${POUR.bend.toFixed(3)}, far = ${POUR.far.toFixed(2)}, q = clamp(d, 0.0, far), r = max(0.0, d - far); tip = k * q; float z = min(d, 0.0) + ${POUR.edge.toFixed(3)} + sin(tip) / k + r * cos(k * far), y = ${POUR.back.toFixed(3)} - (1.0 - cos(tip)) / k - r * sin(k * far) - 0.10 * max(0.0, ${(-POUR.z0 - 2).toFixed(2)} - t);
  return vec4(cA.x + 0.34 * sin(t * 0.42 + cA.x * 0.7) + 0.08 * sin(t * 0.9 + cB.y * 20.0), y - ${BACK.toFixed(2)} + cA.y, z, 0.0); }`, pouring = own(`float tip; vec4 P = seat(tip); float go = 1.0 - uRest; P.y -= 0.42 * uRest; vModel = position; vWay = vec4(1.0, cB.y, 0.16 + 0.10 * smoothstep(2.0, 6.0, P.z), 0.0); vNum = vec4(0.0); return pose(position, normal, P, vec4((cA.z + uWalked * cA.w) * 5.4 + cB.y * 30.0, go, go, -tip * 0.92), vec4(0.0, cB.y, cB.z, 0.0), 1.5708 + 0.30 * sin(cB.y * 90.0), n);`);
/** Sheep that come out of the river towards us and pour down into the gorge between x0 and x1. */
export function pour(x0: number, x1: number, isle: (x: number) => boolean, seed: number, L0: number) {
  const r = rng(seed), list: number[][] = []; for (let x = x0 + 0.65; x < x1 - 0.3; x += 1.28) { const from = isle(x) ? -0.6 - POUR.z0 : 0, L = L0 - from, n = Math.round(L / 2.65), o = r() * 3, v = 0.42 + 0.12 * r(); for (let k = 0; k < n; k++) list.push([x + (r() - 0.5) * 0.25, (r() - 0.5) * 0.2, o + (k * L) / n, v, L, r(), 0.96 + 0.14 * r(), from]); }
  const g = sheepGeometry(1), a = new Float32Array(list.length * 4), b = new Float32Array(list.length * 4); list.forEach((w, i) => { a.set([w[0], w[1], w[2], w[3]], i * 4); b.set([w[4], w[5], w[6], w[7]], i * 4); }); g.setAttribute('cA', new THREE.InstancedBufferAttribute(a, 4)); g.setAttribute('cB', new THREE.InstancedBufferAttribute(b, 4)); g.instanceCount = list.length;
  const m = new THREE.Mesh(g, sheepMat({ name: 'pour', own: true, carry: CARRY, uniforms: { uWalked: WALKED }, head: POURING + pouring, frag: WOOL }));
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3((x0 + x1) / 2, -4, 2), (x1 - x0) / 2 + 14); m.receiveShadow = true; m.matrixAutoUpdate = false; return m;
}
/** The furthest are drawn on cards: a cloud, a face, four short strokes. */
export function cards(list: Walker[]) {
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1.75, -0.1, 0, 1.75, -0.1, 0, 1.75, 1.6, 0, -1.75, 1.6, 0], 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute([0, 0.5, 0.85, 0, 0.5, 0.85, 0, 0.75, 0.65, 0, 0.75, 0.65], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
  const a = new Float32Array(list.length * 4), b = new Float32Array(list.length * 4); list.sort((p, q) => q.z - p.z).forEach((w, i) => { a.set([w.x, w.y - BACK * w.scale, w.z, w.speed], i * 4); b.set([w.span, w.seed, w.scale, 0], i * 4); }); g.setAttribute('cA', new THREE.InstancedBufferAttribute(a, 4)); g.setAttribute('cB', new THREE.InstancedBufferAttribute(b, 4)); g.instanceCount = list.length;
  const m = new THREE.Mesh(g, sheepMat({ name: 'cards', own: true, air: [60, 260, 60, 420], marks: false, carry: 'varying vec2 vC; varying float vS;', uniforms: { uWalked: WALKED }, head: `attribute vec4 cA, cB; uniform float uWalked; vec3 put(out vec3 n){ float x = mod(cA.x + uWalked * cA.w - uEye.x + cB.x * 0.5, cB.x) - cB.x * 0.5 + uEye.x; n = normal; vC = position.xy; vS = cB.y; return position * cB.z * vec3(1.0, 1.0 - 0.3 * uRest, 1.0) + vec3(x, cA.y + 0.05 * sin(x * 5.0 + cB.y * 30.0) * (1.0 - uRest), cA.z); }`,
    frag: /* glsl */ `{ vec2 p = vC; float w = max(1e-3, fwidth(p.x)), b = 9.0; for (int i = 0; i < 6; i++) { float f = float(i), h = h21(vec2(f, vS * 50.0)); b = min(b, length((p - vec2(-1.05 + f * 0.40, 0.80 + 0.12 * h + 0.10 * sin(f * 1.3))) * vec2(1.0, 0.95)) - 0.40 - 0.06 * h); } float head = length((p - vec2(1.28, 0.98)) * mat2(0.86, 0.5, -0.5, 0.86) * vec2(0.72, 1.2)) - 0.25; float legs = max(abs(abs(abs(p.x) - 0.75) - 0.09) - 0.05, max(p.y - 0.5, -p.y)); float in0 = min(b, min(head, legs)); if (in0 > w * 0.6) discard;
      bool wool = b < head && b < legs; float d0 = fract(vS * 71.0); paint = wool ? (d0 < 0.09 ? vec3(0.980, 0.620, 0.560) : d0 < 0.18 ? vec3(0.985, 0.820, 0.480) : d0 < 0.27 ? vec3(0.560, 0.750, 0.960) : vec3(0.975, 0.945, 0.885)) : vec3(0.10, 0.14, 0.30); if (wool) paint *= vec3(0.54, 0.67, 0.90); gInk = wool ? 0.42 * smoothstep(0.75, 0.30, p.y) + 0.30 * smoothstep(-0.10, 0.0, b) : 0.0; gSoft = 1.0; gDark = wool ? mix(vec3(0.040, 0.095, 0.180), vec3(0.130, 0.220, 0.340), smoothstep(0.4, 1.25, p.y)) : vec3(0.008, 0.018, 0.040); gLum = wool ? vec3(0.14, 0.21, 0.30) * smoothstep(0.55, 1.25, p.y) : vec3(0.0); }`, opts: { side: THREE.DoubleSide } }));
  m.frustumCulled = false; m.receiveShadow = false; m.matrixAutoUpdate = false; return m;
}

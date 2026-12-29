/** The land of the counting: a causeway of white chalk under short turf, scratched all over with tallies, and round it a river of sheep as wide as the world. */
import * as THREE from 'three';
import { rng } from '../art';
import { level } from '../level';
import { C, EYE, HUE, Heap, Heaps, TAU, clamp, lerp, sheepMat, smooth, type Paint } from './sheep-kit';
import { RIVER_Y, WALKED, cards, pour, over, river, type Walker } from './sheep-wool';

export const BANK = { front: 1.35, back: -5.6 };
/** The land as he meets it: stretches of level ground, from the left. */
export const LAND: [x0: number, x1: number, top: number][] = [[-60, -22, 9], [-22, 15, 0], [15, 41, -1.5], [41, 56, 0], [70.8, 77.2, -1.5], [92, 105, 0], [105, 135, -1.5], [135, 256, 0], [256, 300, 9]];
export const GORGE: [number, number] = [56, 92];
/** How high the land is at x, or null in the gorge. */
export const topAt = (x: number) => { for (const [a, b, y] of LAND) if (x >= a && x < b) return y; return null; };
const wob = (x: number, k: number) => 0.5 * Math.sin(x * 0.9 + k) + 0.3 * Math.sin(x * 2.3 + k * 2.1) + 0.2 * Math.sin(x * 5.1 + k * 3.7);

/** aMark. x: 0 chalk, 1 turf. y: how far under the edge. z: a number for the piece. w: shade from things close by. */
const landMat = () => sheepMat({ name: 'land', air: [30, 170, 20, 150], frag: /* glsl */ `{ float turf = vMark.x, down = vMark.y, px = length(fwidth(vRaw.xy)); vec2 q = abs(vUp.z) > 0.6 ? vRaw.xy : abs(vUp.x) > 0.6 ? vec2(vRaw.z * 1.0 + 40.0, vRaw.y) : vRaw.xz;
  if (turf < 0.5) { float lay = q.y + 0.10 * sin(q.x * 0.35) + 0.05 * sin(q.x * 1.3 + 2.0), k = lay / 1.35, row = floor(k), f = fract(k), n = vn(q * vec2(1.1, 2.6)), m = vn(q * vec2(5.0, 9.0) + 4.0);
    float bed = h21(vec2(row, 11.0)); vec3 dye = bed < 0.28 ? vec3(0.300, 0.590, 0.970) : bed < 0.52 ? vec3(0.960, 0.420, 0.400) : bed < 0.72 ? vec3(0.980, 0.690, 0.290) : vec3(0.985);
    // White on top; the deeper, the more colour the sea has left in it.
    paint = mix(vec3(0.905, 0.930, 0.970), vec3(0.985, 0.985, 0.985), smoothstep(0.25, 0.8, n)); paint = mix(paint, dye * (0.94 + 0.08 * n), 0.90 * smoothstep(0.35, 1.2, down)); paint *= 0.975 + 0.05 * m; float seam = smoothstep(0.035 + px, 0.0, abs(f - 0.5) * 1.35 - 0.012 * m) * (0.35 + 0.65 * vn(vec2(q.x * 0.8, row))); 
    // Flint: dark nodules in white rinds, lying in rows as they do in chalk.
    vec2 c = vec2(q.x / 0.62 + row * 0.37, (f - 0.5) * 1.35 / 0.30), i = floor(c + vec2(0.0, 0.5)); float h = h21(vec2(i.x, row * 3.0 + i.y)); vec2 o = vec2(i.x + 0.5 + 0.3 * (fract(h * 9.0) - 0.5), i.y); float r = length((c - o) * vec2(1.0 + 0.8 * fract(h * 5.0), 0.95)) + 0.10 * (vn(q * 9.0) - 0.5), size = 0.20 + 0.20 * fract(h * 13.0), has = step(0.55, h) * step(abs(i.y), 0.1);
    float rind = smoothstep(size + 0.10 + px * 2.0, size + 0.05, r) * has, core = smoothstep(size + px * 2.0, size - 0.03, r) * has; paint = mix(paint, vec3(1.0), rind); paint = mix(paint, vec3(0.30, 0.37, 0.56) * (0.8 + 0.5 * vn(q * 14.0)), core);
    float cx = q.x / 1.9 + 0.16 * sin(q.y * 1.7) + 0.05 * sin(q.y * 6.0), ci = floor(cx), ch = h21(vec2(ci, 5.0)), crack = smoothstep(0.012 + px * 0.6, 0.0, abs(fract(cx) - 0.2 - 0.6 * ch)) * step(0.45, ch) * smoothstep(0.42, 0.6, vn(vec2(ci * 3.0, q.y * 0.55 + ch * 20.0))) * (1.0 - rind);
    // Ammonites: curls that were here long before the wool.
    vec2 ac = vec2(q.x / 6.5, (q.y + 40.0) / 3.1), ai = floor(ac); float ah = h21(ai + 3.0); vec2 ap = (fract(ac) - vec2(0.3 + 0.4 * ah, 0.35 + 0.3 * fract(ah * 7.0))) * vec2(6.5, 3.1); float ar = length(ap), aR = 0.34 + 0.34 * fract(ah * 11.0), at = atan(ap.y, ap.x) + ah * 9.0, shell = 0.0; if (ah > 0.60 && ar < aR) { float lg = log(max(ar, 0.02) / aR), sp = (lg + 0.10) / 0.62 - at / 6.28318, wh = abs(fract(sp) - 0.5) * 2.0, wide = ar * 0.62, fine = px / max(0.02, wide), rib = smoothstep(-0.2, 0.6, sin(at * 21.0 - wh * 1.5)); shell = max(0.30 + 0.34 * rib * smoothstep(0.95, 0.6, wh), smoothstep(0.80 - fine, 0.92, wh)) * smoothstep(aR, aR - 0.02 - px, ar) * smoothstep(0.03, 0.06, ar) * step(0.5, vUp.z); } float marks = tally(vec2(q.x, q.y + 0.10 * sin(q.x * 0.35)) * 1.05, max(0.004, px * 0.7)) * (1.0 - rind) * smoothstep(0.40, 0.70, down) * step(0.5, vUp.z);
    gHigh = 0.02 * shell + 0.03 * n + 0.012 * m - 0.03 * seam - 0.02 * marks - 0.02 * crack + 0.03 * core; gInk = clamp(shell * 0.34 + seam * 0.10 + crack * 0.22 + marks * 0.62 + 0.30 * smoothstep(0.55, 0.0, down) + 0.42 * smoothstep(0.5, 5.0, down) + vMark.w * 0.5, 0.0, 0.95);
    gDark = mix(vec3(0.030, 0.085, 0.165), vec3(0.052, 0.125, 0.215), n) * (1.0 - 0.5 * smoothstep(1.0, 6.0, down)) * (1.0 - 0.45 * vMark.w); gDark = mix(gDark, vec3(0.012, 0.030, 0.075), core); gDark += vec3(0.10, 0.16, 0.22) * pow(max(0.0, dot(vUp, normalize(vec3(0.75, 0.45, 0.1)))), 2.0) * (0.6 + 0.6 * m); gLum = vec3(0.95, 0.46, 0.10) * marks * (0.65 + 0.35 * sin(uTime * 0.8 + floor(q.x) * 1.7)) * smoothstep(5.5, 1.5, down) + vec3(0.02, 0.06, 0.10) * rind + vec3(0.05, 0.16, 0.24) * shell; }
  else { float n = vn(vRaw.xz * vec2(0.55, 0.9)), m = vn(vRaw.xz * vec2(5.0, 11.0)), blades = vn(vRaw.xz * vec2(26.0, 9.0)) * smoothstep(0.10, 0.02, px); paint = mix(vec3(0.150, 0.440, 0.170), vec3(0.380, 0.680, 0.220), smoothstep(0.2, 0.8, n)); paint *= 0.94 + 0.10 * m + 0.10 * (blades - 0.5);
    // Trodden places, where they have all gone up and down counting.
    float path = smoothstep(0.62, 0.30, abs(vRaw.z - 0.05 + 0.18 * sin(vRaw.x * 0.6)) + 0.35 * (m - 0.5)) * step(-0.5, down); paint = mix(paint, vec3(0.86, 0.84, 0.62), path * 0.50); gInk = clamp(vMark.w * 0.6 + 0.12 * smoothstep(0.6, 0.2, m), 0.0, 0.9); gHigh = 0.02 * m + 0.01 * blades;
    gDark = mix(vec3(0.018, 0.070, 0.115), vec3(0.030, 0.105, 0.150), n) * (0.8 + 0.4 * m) + path * vec3(0.022, 0.050, 0.075); gDark *= 1.0 - 0.6 * vMark.w; } }` });

/** Which way a stretch ends: against higher land (nothing to see), or in the open. */
function stretch(h: Heaps, x0: number, x1: number, top: number, islet = false) {
  const { front, back } = BANK, LOW = -25, z1 = islet ? 0.95 : front, z0 = islet ? -2.2 : back, chalk = (deep: (v: number) => number, w = 0): Paint => (u, v, p, d) => { void u; d.c.copy(HUE.chalk); d.a = 0; d.b = deep(v); d.d = top; d.e = w; };
  const lipL = topAt(x0 - 0.01), lipR = topAt(x1 + 0.01), openL = lipL === null || lipL < top, openR = lipR === null || lipR < top; const RND = 0.16;
  for (let a = Math.floor(x0 / h.size) * h.size; a < x1; a += h.size) {
    const s = Math.max(a, x0), e = Math.min(a + h.size, x1); if (e - s < 0.01) continue; const g = h.at(s + 0.01), n = Math.max(2, Math.round((e - s) * 2.2)), X = (u: number) => lerp(s, e, u), end = (x: number) => Math.min(openL ? smooth(x, x0, x0 + 0.35) : 1, openR ? smooth(-x, -x1, -x1 + 0.35) : 1);
    // The cut: bulges and hollows, further out the deeper it goes.
    g.sheet(n, 20, (u, v, p) => { const x = X(u), k = 1 - v, y = lerp(LOW, top - 0.10, 1 - Math.pow(k, 1.9)), d = top - y; p.set(x, y, z1 - 0.12 + 0.10 * wob(x * 0.7, y * 1.3) * Math.min(1, d) + 0.05 * Math.sin(d * 4.6 + x * 0.2) + 0.03 * d); }, chalk(v => (top + 0) - lerp(LOW, top - 0.10, 1 - Math.pow(1 - v, 1.9))));
    // The turf hangs over it in a rounded, ragged edge.
    g.sheet(Math.round((e - s) * 5), 5, (u, v, p) => { const x = X(u), a2 = v * Math.PI * 0.62, hang = (0.16 + 0.12 * (0.5 + 0.5 * wob(x * 1.7, 2)) + 0.10 * Math.max(0, Math.sin(x * 7.3 + 2 * Math.sin(x)))) ; const c = Math.cos(a2), y = top - (v < 0.99 ? (1 - Math.sin(Math.min(Math.PI / 2, a2 * 0.0 + (1 - v) * 0 + v * Math.PI / 2))) : 0) * (RND + hang), z = z1 - 0.05 + Math.cos(v * Math.PI / 2) * 0.13; void c; p.set(x, y, z); }, (_u, v, _p, d) => { d.c.copy(HUE.turf); d.a = 1; d.b = -1; d.e = 0.35 * (1 - v); });
    // The top, dipping away behind.
    g.sheet(Math.round((e - s) * 1.6), 9, (u, v, p) => { const x = X(u), z = lerp(z1 - 0.05, z0, v), k = clamp((v - 0.42) / 0.58, 0, 1); p.set(x, top + (k > 0 ? 0.10 * wob(x * 0.6, 4) * k - 0.34 * k * k * k : 0), z); }, (_u, v, p, d) => { d.c.copy(HUE.turf); d.a = 1; d.b = 0; const near = Math.min(openL ? 9 : p.x - x0, openR ? 9 : x1 - p.x); d.e = 0.55 * Math.exp(-near * 1.6); void v; });
    void end;
  }
  // The two ends, where the land breaks off: seen a little from the side.
  for (const [x, sd, open, low] of [[x0, -1, openL, lipL], [x1, 1, openR, lipR]] as const) { if (!open) continue; const bottom = low ?? LOW, g = h.at(x - sd * 0.1); g.sheet(10, 14, (u, v, p) => { const z = sd > 0 ? lerp(z1 - 0.12, z0, u) : lerp(z0, z1 - 0.12, u), y = lerp(bottom, top - 0.02, v), d = top - y; p.set(x - sd * (0.02 + 0.05 * Math.max(0, wob(z * 1.3, y * 1.7)) + 0.05 * Math.sin(d * 4.6) * Math.min(1, d * 3)), y, z + (Math.abs(z - z1 + 0.12) < 0.01 ? 0.03 * d : 0)); }, chalk(v => top - lerp(bottom, top - 0.02, v), 0.25)); }
}

/** Tufts along the edges, with clover that opens in the dark. */
function grass() {
  const r = rng(8), tuft = new THREE.InstancedBufferGeometry(), pos: number[] = [], kind: number[] = [], idx: number[] = [];
  for (let b = 0; b < 7; b++) { const a = b * 2.4, x = Math.cos(a) * 0.09, z = Math.sin(a) * 0.06, h = 0.55 + 0.45 * ((b * 5) % 7) / 7, lean = Math.cos(a) * 0.28, w = 0.028, i0 = pos.length / 3; for (let k = 0; k <= 2; k++) { const t = k / 2, ww = w * (1 - t * 0.95); for (const s of [-1, 1]) { pos.push(x + lean * t * t + s * ww, h * t, z + Math.sin(a) * 0.15 * t); kind.push(t, b, 0); } } for (let k = 0; k < 2; k++) { const q = i0 + k * 2; idx.push(q, q + 1, q + 3, q, q + 3, q + 2); } }
  { const i0 = pos.length / 3; for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { pos.push(x * 0.125, 0.66 + y * 0.125, 0.10); kind.push(1, 9, 1); } idx.push(i0, i0 + 1, i0 + 2, i0, i0 + 2, i0 + 3); }
  tuft.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); tuft.setAttribute('normal', new THREE.Float32BufferAttribute(pos.map((_, i) => [0, 0.85, 0.52][i % 3]), 3)); tuft.setAttribute('aK', new THREE.Float32BufferAttribute(kind, 3)); tuft.setIndex(idx); const at: number[] = [];
  for (const [x0, x1, top] of LAND) { const isl = top < -1 && x1 - x0 < 8, z1 = isl ? 0.95 : BANK.front, zb = isl ? -2.2 : BANK.back; for (let x = x0 + 0.2; x < x1 - 0.2; x += 0.17 + 0.32 * r() * (0.6 + wob(x, 1) * 0.4)) { const p = r(); if (p < 0.40) at.push(x, top - 0.05, z1 - 0.02 - 0.12 * r(), 0.30 + 0.30 * r()); else if (p < 0.60) at.push(x, top - 0.02, lerp(-1.6, zb * 0.6, r()), 0.35 + 0.35 * r()); else at.push(x, top - 0.36, zb + 0.35 * r(), 0.6 + 0.8 * r()); } }
  const mat = sheepMat({ name: 'grass', own: true, marks: false, side: THREE.DoubleSide, air: [30, 130, 14, 80], carry: 'varying vec3 vK; varying float vR; varying vec2 vF;', head: /* glsl */ `attribute vec3 aK; attribute vec4 aAt; vec3 put(out vec3 n){ n = normal; vK = aK; vR = fract(aAt.x * 13.7); if (aK.z > 0.5 && vR > 0.55) return vec3(aAt.x, -90.0, 0.0); float a = vR * 6.28, c = cos(a), s = sin(a); vec3 p = position; vF = vec2(sign(p.x), (p.y - 0.66) / 0.125); if (aK.z < 0.5) p.xz = vec2(p.x * c - p.z * s, p.x * s + p.z * c); p *= aAt.w; float t = aK.x * aK.x; p.x += t * aAt.w * (0.10 * sin(uTime * 1.1 + aAt.x * 0.55) + 0.05 * sin(uTime * 2.7 + aAt.x * 2.0 + aK.y)); vec3 w = p + aAt.xyz; vec2 d = w.xz - uHero.xz; float near = exp(-dot(d, d) * 2.2) * smoothstep(1.0, 0.0, abs(uHero.y - aAt.y)); w.x += t * near * 0.35 * sign(d.x + 0.01); return w; }`,
    frag: /* glsl */ `if (vK.z > 0.5) { float r = length(vF), a = atan(vF.y, vF.x), pet = 0.78 + 0.22 * cos(a * 7.0); if (r > pet) discard; float k = fract(vR * 17.0); vec3 leaf0 = k < 0.45 ? vec3(0.99) : k < 0.75 ? vec3(0.16, 0.30, 0.86) : vec3(0.93, 0.74, 0.28); paint = leaf0 * (1.0 - 0.18 * r); paint = mix(paint, k < 0.45 ? vec3(0.86, 0.55, 0.08) : leaf0 * 0.55, smoothstep(0.38, 0.28, r)); gLum = mix(vec3(0.55, 0.85, 1.05), vec3(1.3, 0.8, 0.25), smoothstep(0.4, 0.2, r)) * 0.8; gDark = vec3(0.05, 0.10, 0.16); } else { paint = mix(vec3(0.12, 0.34, 0.14), vec3(0.50, 0.76, 0.26), vK.x) * (0.92 + 0.14 * vR); gInk = 0.25 * (1.0 - vK.x); gSoft = 0.6; gDark = mix(vec3(0.012, 0.050, 0.085), vec3(0.055, 0.155, 0.205), vK.x); gLum = vec3(0.02, 0.09, 0.11) * vK.x; }` });
  // In stretches, so that what is off the screen is skipped.
  const group = new THREE.Group(), long = 24, bins = new Map<number, number[]>(); for (let i = 0; i < at.length; i += 4) { const k = Math.floor(at[i] / long); let b = bins.get(k); if (!b) bins.set(k, (b = [])); b.push(at[i], at[i + 1], at[i + 2], at[i + 3]); }
  for (const [k, b] of bins) { const g = new THREE.InstancedBufferGeometry(); g.index = tuft.index; for (const n of ['position', 'normal', 'aK']) g.setAttribute(n, tuft.getAttribute(n)); g.setAttribute('aAt', new THREE.InstancedBufferAttribute(new Float32Array(b), 4)); g.instanceCount = b.length / 4; g.boundingSphere = new THREE.Sphere(new THREE.Vector3((k + 0.5) * long, 1, -2), long / 2 + 5); const m = new THREE.Mesh(g, mat); m.receiveShadow = true; m.matrixAutoUpdate = false; group.add(m); }
  return group;
}

/** Wool below and between the backs of the crowd, and all of the crowd that is too far away to be drawn one by one. */
function field(group: THREE.Object3D) {
  const frag = /* glsl */ `{ float d = -vWP.z; vec2 p = vec2(vWP.x - uWalked * 0.55, vWP.z), g = vec2(p.x / 3.1, p.y / 1.75); float row = floor(g.y); g.x += h21(vec2(row, 3.0)) * 7.0 - uWalked * 0.06 * (h21(vec2(row, 8.0)) - 0.5); vec2 i = floor(g), f = fract(g) - 0.5; float h = h21(i), far = smoothstep(60.0, 110.0, d), body = length(f * vec2(0.95, 1.35)) - 0.36 - 0.05 * h, w = fwidth(g.y) + fwidth(g.x), back = smoothstep(0.10 + w, -0.12 - w * 0.5, body) ;
    float head = smoothstep(0.03 + w, -0.02, length((f - vec2(0.45, 0.02)) * vec2(1.6, 1.8)) - 0.13); float blur = smoothstep(0.35, 1.2, w); back = mix(back, 0.72, blur); head = mix(head, 0.06, blur);
    float lane = vn(vec2(p.x * 0.012, p.y * 0.05 + 3.0)), big = vn(p * vec2(0.03, 0.10)); paint = mix(vec3(0.62, 0.71, 0.90), vec3(0.970, 0.945, 0.895), mix(0.25, back, far)); paint = mix(paint, vec3(0.25, 0.31, 0.50), head * far * 0.8); paint *= (0.95 + 0.10 * big - 0.07 * smoothstep(0.55, 0.75, lane)) * vec3(0.56, 0.69, 0.91); gInk = mix(0.12, 0.0, far); gSoft = 1.0;
    gDark = mix(vec3(0.020, 0.050, 0.100), mix(vec3(0.050, 0.105, 0.185), vec3(0.150, 0.245, 0.355), back), far); gDark *= 0.8 + 0.4 * big;
    // The moon lies on the wool in a long broken path.
    vec3 fv = vWP - cameraPosition; float az = atan(fv.x, -fv.z) + cameraPosition.x * 0.0009, path = exp(-pow((az - 0.20) / 0.11, 2.0)) * (0.35 + 0.65 * smoothstep(0.35, 0.75, vn(p * vec2(0.10, 0.45)))); gLum = (vec3(0.05, 0.085, 0.125) * smoothstep(0.35, 0.8, big) + vec3(0.42, 0.52, 0.60) * path) * mix(0.4, 1.0, back) * far; }`;
  const mat = sheepMat({ name: 'field', marks: false, air: [60, 330, 60, 620], frag, extra: 'uniform float uWalked;', uniforms: { uWalked: WALKED }, side: THREE.DoubleSide }), under = RIVER_Y - 0.55, h = new Heap();
  h.sheet(1, 24, (u, v, p) => p.set(lerp(-420, 640, u), under + smooth(v, 0.0, 0.16) * 0.45, -6.5 - 620 * v * v), () => {}); const flat = h.mesh(mat, group, false, false)!; flat.frustumCulled = false;
  const g = new Heap(), [a, b] = GORGE; g.sheet(12, 40, (u, v, p) => { const [z, y, tip] = over(26 * (1 - v)); p.set(lerp(a - 0.2, b + 0.2, u), y - 0.55 * Math.cos(tip), z - 0.55 * Math.sin(tip)); }, () => {}); g.mesh(mat, group, false, true);
}

/** Towers of chalk left standing in the river, each with a bit of the meadow on its head, and on some of them a bed nobody can reach. */
function stacks(group: THREE.Object3D) {
  const h = new Heaps(120), r = rng(31), list: [number, number, number, number][] = []; for (let x = -60; x < 330; x += 15 + 13 * r()) { const z = -(26 + 80 * r() * r() + 6 * r()); list.push([x, z, 1.6 + 2.4 * r() + -z * 0.02, 3 + 5.5 * r() - z * 0.055]); }
  for (const [x, z, w, top] of list) { const g = h.at(x), lobes = 1 + Math.floor(r() * 2.99);
    for (let b = 0; b < lobes; b++) { const s = x * 7.1 + b * 13, n = 26, ww = w * (b ? 0.45 + 0.4 * r() : 1), hi = b ? top * (0.25 + 0.6 * r()) : top, cx = x + (b === 1 ? 1 : b ? -1 : 0) * w * (1.0 + 0.35 * r()), cz = z + (b ? 1.2 * r() : 0), lean = (r() - 0.5) * 0.16, flat = 0.75 + 0.3 * r();
      const R = (a: number, y: number) => { const k = clamp((y + 3) / (hi + 3), 0, 1), rib = Math.abs(Math.sin(a * 2.5 + s)) * 0.20 + Math.abs(Math.sin(a * 5.5 + s * 1.7)) * 0.12; return ww * (0.86 + rib) * (0.90 + 0.16 * smooth(k, 0.0, 0.35) - 0.14 * smooth(k, 0.55, 1) + 0.05 * Math.sin(y * 1.1 + s + a)) + 0.10 * Math.sin(y * 2.3 + s); }, X = (y: number) => cx + lean * y;
      g.sheet(n, 14, (u, v, p) => { const a = u * TAU, y = lerp(-3.4, hi - 0.2, v); p.set(X(y) + Math.sin(a) * R(a, y), y, cz + Math.cos(a) * R(a, y) * flat); }, (_u, v, _p, d) => { d.c.copy(HUE.chalk); d.a = 0; d.b = (1 - v) * (hi + 3.2); d.d = s; d.e = 0.5 * Math.exp(-v * (hi + 3.2) * 0.9); });
      g.sheet(n, 4, (u, v, p) => { const a = u * TAU, k = v < 0.3 ? 1.05 : 1.05 * (1 - (v - 0.3) / 0.7), rr = R(a, hi) * k; p.set(X(hi) + Math.sin(a) * rr, hi + (v < 0.01 ? -0.45 - 0.35 * Math.max(0, wob(a * 5, s)) : (0.35 + 0.1 * ww) * (1 - k * k)), cz + Math.cos(a) * rr * flat); }, (_u, v, _p, d) => { d.c.copy(HUE.turf); d.a = 1; d.b = -1; d.e = v < 0.1 ? 0.3 : 0; }); } }
  h.build(landMat(), group, false); return list;
}
void C; void EYE;

export function land(group: THREE.Object3D) {
  const h = new Heaps(32); for (const [a, b, y] of LAND) stretch(h, a, b, y, b - a < 8); 
  // The bed's own mound on the islet.
  h.build(landMat(), group); group.add(grass()); field(group); return stacks(group);
}
/** Everybody who only walks by. */
export function crowd(group: THREE.Object3D) {
  const r = rng(12), near: Walker[] = [], far: Walker[] = [], W = 0.286 * 2 * 2.5; let z = -7.6;
  const lay = (into: Walker[], step: number, span: number) => { const n = Math.round(span / step), v = 0.42 + 0.22 * r(), o = r() * step; for (let i = 0; i < n; i++) into.push({ x: o + ((i + 0.16 * (r() - 0.5)) / n) * span, y: RIVER_Y + 0.16 * (r() - 0.5), z: z + 0.5 * (r() - 0.5), speed: v, span, seed: r(), scale: 0.92 + 0.16 * r() }); };
  while (z > -38) { lay(near, 3.05, (30 - z) * W + 8); z -= 1.62 + 0.012 * -z * 0.5; }
  const split = near.length; while (z > -190) { lay(far, 3.2 - z * 0.006, (30 - z) * W + 14); z -= 1.8 + -z * 0.028; }
  const a = river(near.filter(w => w.z > -15), 1), b = river(near.filter(w => w.z <= -15), 2), c = cards(far); void split; a.name = 'river near'; b.name = 'river'; c.name = 'cards'; group.add(a, b, c); const isle = (x: number) => x > 69.8 && x < 78.2, fall = pour(GORGE[0], GORGE[1], isle, 3, 16.6), deep = pour(GORGE[0], GORGE[1], isle, 3, 25); fall.name = 'pour'; deep.name = 'pour, for tall windows'; group.add(fall, deep);
  void level; return { a, b, c, fall, deep };
}

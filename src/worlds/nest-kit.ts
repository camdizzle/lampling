/** Building blocks of the clock tower: one do-everything mesh bag, its material, cogs, bricks, chains. */
import * as THREE from 'three';
import { U, enliven, noise, rng, once } from '../art';
import { C, HAZE, V, h1, lerp } from '../scenery-kit';

export type Col = THREE.ColorRepresentation | ((x: number, y: number, z: number, out: THREE.Color) => void);
/** Turning things: centre, speed and phase. amp > 0 swings by that angle; amp < 0 moves in ticks. */
export interface Spin { x: number; y: number; w: number; p?: number; amp?: number }
export interface Put { /** below 0 polished metal, above 0 glows once awake */ k?: number; sway?: number; spin?: Spin }

/** Triangle soup. `aK` = (sway, metal or glow). */
export class Soup {
  p: number[] = []; n: number[] = []; c: number[] = []; k: number[] = []; s: number[] = [];
  constructor(public spins = false) {}
  vert(x: number, y: number, z: number, nx: number, ny: number, nz: number, r: number, g: number, b: number, k = 0, sway = 0, q?: Spin) {
    this.p.push(x, y, z); this.n.push(nx, ny, nz); this.c.push(r, g, b); this.k.push(sway, k);
    if (this.spins) this.s.push(q?.x ?? 0, q?.y ?? 0, q?.w ?? 0, q?.p ?? 0, q?.amp ?? 0);
  }
  add(g: THREE.BufferGeometry, c: Col, m?: THREE.Matrix4 | null, o: Put = {}) {
    if (m) g.applyMatrix4(m);
    const q = g.index ? g.toNonIndexed() : g; if (!q.attributes.normal) q.computeVertexNormals();
    const P = q.attributes.position, N = q.attributes.normal, col = new THREE.Color(); if (typeof c !== 'function') col.set(c);
    for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i); if (typeof c === 'function') c(x, y, z, col); this.vert(x, y, z, N.getX(i), N.getY(i), N.getZ(i), col.r, col.g, col.b, o.k, o.sway, o.spin); }
    if (q !== g) q.dispose(); g.dispose(); return this;
  }
}
export class Bag {
  m = new Map<number, Soup>();
  constructor(public size = 40, public spins = false) {}
  at(x: number) { const k = Math.floor(x / this.size); let v = this.m.get(k); if (!v) this.m.set(k, (v = new Soup(this.spins))); return v; }
  build(mat: THREE.Material, into: THREE.Object3D, cast: boolean, receive = true) {
    for (const v of this.m.values()) {
      if (!v.p.length) continue; const g = new THREE.BufferGeometry(), f = (k: string, a: number[], n: number) => g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(a), n));
      f('position', v.p, 3); f('normal', v.n, 3); f('color', v.c, 3); f('aK', v.k, 2);
      if (this.spins) { const b = new THREE.InterleavedBuffer(new Float32Array(v.s), 5); g.setAttribute('aSpin', new THREE.InterleavedBufferAttribute(b, 4, 0)); g.setAttribute('aAmp', new THREE.InterleavedBufferAttribute(b, 1, 4)); }
      g.computeBoundingSphere(); if (this.spins) g.boundingSphere!.radius += 6;
      const o = new THREE.Mesh(g, mat); o.castShadow = cast; o.receiveShadow = receive; o.matrixAutoUpdate = false; into.add(o);
    }
    this.m.clear();
  }
}

export interface NestMat { spins?: boolean; /** air between us and it, 0..1 */ haze?: number; /** far background: thicker air with distance, always half awake */ far?: boolean; rim?: number; glow?: number }
export function nestMat(o: NestMat = {}, p: THREE.MeshStandardMaterialParameters = {}) {
  const m = enliven(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.86, ...p }), { rim: o.rim ?? 0.28 }), prev = m.onBeforeCompile;
  m.onBeforeCompile = (sh, r) => {
    prev.call(m, sh, r); sh.uniforms.uHaze = HAZE;
    sh.vertexShader = sh.vertexShader.replace('void main() {', `
        attribute vec2 aK; varying float vK; ${o.spins ? `attribute vec4 aSpin; attribute float aAmp;
        float spinAngle(){ if (aAmp > 0.0) return aAmp * sin(aSpin.z * uTime + aSpin.w); float t = uTime; if (aAmp < 0.0) { float k = t / 0.8; t = 0.8 * (floor(k) + smoothstep(0.0, 0.22, fract(k)) + 0.06 * sin(min(1.0, fract(k) * 2.5) * 9.42) * (1.0 - min(1.0, fract(k) * 2.5))); } return aSpin.z * t + aSpin.w; }
        vec2 turn(vec2 p, float a){ float c = cos(a), s = sin(a); return vec2(c * p.x - s * p.y, s * p.x + c * p.y); }` : ''}
        void main() {`)
      .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>\n${o.spins ? 'objectNormal.xy = turn(objectNormal.xy, spinAngle());' : ''}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\nvK = aK.y; ${o.spins ? 'transformed.xy = aSpin.xy + turn(transformed.xy - aSpin.xy, spinAngle());' : ''}
        { float ph = position.x * 0.6 + position.z * 0.5; transformed += aK.x * vec3(sin(uTime * 1.1 + ph) + 0.4 * sin(uTime * 2.7 + ph * 2.3), 0.2 * sin(uTime * 1.7 + ph), 0.4 * cos(uTime * 1.0 + ph)); }`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vK; uniform vec3 uHaze;')
      .replace('#include <metalnessmap_fragment>', `#include <metalnessmap_fragment>\n{ float mt = clamp(-vK, 0.0, 1.0); metalnessFactor = mix(metalnessFactor, 0.85, mt); roughnessFactor = mix(roughnessFactor, 0.46, mt); }`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\ntotalEmissiveRadiance += vColor.rgb * max(vK, 0.0) * mix(${o.far ? '0.0' : '0.035'}, 1.0, gLife) * ${(o.glow ?? 1).toFixed(2)};`);
    if (o.haze) sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', `#include <opaque_fragment>
        { vec3 hz = mix(mix(vec3(0.052, 0.048, 0.17), vec3(0.145, 0.058, 0.090), gLife), uHaze * vec3(0.72, 0.60, 0.62), uDawn); gl_FragColor.rgb = mix(gl_FragColor.rgb, hz, ${o.haze.toFixed(3)} * (1.0 - 0.7 * clamp(vK, 0.0, 1.0))); }`);
    if (o.far) sh.fragmentShader = sh.fragmentShader.replace('gLife = lifeAt(vWP.xy);', 'gLife = max(0.55, lifeAt(vWP.xy));')
      .replace('#include <opaque_fragment>', `#include <opaque_fragment>
        { float a = 0.34 + 0.5 * smoothstep(34.0, 125.0, vViewPosition.z) + 0.25 * smoothstep(12.0, -10.0, vWP.y); vec3 hz = mix(uHaze * vec3(0.44, 0.40, 0.78), uHaze * vec3(0.84, 0.60, 0.56), uDawn); gl_FragColor.rgb = mix(gl_FragColor.rgb, hz, min(0.9, a) * (1.0 - 0.75 * clamp(vK, 0.0, 1.0))); }`);
  };
  const key = 'nest' + JSON.stringify(o); m.customProgramCacheKey = () => key; return m;
}

// ---------------------------------------------------------------- transforms and colours
const Q = new THREE.Quaternion(), E = new THREE.Euler(), S = V(1, 1, 1);
export const at = (x: number, y: number, z: number, s: number | [number, number, number] = 1, rx = 0, ry = 0, rz = 0) => new THREE.Matrix4().compose(V(x, y, z), Q.setFromEuler(E.set(rx, ry, rz, 'YXZ')), typeof s === 'number' ? S.setScalar(s) : S.set(...s));
export const BRASS = [0xb0702a, 0x9c5a20, 0xc88a38, 0xa66428].map(C), COPPER = [0xb5613f, 0xc9764a, 0xa25038].map(C), WOOD = [0x7a4a38, 0x8c5840, 0x6a3f36, 0x9a6546].map(C), STONE = [0x8f6a70, 0x785a72, 0xa5786a, 0x82606e, 0xb0846e].map(C), IRON = C(0x3b3350), SILK = C(0xe6dbe4);
export const wood = (base: THREE.Color, along: 'x' | 'y' = 'x', seed = 0): Col => (x, y, z, o) => { const n = along === 'x' ? noise(x * 0.8 + seed, y * 9, z * 9) : noise(x * 9 + seed, y * 0.8, z * 9); o.copy(base).multiplyScalar(0.72 + 0.5 * n); };
export const brass = (i = 0): Col => (x, y, z, o) => { o.copy(BRASS[Math.floor(Math.abs(i)) % 4]).multiplyScalar(0.8 + 0.4 * noise(x * 2.3, y * 2.3, z * 2)); };

// ---------------------------------------------------------------- cogs
export interface Cog { spokes?: number; twist?: number; thick?: number; rim?: number; hub?: number; bevel?: number; solid?: boolean }
export const TAU = Math.PI * 2;
/** A toothed wheel in the xy plane, pitch radius R, centred on the origin. */
export function cog(R: number, n: number, o: Cog = {}) {
  const m = (2 * R) / n, P = TAU / n, tip = R + 0.78 * m, root = R - 0.95 * m, sh = new THREE.Shape(), put = (s: THREE.Path, r: number, a: number, first: boolean) => (first ? s.moveTo(Math.cos(a) * r, Math.sin(a) * r) : s.lineTo(Math.cos(a) * r, Math.sin(a) * r));
  for (let i = 0; i < n; i++) { const a = i * P; put(sh, root, a - 0.33 * P, i === 0); put(sh, tip, a - 0.14 * P, false); put(sh, tip, a + 0.14 * P, false); put(sh, root, a + 0.33 * P, false); }
  const k = o.spokes ?? 6, rim = o.rim ?? R * 0.16, hub = o.hub ?? R * 0.24, ro = root - rim, tw = o.twist ?? 0;
  if (!o.solid && ro - hub > R * 0.15) for (let i = 0; i < k; i++) {
    const h = new THREE.Path(), a0 = (i / k) * TAU, sw = R * 0.075, pts: [number, number][] = [], gap = (r: number) => Math.asin(Math.min(0.9, sw / r)), N = 5, bend = (r: number) => tw * Math.pow((r - hub) / (ro - hub), 1.4), soft = R * 0.04;
    for (let j = 0; j <= N; j++) { const u = j / N, r = ro - soft * Math.pow(Math.abs(2 * u - 1), 6); pts.push([r, lerp(a0 + gap(ro), a0 + TAU / k - gap(ro), u) + bend(ro)]); }
    for (let j = 1; j < 3; j++) { const r = lerp(ro, hub, j / 3); pts.push([r, a0 + TAU / k - gap(r) + bend(r)]); }
    for (let j = 0; j <= 3; j++) { const u = 1 - j / 3; pts.push([hub, lerp(a0 + gap(hub), a0 + TAU / k - gap(hub), u)]); }
    for (let j = 1; j < 3; j++) { const r = lerp(hub, ro, j / 3); pts.push([r, a0 + gap(r) + bend(r)]); }
    pts.reverse().forEach(([r, a], j) => put(h, r, a, j === 0)); sh.holes.push(h);
  }
  const th = o.thick ?? R * 0.12, b = o.bevel ?? Math.min(th * 0.28, m * 0.14), g = new THREE.ExtrudeGeometry(sh, { depth: th - 2 * b, bevelEnabled: true, bevelSize: b, bevelOffset: -b, bevelThickness: b, bevelSegments: 1, curveSegments: 1, steps: 1 });
  g.translate(0, 0, -th / 2 + b); g.deleteAttribute('uv'); return front(g);
}
/** Drops the faces that look away from the camera for good. */
export function front(g: THREE.BufferGeometry) {
  const q = g.index ? g.toNonIndexed() : g, P = q.attributes.position, p: number[] = [], a = V(0, 0, 0), b = V(0, 0, 0), c = V(0, 0, 0), n = V(0, 0, 0);
  for (let i = 0; i < P.count; i += 3) { a.fromBufferAttribute(P, i); b.fromBufferAttribute(P, i + 1).sub(a); c.fromBufferAttribute(P, i + 2).sub(a); n.crossVectors(b, c).normalize(); if (n.z > -0.2) for (let k = 0; k < 3; k++) p.push(P.getX(i + k), P.getY(i + k), P.getZ(i + k)); }
  const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); o.computeVertexNormals(); return o;
}
/** A whole gear with rings, hub and rivets, ready in place. `kind` 0 brass, 1 dark wood with brass teeth, 2 copper. */
export function gear(s: Soup, x: number, y: number, z: number, R: number, n: number, spin: Spin | undefined, kind = 0, o: Cog = {}, seed = 1) {
  const th = o.thick ?? R * 0.12, hub = o.hub ?? R * 0.24, m = (2 * R) / n, root = R - 0.95 * m, rim = o.rim ?? R * 0.16, pal = kind === 2 ? COPPER : BRASS, hue = pal[Math.floor(h1(seed) * pal.length)], wd = WOOD[Math.floor(h1(seed * 3.1) * 4)], put = { spin, k: kind === 1 ? 0 : -0.85 };
  const c: Col = (X, Y, Z, q) => { const r = Math.hypot(X - x, Y - y), a = Math.atan2(Y - y, X - x), n1 = noise(X * 1.6 + seed, Y * 1.6, Z);
    if (kind === 1 && r < root - 0.02) q.copy(wd).multiplyScalar(0.62 + 0.55 * noise(r * 7 + seed, a * 2.4)); else { q.copy(hue).multiplyScalar(0.7 + 0.5 * n1); if (r > R) q.multiplyScalar(1.25); }
    if (Z < z) q.multiplyScalar(0.7); };
  s.add(cog(R, n, o), c, at(x, y, z), put);
  if (R < 0.75) { s.add(new THREE.SphereGeometry(hub * 0.8, 8, 5), brass(seed), at(x, y, z + th / 2, [1, 1, 0.5]), { spin, k: -1 }); return; }
  const ring = (r: number, t: number) => s.add(new THREE.TorusGeometry(r, t, 3, Math.min(44, Math.max(18, Math.round(r * 11)))), hue, at(x, y, z + th / 2), { spin, k: -1 });
  ring(root - rim * 0.12, R * 0.013 + 0.012); if (R > 1.4) ring(root - rim * 0.95, R * 0.013 + 0.012);
  s.add(new THREE.LatheGeometry([[0.001, 0.62], [0.24, 0.58], [0.38, 0.34], [0.64, 0.28], [0.74, 0.13], [1, 0]].map(([a, b]) => new THREE.Vector2(a * hub * 0.95, b * hub * 0.95)).reverse(), 16), brass(seed), at(x, y, z + th / 2, 1, Math.PI / 2), { spin, k: -1 });
  const k = o.spokes ?? 6; if (R > 0.9) for (let i = 0; i < k * 2; i++) { const a = (i / (k * 2)) * TAU, r = i % 2 ? hub * 1.15 : root - rim * 0.52; s.add(new THREE.SphereGeometry(R * 0.022 + 0.02, 5, 3), 0xe0b060, at(x + Math.cos(a) * r, y + Math.sin(a) * r, z + th / 2), { spin, k: -1 }); }
}
/** A run of gears whose teeth truly mesh. Each next gear: [direction in degrees, teeth, kind]. */
export function train(b: Bag, x: number, y: number, z: number, m: number, n0: number, w0: number, kind0: number, next: [number, number, number][], tick = false, o: Cog = {}) {
  let X = x, Y = y, n = n0, w = w0, th = 0.3 + h1(x) * 0.4; const go = (kd: number, i: number) => gear(b.at(x), X, Y, z + (i % 2) * 0.02, (m * n) / 2, n, { x: X, y: Y, w, p: th, amp: tick ? -1 : 0 }, kd, { spokes: n < 14 ? 4 : n < 26 ? 5 : 6 + (i % 2) * 2, twist: i % 2 ? 0.35 : 0, ...o }, x + i * 3.3);
  go(kind0, 0);
  next.forEach(([deg, k, kd], i) => { const a = (deg * Math.PI) / 180, d = (m * (n + k)) / 2, u = ((a - th) * n) / TAU; X += Math.cos(a) * d; Y += Math.sin(a) * d; th = a + Math.PI - ((0.5 - u) * TAU) / k; w = (-w * n) / k; n = k; go(kd, i + 1); });
}

// ---------------------------------------------------------------- stone and timber
/** One chamfered block. O is the middle of its face; U is its long side, W its short side, and U x W its outward normal. */
export function block(s: Soup, O: THREE.Vector3, U: THREE.Vector3, W: THREE.Vector3, hu: number, hw: number, bev: number, deep: number, c: THREE.Color, k = 0, spin?: Spin) {
  const N = V(0, 0, 0).crossVectors(U, W), P = (u: number, w: number, d: number) => [O.x + U.x * u + W.x * w - N.x * d, O.y + U.y * u + W.y * w - N.y * d, O.z + U.z * u + W.z * w - N.z * d];
  const quad = (a: number[], b: number[], e: number[], f: number[], nx: number, ny: number, nz: number, q: number) => { for (const v of [a, b, e, a, e, f]) s.vert(v[0], v[1], v[2], nx, ny, nz, c.r * q, c.g * q, c.b * q, k, 0, spin); };
  const iu = hu - bev, iw = hw - bev, A = P(-iu, -iw, 0), B = P(iu, -iw, 0), D = P(iu, iw, 0), F = P(-iu, iw, 0), a = P(-hu, -hw, bev), b = P(hu, -hw, bev), d = P(hu, hw, bev), f = P(-hu, hw, bev), R = Math.SQRT1_2;
  quad(A, B, D, F, N.x, N.y, N.z, 1);
  const side = (p: number[], q: number[], e: number[], g: number[], X: THREE.Vector3, sg: number, sh: number) => quad(p, q, e, g, (N.x + X.x * sg) * R, (N.y + X.y * sg) * R, (N.z + X.z * sg) * R, sh);
  side(a, b, B, A, W, -1, 0.7); side(b, d, D, B, U, 1, 0.9); side(d, f, F, D, W, 1, 1.22); side(f, a, A, F, U, -1, 1.05);
  if (deep > bev) { const a2 = P(-hu, -hw, deep), b2 = P(hu, -hw, deep), d2 = P(hu, hw, deep), f2 = P(-hu, hw, deep), w = (p: number[], q: number[], e: number[], g: number[], X: THREE.Vector3, sg: number) => quad(p, q, e, g, X.x * sg, X.y * sg, X.z * sg, 0.72); w(a2, b2, b, a, W, -1); w(b2, d2, d, b, U, 1); w(d2, f2, f, d, W, 1); w(f2, a2, a, f, U, -1); }
}
export const X = V(1, 0, 0), Y = V(0, 1, 0), Z = V(0, 0, 1), MX = V(-1, 0, 0), MZ = V(0, 0, -1);
const tone = new THREE.Color();
export const stoneTone = (i: number, y = 0) => { const a = h1(i * 1.71), b = h1(i * 3.37 + 9); return tone.copy(STONE[Math.floor(a * 5)]).lerp(STONE[Math.floor(b * 5)], 0.4).multiplyScalar(0.62 + 0.36 * h1(i * 7.1 + y)); };
export const box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);
export const cyl = (r0: number, r1: number, h: number, n = 10) => new THREE.CylinderGeometry(r0, r1, h, n);
/** Squared timber from A to B with worn edges. */
export function beam(s: Soup, A: THREE.Vector3, B: THREE.Vector3, w: number, d: number, seed = 0, spin?: Spin) {
  const L = A.distanceTo(B), g = new THREE.BoxGeometry(L, w, d, Math.max(1, Math.round(L / 1.2)), 1, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) * (1 + 0.12 * (noise(p.getX(i) * 0.9 + seed, 4, p.getZ(i)) - 0.5)));
  g.computeVertexNormals(); const M = V(0, 0, 0).addVectors(A, B).multiplyScalar(0.5), q = new THREE.Quaternion().setFromUnitVectors(X, V(0, 0, 0).subVectors(B, A).normalize()), base = WOOD[Math.floor(h1(seed) * 4)];
  s.add(g, (x, y, z, o) => { o.copy(base).multiplyScalar(0.55 + 0.5 * noise((x + y) * 0.7 + seed, (y - x) * 3, z * 7)); }, new THREE.Matrix4().compose(M, q, V(1, 1, 1)), { spin });
}
export function chain(s: Soup, x: number, y0: number, y1: number, z: number, r = 0.085, spin?: Spin, tint = IRON) {
  const step = r * 2.9, n = Math.max(1, Math.floor((y0 - y1) / step)); for (let i = 0; i < n; i++) s.add(new THREE.TorusGeometry(r, r * 0.3, 3, 6), tint, at(x, y0 - (i + 0.5) * step, z, [0.72, 1.12, 1], 0, i % 2 ? Math.PI / 2 : 0.2), { k: -0.7, spin });
}
export function rope(s: Soup, pts: THREE.Vector3[], r: number, c: Col, k = 0, sway = 0, seg = 10) { s.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), seg, r, 4), c, null, { k, sway }); }
export const lathe = (pts: [number, number][], n = 14) => new THREE.LatheGeometry(pts.map(([a, b]) => new THREE.Vector2(a, b)), n);

/** Soft card texture for down and nest fluff: many fine curved fibres. */
export const fluffMaps = once(() => {
  const mk = () => { const c = document.createElement('canvas'); c.width = c.height = 128; return c; }, a = mk(), b = mk(), x = a.getContext('2d')!, y = b.getContext('2d')!, r = rng(8);
  x.fillStyle = '#b8b8b8'; x.fillRect(0, 0, 128, 128); y.fillStyle = '#000'; y.fillRect(0, 0, 128, 128);
  const g = y.createRadialGradient(64, 64, 6, 64, 64, 46); g.addColorStop(0, '#fff'); g.addColorStop(0.7, '#aaa'); g.addColorStop(1, '#000'); y.fillStyle = g; y.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 150; i++) { const an = r() * TAU, d = 8 + r() * 20, L = 40 + r() * 22, cv = (r() - 0.5) * 1.3, x0 = 64 + Math.cos(an) * d, y0 = 64 + Math.sin(an) * d, x1 = 64 + Math.cos(an + cv * 0.5) * L, y1 = 64 + Math.sin(an + cv * 0.5) * L, mx = 64 + Math.cos(an - cv * 0.3) * L * 0.7, my = 64 + Math.sin(an - cv * 0.3) * L * 0.7;
    for (const [q, st, w] of [[x, `rgb(${165 + r() * 90 | 0},${165 + r() * 90 | 0},${165 + r() * 90 | 0})`, 1.6], [y, '#fff', 2.3]] as const) { q.strokeStyle = st; q.lineWidth = w; q.lineCap = 'round'; q.beginPath(); q.moveTo(x0, y0); q.quadraticCurveTo(mx, my, x1, y1); q.stroke(); } }
  const map = new THREE.CanvasTexture(a), alphaMap = new THREE.CanvasTexture(b); map.colorSpace = THREE.SRGBColorSpace; return { map, alphaMap };
});
export { U };

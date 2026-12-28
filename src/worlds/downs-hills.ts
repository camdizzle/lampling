/** The breathing hills: quilts drawn over something asleep. Their backs are exactly where the rules say, at every moment. */
import * as THREE from 'three';
import { rng } from '../art';
import { V, h1, lerp, sceneMat } from '../scenery-kit';
import type { Solid } from '../level';
import { HILL, hillPhase, hillRise, hillThrow } from '../sim';
import { HUE, K, air, sewn, type Style } from './downs-cloth';

/** Front edge of the flat back, back edge of the cloth, rounding of its corners seen from above. */
const ZF = 0.72, ZB = -6.4, R = 0.9;
/** The corners reach further along the road than towards the camera, so the hill is round and its back still level where he walks. */
const long = (w: number) => Math.min(2.4, w * 0.3);
export const HILL_GLSL = /* glsl */ `
uniform vec4 uHill; // width, height above the empty back, most it rises, a number of its own
attribute vec3 aOff, aOn; attribute float aSide;
float domeAt(vec2 p){ float u = clamp(p.x / uHill.x, 0.0, 1.0); return smoothstep(-1.25, -4.6, p.y) * (0.45 + uHill.x * 0.10) * (0.72 + 0.42 * uHill.y / uHill.z) * pow(max(0.0, sin(3.14159 * u)), 0.75) * (1.0 + 0.10 * sin(p.x * 1.3 + uHill.w)); }
// p: place on the edge, n: which way it looks, d: how far down the cloth, s: how far along the edge.
vec3 hillAt(vec2 p, vec2 n, float d, float s){
  float r = uHill.y / uHill.z, side = abs(n.x), fr = 1.0 - 0.78 * side, sh = mix(1.35, 0.62, side), a = min(d / sh, 1.0) * 1.5708;
  float o = sin(a) * mix(0.95, 0.05, side), dn = (1.0 - cos(a)) * mix(0.82, 0.40, side) + max(0.0, d - sh);
  o += 0.26 * fr * max(0.0, d - 0.7) * (1.0 - 0.035 * d) + fr * (0.10 + 0.45 * r) * sin(3.14159 * clamp((d - 0.2) / 6.5, 0.0, 1.0));
  float f = 0.5 + 0.5 * sin(s * 1.9 + uHill.w + 0.5 * sin(d * 0.8 + s * 0.9)); f = f * f;
  o += fr * (1.0 - 0.86 * r) * 0.42 * (f - 0.35) * smoothstep(0.5, 2.8, d);
  float up = uHill.y * (1.0 - smoothstep(0.0, 5.4, d)) + domeAt(p) * (1.0 - smoothstep(0.0, 1.6, d));
  // Straight down at both ends: nobody who stands beside a hill or falls past it is ever behind its cloth.
  float x = p.x + n.x * o + 0.03, W = uHill.x + 0.06, soft = 0.006 * min(1.0, d * 3.0); x = 0.5 * (x + sqrt(x * x + soft)); x = W - x; x = W - 0.5 * (x + sqrt(x * x + soft)) - 0.03;
  return vec3(x, up - dn, p.y + n.y * o); }
vec3 hP, hN, hT, hU;
void hillFrame(){ vec2 p = position.xz, n = normal.xz; float d = position.y, e = 0.05;
  if (aSide < 0.5) { hP = vec3(p.x, uHill.y + domeAt(p), p.y); hT = normalize(vec3(e, domeAt(p + vec2(e, 0.0)) - domeAt(p), 0.0)); hU = normalize(vec3(0.0, domeAt(p) - domeAt(p + vec2(0.0, e)), -e)); hN = cross(hT, hU); }
  else { vec2 t = vec2(n.y, -n.x); hP = hillAt(p, n, d, aSide); hT = normalize(hillAt(p + t * e, n, d, aSide + e) - hP); hU = -normalize(hillAt(p, n, d + e, aSide) - hP); hN = normalize(cross(hT, hU)); } }`;

/** aSide is 0 on the back, otherwise the way along the edge plus this, so that it is never 0. */
const ALONG = 100;
class Sewing {
  p: number[] = []; n: number[] = []; c: number[] = []; q: number[] = []; k: number[] = []; o: number[] = []; m: number[] = []; s: number[] = []; ix: number[] = [];
  vert(x: number, d: number, z: number, nx: number, nz: number, side: number, u: number, v: number, c: THREE.Color, st: Style, off = [0, 0, 0], on = [0, 0, 1]) { this.p.push(x, d, z); this.n.push(nx, 0, nz); this.s.push(side); this.q.push(u, v); this.c.push(c.r, c.g, c.b); this.k.push(st.k, st.pal ?? 0, st.s ?? 1, st.seed ?? 0); this.o.push(...off); this.m.push(...on); return this.p.length / 3 - 1; }
  grid(base: number, nu: number, nv: number) { const W = nu + 1; for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = base + j * W + i, b = a + W; this.ix.push(a, b, a + 1, a + 1, b, b + 1); } }
  build() { const g = new THREE.BufferGeometry(), f = (k: string, a: number[], n: number) => g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(a), n)); f('position', this.p, 3); f('normal', this.n, 3); f('color', this.c, 3); f('aQ', this.q, 2); f('aK', this.k, 4); f('aOff', this.o, 3); f('aOn', this.m, 3); f('aSide', this.s, 1); g.setIndex(this.ix); return g; }
}
interface Edge { x: number; z: number; nx: number; nz: number; s: number }
/** Round the cloth from the back left, along the front, to the back right. */
function edge(w: number): Edge[] {
  const out: Edge[] = [], n = 11, zr = ZF - R, L = long(w), side = (Math.PI / 2) * Math.sqrt((L * L + R * R) / 2);
  for (const z of [ZB, -5.2, -4.2, -3.4, -2.6, -1.9, -1.2, -0.7]) out.push({ x: 0, z, nx: -1, nz: 0, s: L - side - (zr - z) });
  for (let i = 0; i <= n; i++) { const a = (i / n) * Math.PI / 2, nx = Math.cos(a) / L, nz = Math.sin(a) / R, q = Math.hypot(nx, nz); out.push({ x: L - Math.cos(a) * L, z: zr + Math.sin(a) * R, nx: -nx / q, nz: nz / q, s: L - side * (1 - i / n) }); }
  const m = Math.max(2, Math.round((w - 2 * L) / 0.24)); for (let i = 1; i < m; i++) out.push({ x: lerp(L, w - L, i / m), z: ZF, nx: 0, nz: 1, s: lerp(L, w - L, i / m) });
  const half = out.length - m + 1; for (let i = half - 1; i >= 0; i--) { const e = out[i]; out.push({ x: w - e.x, z: e.z, nx: -e.nx, nz: e.nz, s: w - e.s }); }
  return out;
}
const DROPS = [0, 0.15, 0.3, 0.45, 0.62, 0.85, 1.1, 1.35, 1.6, 1.9, 2.3, 2.7, 3.1, 3.5, 4, 4.5, 5, 5.6, 6.4, 7.6, 9.2, 11.4], WHITE = new THREE.Color(1, 1, 1);
/** What each hill is sewn from, in the order they are met: pattern, basket of scraps, size of a block. */
const PLANS: [number, number, number][] = [[K.squares, 0, 1.17], [K.wheels, 2, 1.2], [K.hexes, 1, 1.2], [K.cabin, 0, 2.6], [K.diamonds, 2, 1.85], [K.wheels, 1, 1.3], [K.hexes, 0, 1.25], [K.cabin, 2, 2.6], [K.stars, 3, 3.2]];
const BLOCK: Record<number, number> = { [K.cabin]: 2.2, [K.stars]: 3, [K.diamonds]: 1.6 };

function quilt(o: Solid, n: number) {
  const w = o.w, g = new Sewing(), [k, pal, size] = PLANS[n % PLANS.length], Z = w / Math.max(1, Math.round(w / size)), st: Style = { k, pal, s: Z / (BLOCK[k] ?? 1), seed: n * 3.7 + 1 }, E = edge(w), rand = rng(n * 71 + 3);
  { // The back: level along the front, swelling up behind.
    const nx = Math.round(w / 0.4), zs = [ZF, ZF - 0.05, ZF - 0.16, ZF - 0.32, ZF - 0.52, ZF - 0.72, -0.2, -0.5, -1.0, -1.25, -1.6, -2, -2.4, -2.8, -3.2, -3.6, -4, -4.6, -5.4, ZB], base = g.p.length / 3;
    for (const z of zs) { const q = Math.max(0, z - (ZF - R)), ins = long(w) * (1 - Math.sqrt(Math.max(0, 1 - (q / R) ** 2))); for (let i = 0; i <= nx; i++) { const x = lerp(ins, w - ins, i / nx); g.vert(x, 0, z, 0, 0, 0, x, z - ZF, WHITE, st); } }
    const W = nx + 1; for (let j = 0; j < zs.length - 1; j++) for (let i = 0; i < nx; i++) { const a = base + j * W + i, b = a + W; g.ix.push(a, a + 1, b, a + 1, b + 1, b); }
  }
  { const base = g.p.length / 3; for (const d of DROPS) for (const e of E) g.vert(e.x, d, e.z, e.nx, e.nz, e.s + ALONG, e.s, d, WHITE, st); g.grid(base, E.length - 1, DROPS.length - 1); }
  { // The cord along the edge you walk on.
    const base = g.p.length / 3, c = [HUE.butter, HUE.linen, HUE.cream, HUE.marigold][pal], m = 7; for (let j = 0; j <= m; j++) for (const e of E) { const a = (j / m) * Math.PI * 2; g.vert(e.x, 0.34, e.z, e.nx, e.nz, e.s + ALONG, e.s, a, c, { k: 0, seed: 1 }, [0, -Math.cos(a) * 0.062, 0.02 + Math.sin(a) * 0.062], [0, -Math.cos(a), Math.sin(a)]); } const W = E.length; for (let j = 0; j < m; j++) for (let i = 0; i < W - 1; i++) { const a = base + j * W + i, b = a + W; g.ix.push(a, a + 1, b, a + 1, b + 1, b); }
  }
  // Buttons where the seams cross.
  const button = (x: number, d: number, z: number, nx: number, nz: number, side: number, r: number, c: THREE.Color) => { const base = g.p.length / 3, T = 8, rings: [number, number, number][] = [[1, -0.02, 0.25], [0.95, 0.045, 0.7], [0.66, 0.055, 1], [0.001, 0.045, 1]]; for (const [q, h, up] of rings) for (let i = 0; i <= T; i++) { const a = (i / T) * Math.PI * 2, l = Math.sqrt(Math.max(0, 1 - up * up)); g.vert(x, d, z, nx, nz, side, 0, 0, c, { k: 0 }, [Math.cos(a) * r * q, Math.sin(a) * r * q, h * (r / 0.1) + 0.03], [Math.cos(a) * l, Math.sin(a) * l, up]); } const W = T + 1; for (let j = 0; j < rings.length - 1; j++) for (let i = 0; i < T; i++) { const a = base + j * W + i, b = a + W; g.ix.push(a, a + 1, b, a + 1, b + 1, b); } };
  const cols = [HUE.cream, HUE.marigold, HUE.rose, HUE.sky, HUE.butter], hex = k === K.hexes, dx = hex ? Z : Z, dv = hex ? Z * 0.866 : Z;
  for (let j = -6; j < 7; j++) for (let i = 0; i <= Math.round(w / dx); i++) { const u = i * dx + (hex && j & 1 ? dx / 2 : 0), v = j * dv; if (u < 0.3 || u > w - 0.3 || (hex && rand() < 0.45)) continue; const c = cols[Math.floor(rand() * 5)];
    if (v < 0) { const z = ZF + v; if (z < -2 && z > ZB + 0.3) button(u, 0, z, 0, 0, 0, 0.1, c); } else if (v > 0.7 && v < 8 && u > long(w) && u < w - long(w)) button(u, v, ZF, 0, 1, u + ALONG, 0.1, c); }
  return g.build();
}

export class Hill {
  mesh: THREE.Mesh; private uHill: { value: THREE.Vector4 }; private uGlow = { value: new THREE.Vector4() }; private uPoke = { value: new THREE.Vector3(0, 9, 0) }; private top: number;
  constructor(public o: Solid, public i: number, n: number) {
    this.top = o.y + o.h; this.uHill = { value: new THREE.Vector4(o.w, 0, o.my!, n * 1.9 + 0.7) };
    const mat = sewn(air(sceneMat({ roughness: 0.92, side: THREE.DoubleSide }, { rim: 0.26 })), true), prev = mat.onBeforeCompile, uHill = this.uHill, uGlow = this.uGlow, uPoke = this.uPoke, key = mat.customProgramCacheKey() + 'hill';
    mat.onBeforeCompile = (sh, r) => { prev.call(mat, sh, r); Object.assign(sh.uniforms, { uHill, uGlow, uPoke });
      sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\nattribute vec2 aQ; attribute vec4 aK; varying vec2 vQ; flat varying vec4 vK; varying float vUp; ${HILL_GLSL}`)
        .replace('#include <beginnormal_vertex>', 'hillFrame(); vec3 objectNormal = normalize(hT * aOn.x + hU * aOn.y + hN * aOn.z);\n#ifdef USE_TANGENT\nvec3 objectTangent = vec3(tangent.xyz);\n#endif')
        .replace('#include <begin_vertex>', 'vec3 transformed = hP + hT * aOff.x + hU * aOff.y + hN * aOff.z; vQ = aQ; vK = aK; vUp = 1.0 - clamp(position.y / 5.0, 0.0, 1.0);'); };
    mat.customProgramCacheKey = () => key;
    const deep = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide }); deep.onBeforeCompile = sh => { sh.uniforms.uHill = uHill; sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\nattribute vec3 normal2; ${HILL_GLSL}`.replace('attribute vec3 normal2;', '')).replace('#include <begin_vertex>', 'hillFrame(); vec3 transformed = hP + hT * aOff.x + hU * aOff.y + hN * aOff.z;'); };
    this.mesh = new THREE.Mesh(quilt(o, n), mat); this.mesh.customDepthMaterial = deep; this.mesh.castShadow = this.mesh.receiveShadow = true; this.mesh.position.set(o.x, this.top, 0); this.mesh.geometry.boundingSphere = new THREE.Sphere(V(o.w / 2, -3, -2), o.w / 2 + 10);
  }
  /** `rider`: the hero's height while he stands here, so that his feet never part from the cloth. */
  update(t: number, dt: number, rider: number | null) {
    const { o } = this, rise = rider === null ? hillRise(o, t) : rider - this.top, p = hillPhase(o, t), T = o.period!, left = (1 - p) * T;
    // For a second before it breathes in, light climbs the seams; it reaches the back as the hill begins to rise.
    const come = left < 1 ? 1 - left : p < HILL.in ? 1 : 0, gone = p < HILL.in ? 1 : Math.max(0, 1 - ((p - HILL.in) * T) / 0.45), g = this.uGlow.value;
    g.x = left < 1 ? come : p < HILL.in + 0.45 / T ? 1.2 : 0; g.y = left < 1 ? 0.16 + 0.34 * come : (0.40 + 0.90 * hillThrow(o, t)) * gone; g.z = rise / o.my!; this.uHill.value.y = rise; this.uPoke.value.y += dt;
  }
  /** Is (x, y) a foot on this hill's back? */
  under(x: number, y: number) { return x > this.o.x - 0.4 && x < this.o.x + this.o.w + 0.4 && Math.abs(y - this.top - this.uHill.value.y) < 0.3; }
  /** A ring of light runs through the seams from where he jumped or landed. */
  poke(x: number, k: number) { this.uPoke.value.set(x - this.o.x, 0, k); }
}

/** Feathers that escape from the seams. */
const N = 84;
export class Feathers {
  mesh: THREE.InstancedMesh; private a = new Float32Array(N * 8); private next = 0; private D = new THREE.Object3D(); private r = rng(77);
  constructor() {
    const p: number[] = [], n: number[] = [], c: number[] = [], s: number[] = [], ix: number[] = [], L = 8;
    for (let i = 0; i <= L; i++) { const u = i / L, w = 0.095 * Math.pow(Math.sin(Math.PI * Math.min(1, 0.06 + u * 0.94)), 0.7) * (i % 2 ? 1 : 0.86) * (1 - 0.35 * u), y = 0.10 * Math.sin(u * 2.4), x = (u - 0.45) * 0.52; for (const k of [-1, 0, 1]) { p.push(x - Math.abs(k) * 0.045, y + Math.abs(k) * 0.02, k * w); n.push(0, 1, k * 0.3); const q = k ? 1 : 0.82; c.push(q, q * 0.97, q * 0.9); s.push(0); } }
    for (let i = 0; i < L; i++) for (const k of [0, 1]) { const a = i * 3 + k; ix.push(a, a + 1, a + 3, a + 1, a + 4, a + 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setIndex(ix);
    this.mesh = new THREE.InstancedMesh(g, air(sceneMat({ side: THREE.DoubleSide, emissive: 0xfff0d8, emissiveIntensity: 0.16 }, { rim: 0.5 })), N); this.mesh.frustumCulled = false; this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); this.reset();
  }
  reset() { for (let i = 0; i < N; i++) this.a[i * 8 + 6] = 99; }
  /** x, y, z, how fast it leaves, how long it lives. */
  add(x: number, y: number, z: number, vx: number, vy: number, life: number) { const i = this.next * 8, a = this.a; this.next = (this.next + 1) % N; a[i] = x; a[i + 1] = y; a[i + 2] = z; a[i + 3] = vx; a[i + 4] = vy; a[i + 5] = this.r() * 20; a[i + 6] = 0; a[i + 7] = life; }
  sigh(o: Solid, y: number) { const n = Math.round(3 + o.w * 0.35); for (let k = 0; k < n; k++) { const x = o.x + o.w * (0.06 + 0.88 * this.r()); this.add(x, y + 0.1 + this.r() * 0.4, -1.4 - this.r() * 3, (x - o.x - o.w / 2) * 0.12 + 0.3, 0.9 + this.r() * 1.1, 3.4 + this.r() * 2.2); } }
  puff(x: number, y: number, k: number) { for (let q = 0, n = 3 + Math.round(9 * k); q < n; q++) this.add(x + (this.r() - 0.5) * 0.9, y + this.r() * 0.25, -0.45 - this.r() * 0.6, (this.r() - 0.5) * 4.5, 1.2 + this.r() * 3.2 * k, 1.8 + this.r() * 1.6); }
  update(dt: number) {
    const { a, D } = this; for (let i = 0; i < N; i++) { const k = i * 8, age = (a[k + 6] += dt), life = a[k + 7];
      if (age >= life) D.scale.setScalar(0.0001); else { const f = Math.exp(-1.6 * dt), w = a[k + 5], sw = Math.sin(age * 2.3 + w); a[k + 3] = a[k + 3] * f; a[k + 4] = a[k + 4] * f - 0.42 * (1 - f); a[k] += (a[k + 3] + sw * 0.55 + 0.12) * dt; a[k + 1] += (a[k + 4] - Math.abs(sw) * 0.05) * dt; const s = Math.min(1, age * 5) * Math.min(1, (life - age) * 1.6); D.position.set(a[k], a[k + 1], a[k + 2]); D.rotation.set(0.5 + 0.4 * Math.sin(age * 1.7 + w), w + 0.6 * sw, -0.75 * Math.cos(age * 2.3 + w)); D.scale.setScalar(Math.max(0.0001, s * (0.8 + 0.5 * h1(i)))); }
      D.updateMatrix(); this.mesh.setMatrixAt(i, D.matrix); }
    this.mesh.instanceMatrix.needsUpdate = true;
  }
}

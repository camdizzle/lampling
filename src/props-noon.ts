/** Props of The Long Noon: moonflowers that pour out night, posts that hold a globe of it, and the Night Bell. */
import * as THREE from 'three';
import { NIGHT_GLSL, U, halo, lathe, merge, noise, paint, rng, tube } from './art';
import { level, type Pt } from './level';
import { glowTexture, Spring, clamp01, facet, mesh, rough, smooth, taper } from './props-kit';
import { NOISE, TAIL } from './worlds/noon-kit';

const C = new THREE.Color(), C2 = new THREE.Color(), L = THREE.MathUtils.lerp;
type Paint = THREE.ColorRepresentation | ((x: number, y: number, z: number, out: THREE.Color) => void);
type Num = number | ((x: number, y: number, z: number) => number);

export interface InkOpts { /** clear body, solid only where it is drawn on or seen edge-on */ glass?: boolean; /** light edge at night */ rim?: THREE.ColorRepresentation; /** how strongly edges are inked by day, 0..1 */ edge?: number }
/**
 * Vertex-coloured material for things that must stand out on blank paper as well as in the night. The attribute `gk` holds two numbers:
 * x, how much the vertex shines in its own colour at night (below 0 it is polished metal), and y, how much of its colour the noon leaves it.
 */
export function inkMat(o: InkOpts = {}, p: THREE.MeshStandardMaterialParameters = {}) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.82, transparent: !!o.glass, ...p }), uRim = { value: new THREE.Color(o.rim ?? 0x7fb4ff) }; m.forceSinglePass = true;
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, { uNoon: U.uNoon, uMirror: U.uMirror, uNights: U.uNights, uInk: U.uInk, uRim });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 gk; varying vec2 vGK; varying vec3 vWP;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvGK = gk; vec4 wAt = vec4(transformed, 1.0);\n#ifdef USE_INSTANCING\nwAt = instanceMatrix * wAt;\n#endif\nvWP = (modelMatrix * wAt).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec2 vGK; varying vec3 vWP; uniform vec3 uRim; float gN, gE; ${NIGHT_GLSL}`)
      .replace('#include <color_fragment>', /* glsl */ `#include <color_fragment>
        gE = nightField(vWP); gN = night01(gE);
        { float l = dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11)); vec3 pale = mix(mix(vec3(l), diffuseColor.rgb, 0.34), vec3(0.96, 0.88, 0.78), 0.52) * (0.80 + 0.4 * l);
          diffuseColor.rgb = mix(mix(pale, diffuseColor.rgb, vGK.y), diffuseColor.rgb * vec3(0.21, 0.25, 0.52) + vec3(0.006, 0.008, 0.028), gN); }`)
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\n{ float mt = clamp(-vGK.x, 0.0, 1.0); metalnessFactor = mix(metalnessFactor, 0.85, mt); roughnessFactor = mix(roughnessFactor, 0.34, mt); }')
      .replace('#include <emissivemap_fragment>', /* glsl */ `#include <emissivemap_fragment>
        { float f = pow(1.0 - abs(dot(normalize(normal), normalize(vViewPosition))), 2.3);
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.07, 0.10, 0.34), f * (1.0 - gN) * ${(o.edge ?? 0.7).toFixed(3)});
          totalEmissiveRadiance += vColor.rgb * max(vGK.x, 0.0) * gN + uRim * f * gN * (0.35 + 0.65 * smoothstep(-0.6, 0.7, normal.y)) * 0.75 + rimGlow(gE) * 0.45;
          ${o.glass ? 'diffuseColor.a = clamp(mix(0.42 - 0.04 * gN, 1.0, max(vGK.y, f * 0.75)), 0.0, 1.0);' : ''} }`)
      // A thin edge can shade far past white, and one such dot would bloom like a lamp.
      .replace('#include <opaque_fragment>', 'outgoingLight = clamp(outgoingLight, vec3(0.0), vec3(6.0));\n#include <opaque_fragment>');
  };
  m.customProgramCacheKey = () => `ink${!!o.glass}|${o.edge ?? 0.7}`;
  return m;
}
/** paint() plus the two numbers `inkMat` reads. */
export function ink(g: THREE.BufferGeometry, c: Paint, shine: Num = 0, keep: Num = 1) {
  const n = paint(g, c), p = n.attributes.position, a = new Float32Array(p.count * 2), of = (v: Num, i: number) => (typeof v === 'function' ? v(p.getX(i), p.getY(i), p.getZ(i)) : v);
  for (let i = 0; i < p.count; i++) { a[i * 2] = of(shine, i); a[i * 2 + 1] = of(keep, i); }
  n.setAttribute('gk', new THREE.BufferAttribute(a, 2)); return n;
}

const D = new THREE.Object3D();
/** What motes are in this world: seed pods of ink blue that show on blank paper and glow like deep-sea lamps in the night. */
export class NoonMotes {
  group = new THREE.Group(); private seeds: THREE.InstancedMesh; private glows: THREE.InstancedMesh; private pop: Float32Array;
  constructor(private pts: Pt[]) {
    const g = [ink(lathe([[0.001, -0.17], [0.07, -0.11], [0.1, -0.02], [0.07, 0.07], [0.02, 0.14]], 9), (_x, y, _z, o) => o.set(0x2f7df0).lerp(C2.set(0x9df4ff), clamp01(0.5 - y * 4)), 1.5, 1)];
    for (let i = 0; i < 4; i++) { const a = (i / 4) * 6.283, s = Math.sin(a), c = Math.cos(a); g.push(ink(tube([[0, 0.12, 0], [s * 0.06, 0.2, c * 0.06], [s * 0.16, 0.24, c * 0.16]], 0.014, 4, 3), 0x1c3fae, 0.7, 1)); }
    this.seeds = new THREE.InstancedMesh(merge(g), inkMat({ rim: 0x8df0ff }), pts.length);
    this.glows = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: glowTexture(), color: 0x3fc8ff, transparent: true, opacity: 0.3, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }), pts.length);
    for (const m of [this.seeds, this.glows]) { m.frustumCulled = false; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); this.group.add(m); }
    this.pop = new Float32Array(pts.length);
  }
  /** Only pods near the hero are placed and drawn. */
  update(got: boolean[], dt: number, t: number, hx: number, hy: number) {
    let n = 0;
    for (let i = 0; i < this.pts.length; i++) {
      this.pop[i] = got[i] ? Math.min(1, this.pop[i] + dt / 0.28) : 0; const p = this.pts[i], k = this.pop[i]; if (k >= 1 || Math.abs(p.x - hx) > 44 || Math.abs(p.y - hy) > 30) continue;
      const s = k === 0 ? 1 : (1 + 1.1 * Math.sin(k * 2.2)) * (1 - k * k);
      D.position.set(p.x, p.y + Math.sin(t * 2.1 + p.x * 0.9) * 0.08 + k * 0.5, 0); D.rotation.set(0, t * 1.4 + i, Math.sin(t * 1.6 + i) * 0.22); D.scale.setScalar(Math.max(0, s) * 1.35); D.updateMatrix(); this.seeds.setMatrixAt(n, D.matrix);
      D.position.z = -0.12; D.rotation.set(0, 0, 0); D.scale.setScalar(k === 0 ? 1.1 + 0.12 * Math.sin(t * 3 + i * 1.7) : (1 + k * 2.4) * (1 - k)); D.updateMatrix(); this.glows.setMatrixAt(n++, D.matrix);
    }
    this.seeds.count = this.glows.count = n; this.seeds.instanceMatrix.needsUpdate = this.glows.instanceMatrix.needsUpdate = true;
  }
}

/** Small stars for the shaders below: `stars(p)` is 0 in the dark between them. */
const STARS = /* glsl */ `float stars(vec2 p, float t){ vec2 i = floor(p), f = fract(p) - 0.5; float h = h21(i); vec2 o = vec2(h21(i + 3.1), h21(i + 7.7)) - 0.5; return smoothstep(0.17, 0.0, length(f - o * 0.6)) * step(0.45, h) * (0.6 + 0.4 * sin(t * (1.5 + 2.0 * h) + h * 60.0)); }`;
function nightShader(uniforms: Record<string, THREE.IUniform>, head: string, main: string, vert = 'vP = position; vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);', o: THREE.ShaderMaterialParameters = {}) {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { uTime: U.uTime, ...uniforms }, vertexShader: `varying vec2 vUv; varying vec3 vP, vN, vV; ${head.includes('attribute') ? head : ''} void main(){ vN = normalMatrix * normal; vV = -(modelViewMatrix * vec4(position, 1.0)).xyz; ${vert} }`,
    fragmentShader: `varying vec2 vUv; varying vec3 vP, vN, vV; uniform float uTime; ${head} ${NOISE} ${STARS} void main(){ ${main} ${TAIL} }`, ...o,
  });
}

/* ------------------------------------------------------------------ moonflowers */

const SEG = 16, RAD = 6, CURL = 30, CR = 3, LEAVES = 5, LR = 6, LC = 5, RIB = 40, ROW = 11, HR = 8, HS = 12;
const A_CURL = (SEG + 1) * RAD, A_LEAF = A_CURL + (CURL + 1) * CR, A_CUP = A_LEAF + LEAVES * LR * LC, A_HEART = A_CUP + ROW * RIB, VERTS = A_HEART + HR * HS;
const STEM_LEN = 1.42, TAU = Math.PI * 2;
function flowerIndex() {
  const out: number[] = [], ring = (at: number, rows: number, n: number) => { for (let i = 0; i < rows; i++) for (let j = 0; j < n; j++) { const a = at + i * n + j, b = at + i * n + ((j + 1) % n); out.push(a, a + n, b, b, a + n, b + n); } };
  ring(0, SEG, RAD); ring(A_CURL, CURL, CR);
  for (let k = 0; k < LEAVES; k++) for (let i = 0; i < LR - 1; i++) for (let j = 0; j < LC - 1; j++) { const a = A_LEAF + k * LR * LC + i * LC + j; out.push(a, a + 1, a + LC, a + 1, a + LC + 1, a + LC); }
  ring(A_CUP, ROW - 1, RIB); ring(A_HEART, HR - 1, HS); return out;
}
/** The veil of night that runs over the lowest petal, falls and spreads at the foot. */
function veilGeometry() {
  const g = new THREE.PlaneGeometry(2, 1, 8, 18), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const s = p.getX(i), v = 0.5 - p.getY(i), fall = clamp01(v / 0.6), run = clamp01((v - 0.6) / 0.4), w = L(0.26, 0.42, fall) + run * 0.85;
    p.setXYZ(i, s * w, L(1.2, 0.03, Math.pow(fall, 1.5)) + 0.05 * (1 - s * s) * (1 - fall), 0.42 + 0.3 * Math.sin(Math.min(1, fall * 1.2) * 1.6) + run * 0.42 * (1 - 0.35 * s * s));
  }
  return g;
}

export class NoonBlooms {
  group = new THREE.Group(); private list: Moonflower[];
  constructor(pts: Pt[]) {
    const mat = inkMat({ rim: 0x8f7bff, edge: 0.55 }, { side: THREE.DoubleSide, roughness: 0.66 }), index = flowerIndex(), veil = veilGeometry();
    this.group.name = 'moonflowers'; this.list = pts.map((p, i) => new Moonflower(p.x, p.y, i, mat, index, veil)); for (const b of this.list) this.group.add(b.group);
  }
  /** `glow` is State.glow: seconds of night left in each flower, or 1 for good. */
  update(glow: number[], dt: number, t: number, hx: number) { for (let i = 0; i < this.list.length; i++) this.list[i].update(glow[i], dt, t, hx); }
  reset() { for (const b of this.list) b.reset(); }
  lit(i: number) { return this.list[i].light; }
  lampAt(i: number, out: THREE.Vector3) { const b = this.list[i]; return out.copy(b.heart).multiplyScalar(b.size).add(b.group.position); }
}

class Moonflower {
  group = new THREE.Group(); light = 0; heart = new THREE.Vector3(0, 1.4, 0.4); size: number;
  private up = new Spring(105, 8); private open = new Spring(62, 6); private left = 0; private since = 99; private flare = 0; private awake = false; private was = 0; private hue = -9;
  private geo = new THREE.BufferGeometry(); private pos: Float32Array; private col: Float32Array; private gk: Float32Array;
  private halo = halo(0x8aa8ff, 3, 0); private veil: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>; private side: number; private spin: number; private cx = new Float32Array(SEG + 1); private cy = new Float32Array(SEG + 1); private ct = new Float32Array(SEG + 1);

  constructor(x: number, y: number, private i: number, mat: THREE.Material, index: number[], veil: THREE.BufferGeometry) {
    const r = rng(i * 53 + 11); this.side = r() < 0.5 ? -1 : 1; this.size = 1.02 + r() * 0.12; this.spin = r() * TAU;
    this.group.position.set(x, y, -0.85); this.group.scale.setScalar(this.size);
    const at = (n: string, s: number) => { const a = new Float32Array(VERTS * s); this.geo.setAttribute(n, new THREE.BufferAttribute(a, s).setUsage(THREE.DynamicDrawUsage)); return a; };
    this.pos = at('position', 3); this.col = at('color', 3); this.gk = at('gk', 2); this.geo.setIndex(index); this.geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 1, 0), 2.1);
    this.veil = new THREE.Mesh(veil, nightShader({ uK: { value: 0 }, uFront: { value: 0 }, uSeed: { value: i * 3.7 } }, 'uniform float uK, uFront, uSeed;', /* glsl */ `
      float v = 1.0 - vUv.y, s = vUv.x * 2.0 - 1.0, w = vn(vec2(s * 5.0 + uSeed, v * 3.0 - uTime * 0.9)), q = vn(vec2(s * 13.0 - uSeed, v * 4.0 - uTime * 1.6));
      float a = smoothstep(1.0, 0.35, abs(s) + 0.35 * w) * smoothstep(0.0, 0.14, v) * smoothstep(1.0, 0.62, v) * smoothstep(uFront, uFront - 0.2, v);
      vec3 c = mix(vec3(0.03, 0.03, 0.20), vec3(0.16, 0.10, 0.62), w) + vec3(0.10, 0.62, 0.95) * pow(q, 4.0) * 1.5 + vec3(0.75, 0.88, 1.0) * stars(vec2(s * 5.0, v * 8.0 - uTime * 0.55), uTime) * 2.4;
      gl_FragColor = vec4(c, a * uK * (0.5 + 0.4 * q));`)); this.veil.renderOrder = 2; this.veil.material.side = THREE.DoubleSide;
    this.group.add(mesh(this.geo, mat, true, false), this.halo, this.veil); this.paintGreen(); this.reset();
  }
  reset() { this.awake = false; this.since = 99; this.light = this.flare = this.was = 0; this.left = 1; this.up.set(0); this.open.set(0); this.shape(0); this.lamp(); }

  update(glow: number, dt: number, t: number, hx: number) {
    const full = level.fade ?? 1, on = glow > 0;
    if (on !== this.awake) { this.awake = on; this.since = 0; if (on) { this.up.v = -4; this.open.v = -1.6; } else this.up.v = -1; }
    // Touched again while it was wearing off: it springs back up.
    else if (on && level.fade && glow > this.was + 0.3) { this.up.v += 2.5; this.open.v += 4; this.flare = 1; }
    this.was = glow; this.since += dt; this.flare = Math.max(0, this.flare - dt * 2);
    const want = on ? clamp01(glow / full) : 0; this.left += (want - this.left) * (1 - Math.exp(-(want > this.left ? 9 : 5) * dt));
    const droop = on && level.fade ? Math.pow(1 - this.left, 1.35) : 0;
    this.up.to = on ? 1 - 0.42 * droop : 0; this.open.to = on ? (this.since > 0.16 ? 1 - 0.5 * droop : -0.04) : 0;
    const near = Math.abs(hx - this.group.position.x) < 22; if (!near && this.up.still && this.open.still && this.since > 3) return;
    this.up.tick(dt); this.open.tick(dt); this.lamp(); this.shape(t, on && level.fade ? smooth(1.6, 0.9, glow) : 0);
  }
  private lamp() {
    const s = this.since, full = this.awake ? (level.fade ? 0.3 + 0.7 * Math.sqrt(this.left) : 1) : 0;
    this.light = this.awake ? smooth(0.2, 0.55, s) * full * (1 + 0.9 * Math.exp(-Math.max(0, s - 0.4) * 2.6) + 0.5 * this.flare) : Math.max(0, this.light - 0.05);
    const l = this.light; this.halo.visible = l > 0.01; this.halo.material.opacity = Math.min(0.6, 0.3 * l); this.halo.scale.setScalar(3.4 + 0.7 * l);
    const u = this.veil.material.uniforms; u.uK.value = Math.min(1, l) * 0.9 * smooth(0.45, 0.85, this.open.x); u.uFront.value = this.awake ? (s - 0.3) * 1.5 : 1.3; this.veil.visible = l > 0.02 && u.uFront.value > 0;
  }
  private paintGreen() {
    const { col, gk } = this, put = (n: number, shine: number, keep: number) => { col[n * 3] = C.r; col[n * 3 + 1] = C.g; col[n * 3 + 2] = C.b; gk[n * 2] = shine; gk[n * 2 + 1] = keep; };
    for (let n = 0; n < A_CURL; n++) { const u = Math.floor(n / RAD) / SEG; C.set(0x1d5a68).lerp(C2.set(0x6fae9e), u); put(n, 0.05 + 0.1 * u, 0.5); }
    for (let n = A_CURL; n < A_LEAF; n++) { C.set(0x3f8f98); put(n, 0.4, 0.5); }
    for (let n = A_LEAF; n < A_CUP; n++) { const m = (n - A_LEAF) % (LR * LC), u = Math.floor(m / LC) / (LR - 1), v = Math.abs((m % LC) / (LC - 1) * 2 - 1); C.set(0x1c5c66).lerp(C2.set(0x63b3a4), 0.25 * u + 0.35 * v); if (v < 0.1) C.lerp(C2.set(0xbfe9d6), 0.6); put(n, v < 0.1 ? 0.35 : 0.08, 0.45); }
    for (let n = A_HEART; n < VERTS; n++) { const m = n - A_HEART, k = noise(Math.floor(m / HS) * 0.9, (m % HS) * 0.7, 4); C.set(0xfff4da).lerp(C2.set(0xb9c4f0), smooth(0.55, 0.8, k) * 0.7); put(n, 0, 1); }
  }
  /** Bends stem, leaves, cup and heart. `shiver` 0..1 is the tremble just before it closes. */
  private shape(t: number, shiver = 0) {
    const { pos: p, col, gk, cx, cy, ct } = this, up = this.up.x, o = this.open.x, a = clamp01(o), lit = this.light, s0 = this.side;
    const breeze = Math.sin(t * 1.2 + this.i * 2.1) * 0.04 + Math.sin(t * 2.7 + this.i) * 0.014 + shiver * Math.sin(t * 46) * 0.02;
    let x = 0, y = -0.04, th = 0, n = 0; const ds = STEM_LEN / SEG;
    for (let i = 0; i <= SEG; i++) {
      const u = i / SEG, sleep = s0 * (0.1 + 2.5 * smooth(0.45, 1, u) - 0.35 * Math.sin(u * 3.1)), wake = s0 * (0.34 * Math.sin(u * 5.4 + 0.3) - 0.1 * u);
      th = sleep + (wake - sleep) * up + breeze * u * 2; if (i) { x += Math.sin(th) * ds; y += Math.cos(th) * ds; } cx[i] = x; cy[i] = y; ct[i] = th;
      const r = 0.056 - 0.024 * u + 0.035 * Math.pow(1 - u, 6);
      for (let j = 0; j < RAD; j++) { const q = (j / RAD) * TAU, c = Math.cos(q) * r; p[n++] = x + Math.cos(th) * c; p[n++] = y - Math.sin(th) * c; p[n++] = Math.sin(q) * r; }
    }
    // A tendril winds up the stem and lets go near the top.
    for (let i = 0; i <= CURL; i++) {
      const u = i / CURL, f = Math.min(0.78, u * 0.92) * SEG, k = Math.min(SEG - 1, Math.floor(f)), v = f - k, free = smooth(0.78, 1, u), q = u * 21 + this.spin, R = 0.075 - 0.02 * u + free * (0.2 - 0.12 * smooth(0.9, 1, u)), tt = ct[k];
      const mx = L(cx[k], cx[k + 1], v) + Math.cos(tt) * Math.cos(q) * R - s0 * free * 0.16, my = L(cy[k], cy[k + 1], v) - Math.sin(tt) * Math.cos(q) * R + free * 0.1, mz = Math.sin(q) * R, r = 0.013 * (1 - 0.6 * u);
      for (let j = 0; j < CR; j++) { const e = (j / CR) * TAU; p[n++] = mx + Math.cos(e) * Math.cos(q) * r; p[n++] = my + Math.sin(e) * r; p[n++] = mz + Math.cos(e) * Math.sin(q) * r; }
    }
    // Heart-shaped leaves, hanging while it sleeps.
    for (let k = 0; k < LEAVES; k++) {
      const row = 1 + k * 2.5, k0 = Math.min(SEG, Math.floor(row)), az = this.spin + k * 2.4, sa = Math.sin(az), ca = Math.cos(az) * 0.8 + 0.2, len = 0.6 - k * 0.055, wide = 0.27 - k * 0.022; let r = 0.02, yy = 0;
      for (let i = 0; i < LR; i++) {
        const u = i / (LR - 1), phi = L(0.95, 0.7, up) + u * L(2.0, 1.25, up) + breeze * 2 * u, w = wide * Math.pow(Math.sin(Math.PI * Math.min(0.995, 0.03 + 0.97 * Math.pow(u, 0.62))), 0.8);
        if (i) { r += (Math.sin(phi) * len) / (LR - 1); yy += (Math.cos(phi) * len) / (LR - 1); }
        for (let j = 0; j < LC; j++) { const v = (j / (LC - 1)) * 2 - 1, back = u < 0.4 ? Math.abs(v) * (0.4 - u) * 0.3 : 0, lift = 0.4 * v * v * w; p[n++] = cx[k0] + sa * (r - back) + ca * v * w; p[n++] = cy[k0] + yy + lift; p[n++] = ca * (r - back) - sa * v * w; }
      }
    }
    // The cup: by day a furled, spiral bud; open, one round dish creased into a five-pointed star.
    const tilt = 1.02 * a * clamp01(up * 1.2), sT = Math.sin(tilt), cT = Math.cos(tilt), sL = Math.sin(th), cL = Math.cos(th), shrink = 1 + (o - a) * 0.2;
    const put = (lx: number, ly: number, lz: number) => { const y1 = ly * cT - lz * sT, z1 = ly * sT + lz * cT; p[n++] = x + lx * cL + y1 * sL; p[n++] = y - lx * sL + y1 * cL; p[n++] = z1; };
    let m = A_CUP; const breath = 1 + 0.03 * Math.sin(t * 1.5 + this.i), tone = a * 4 + lit, recolour = Math.abs(tone - this.hue) > 0.004; if (recolour) this.hue = tone;
    for (let i = 0; i < ROW; i++) {
      const u = i / (ROW - 1), ut = Math.min(1, u / 0.3), fl = Math.max(0, (u - 0.3) / 0.7), bud = 0.05 + 0.19 * Math.pow(Math.sin(Math.PI * Math.min(0.97, Math.pow(u, 0.8))), 1.15) * (1 - 0.3 * u), turn = 4.6 * Math.pow(u, 1.25) * (1 - o);
      for (let j = 0; j < RIB; j++, m++) {
        const q = (j / RIB) * TAU, star = Math.cos(q * 5), rOpen = 0.045 + 0.09 * Math.pow(ut, 1.6) + 0.71 * Math.pow(fl, 0.86) * (1 + 0.05 * star), yOpen = 0.4 * ut + 0.2 * fl - 0.2 * fl * fl + 0.045 * star * Math.sin(fl * Math.PI) + 0.022 * fl * fl * Math.sin(q * 10 + t * 1.3);
        const r = L(bud * (1 + 0.32 * star * Math.sin(Math.PI * Math.min(1, u * 1.1))) * breath, rOpen, o) * shrink, h = L(1.04 * u, yOpen, o), g = q + turn + this.spin; put(Math.sin(g) * r, h, Math.cos(g) * r);
        if (!recolour) continue;
        // Bleached outside with the night just showing in its folds; ink, violet and a cyan hem inside.
        const ridge = 0.5 + 0.5 * star, ray = Math.pow(ridge, 7) * smooth(0, 0.12, fl) * (1 - fl * 0.62), hem = smooth(0.86, 1, fl);
        C.set(0x2c34a4).lerp(C2.set(0xfff3df), smooth(0.08, 0.6, ridge)); if (u < 0.12) C.lerp(C2.set(0x6fae9e), 0.8);
        if (a > 0.001) { C2.set(0x060428).lerp(TINT.set(0x14126a), smooth(0, 0.5, fl)).lerp(TINT.set(0x4a22b0), smooth(0.45, 0.95, fl)).lerp(TINT.set(0x8df0ff), hem).lerp(TINT.set(0xe9efff), ray); C.lerp(C2, smooth(0.05, 0.6, a)); }
        col[m * 3] = C.r; col[m * 3 + 1] = C.g; col[m * 3 + 2] = C.b; gk[m * 2] = 0.12 + lit * (0.2 + 0.6 * ray + 0.7 * hem) * a; gk[m * 2 + 1] = 0.35 + 0.65 * smooth(0.6, 0.15, ridge);
      }
    }
    const hr = 0.15 * smooth(0.1, 0.8, o) * (1 + 0.1 * this.flare); let v = A_HEART;
    for (let i = 0; i < HR; i++) for (let j = 0; j < HS; j++, v++) { const f = (i / (HR - 1)) * Math.PI, q = (j / HS) * TAU; put(Math.sin(f) * Math.sin(q) * hr, 0.42 + 0.06 * a - Math.cos(f) * hr, Math.sin(f) * Math.cos(q) * hr); gk[v * 2] = lit * 1.75; }
    this.geo.attributes.position.needsUpdate = true; if (recolour) this.geo.attributes.color.needsUpdate = this.geo.attributes.gk.needsUpdate = true; this.geo.computeVertexNormals();
    this.heart.set(x + 0.46 * cT * sL, y + 0.46 * cT * cL, 0.46 * sT); this.halo.position.copy(this.heart); this.halo.position.z -= 0.55; this.veil.position.x = x;
  }
}
const TINT = new THREE.Color();

/* ------------------------------------------------------------------ lamp posts */

const drift = (x: number, y: number, z: number, o: THREE.Color) => { o.set(0x5d5474).lerp(C.set(0xa08fa0), noise(x * 13, y * 2.1, z * 13) * 0.9); if (y < 0.5) o.lerp(C.set(0xe9e2ee), 0.7 * (1 - y / 0.5)); };
/** Crystals of salt round a foot. */
function salt(n: number, r0: number, size: number, seed: number) {
  const r = rng(seed), out: THREE.BufferGeometry[] = [];
  for (let i = 0; i < n; i++) { const a = (i / n) * TAU + r() * 0.5, s = size * (0.6 + r() * 0.8), g = new THREE.CylinderGeometry(s * 0.55, s, s * 1.7, 5); g.rotateZ((r() - 0.5) * 0.9); g.rotateY(r() * 6); g.translate(Math.cos(a) * r0 * (0.8 + r() * 0.4), s * 0.5, Math.sin(a) * r0 * (0.8 + r() * 0.4)); out.push(ink(facet(g), i % 3 ? 0xf6efe6 : 0xaebcec, i % 3 ? 0.12 : 0.4, 0.4)); }
  return out;
}
function rope(x: number, y: number, r: number, turns: number, tiltZ = 0, z = 0) {
  const out: THREE.BufferGeometry[] = [];
  for (let i = 0; i < turns; i++) { const g = new THREE.TorusGeometry(r, 0.02, 4, 10); g.rotateX(Math.PI / 2 + 0.12 * (i % 2 ? 1 : -1)); g.translate(0, (i - turns / 2) * 0.042, 0); g.rotateZ(tiltZ); g.translate(x, y, z); out.push(ink(g, i % 2 ? 0xd8c4a8 : 0xc0a78e, 0, 0.7)); }
  return out;
}
function crook(s: number) {
  const pole = taper([[s * 0.05, -0.1, 0], [s * -0.05, 0.6, 0], [s * 0.06, 1.25, 0.02], [s * -0.05, 1.95, 0], [s * -0.02, 2.5, 0], [s * 0.14, 2.82, 0], [s * 0.42, 2.9, 0], [s * 0.64, 2.76, 0], [s * 0.66, 2.6, 0]], u => 0.115 - 0.075 * u + 0.05 * Math.pow(1 - u, 9), 32, 7);
  const parts = [ink(rough(pole, 0.02, 6), drift, 0, 0.6), ...rope(s * -0.04, 1.98, 0.085, 5), ...rope(s * 0.02, 0.98, 0.1, 3), ...salt(9, 0.2, 0.1, s + 3)];
  // A few pegs and a dry spur, where something used to hang.
  parts.push(ink(taper([[s * -0.05, 1.62, 0], [s * -0.24, 1.78, 0.04], [s * -0.32, 2.0, 0.05]], u => 0.035 * (1 - 0.7 * u), 8, 5), drift, 0, 0.6)); return merge(parts);
}
function cageGeometry() {
  const dark = 0x35417e, parts = [ink(lathe([[0.001, -0.16], [0.1, -0.17], [0.25, -0.24], [0.285, -0.235], [0.27, -0.2], [0.1, -0.1], [0.035, -0.06], [0.03, 0], [0.001, 0.02]], 18), dark, -0.5, 1), ink(lathe([[0.001, -0.78], [0.02, -0.83], [0.045, -0.79], [0.1, -0.77], [0.13, -0.735], [0.1, -0.72], [0.001, -0.72]], 16), dark, -0.5, 1)];
  for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU + 0.63, s = Math.sin(a), c = Math.cos(a); parts.push(ink(tube([[s * 0.1, -0.75, c * 0.1], [s * 0.26, -0.62, c * 0.26], [s * 0.295, -0.47, c * 0.295], [s * 0.255, -0.31, c * 0.255], [s * 0.2, -0.22, c * 0.2]], 0.012, 9, 4), dark, -0.5, 1)); }
  parts.push(ink(tube([[0, 0, 0], [0, 0.06, 0], [0, 0.11, 0]], 0.014, 3, 5), dark, -0.5, 1)); return merge(parts);
}

/** A driftwood crook with a glass globe. Reached, the globe fills with night and a small moon wakes in it. */
export class NoonPosts {
  group = new THREE.Group(); private list: { l: THREE.Group; u: { uK: THREE.IUniform<number>; uF: THREE.IUniform<number> }; h: THREE.Sprite; sp: Spring; on: boolean; k: number; at: THREE.Vector3 }[];
  constructor(pts: Pt[], blooms: Pt[]) {
    this.group.name = 'moonposts'; const wood = inkMat({ rim: 0x8fa0ff }), geos = [1, -1].map(crook), cage = cageGeometry(), ball = new THREE.SphereGeometry(0.262, 22, 14);
    this.list = pts.map((p, i) => {
      // The crook leans away from the nearest flower so the two never tangle.
      let near = 99, dx = 1; for (const b of blooms) if (Math.hypot(b.x - p.x, b.y - p.y) < near) { near = Math.hypot(b.x - p.x, b.y - p.y); dx = b.x - p.x; }
      const s = dx > 0 ? -1 : 1, g = new THREE.Group(), l = new THREE.Group(), u = { uK: { value: 0 }, uF: { value: 0 } }, h = halo(0x9fc4ff, 2.4, 0);
      const globe = new THREE.Mesh(ball, nightShader({ ...u, uSeed: { value: i * 2.3 } }, 'uniform float uK, uF, uSeed;', /* glsl */ `
        vec3 n = normalize(vN), v = normalize(vV); float f = pow(1.0 - abs(dot(n, v)), 2.2); vec2 q = n.xy; float lvl = uK * 2.4 - 1.2 + 0.07 * sin(q.x * 7.0 + uTime * 3.0) * (1.0 - uK), full = smoothstep(lvl + 0.04, lvl - 0.04, q.y);
        float m1 = smoothstep(0.48, 0.45, length(q - vec2(0.02, 0.03))), m2 = smoothstep(0.41, 0.47, length(q - vec2(0.22, 0.13))), moon = m1 * m2;
        vec3 dayc = mix(vec3(0.93, 0.90, 0.86), vec3(0.34, 0.42, 0.75), f + moon * 0.35);
        vec3 nc = mix(vec3(0.020, 0.030, 0.17), vec3(0.09, 0.05, 0.34), vn(q * 2.6 + uSeed + uTime * 0.12)) + vec3(0.8, 0.9, 1.0) * stars(q * 5.0 + uSeed, uTime) * (1.0 - m1) * 0.9 + vec3(0.10, 0.45, 0.80) * f * 1.1;
        nc += vec3(1.0, 0.95, 0.82) * moon * (1.7 + 1.6 * uF) + vec3(0.30, 0.42, 0.95) * exp(-abs(q.y - lvl) * 14.0) * (1.0 - uK) * 2.0;
        float spec = pow(max(0.0, dot(reflect(-v, n), normalize(vec3(-0.45, 0.75, 0.5)))), 40.0); gl_FragColor = vec4(mix(dayc, nc, full) + spec * 0.6, mix(0.62 + 0.38 * f, 1.0, full));`));
      globe.position.y = -0.47; globe.renderOrder = 1; g.position.set(p.x, p.y, -1); l.position.set(s * 0.66, 2.52, 0); h.position.set(0, -0.47, 0.1); l.add(mesh(cage, wood), globe, h); g.add(mesh(geos[s > 0 ? 0 : 1], wood), l); this.group.add(g);
      return { l, u, h, sp: new Spring(22, 1.3), on: false, k: 0, at: new THREE.Vector3(p.x + s * 0.66, p.y + 2.05, -0.75) };
    });
  }
  update(post: number, dt: number, t: number) {
    for (let i = 0; i < this.list.length; i++) {
      const p = this.list[i], on = post >= i; if (on !== p.on) { p.on = on; if (on) p.sp.v = 5; } p.k = on ? Math.min(1, p.k + dt * 1.9) : 0;
      p.l.rotation.z = p.sp.tick(dt) * 0.5 + Math.sin(t * 1.3 + i * 1.3) * 0.05; const flash = Math.sin(Math.PI * p.k);
      p.u.uK.value = smooth(0, 1, p.k); p.u.uF.value = flash; p.h.visible = p.k > 0; p.h.material.opacity = 0.2 * p.k + 0.3 * flash; p.h.scale.setScalar(2.1 + flash * 1.8);
    }
  }
  lit(i: number) { return this.list[i].k; }
  lampAt(i: number, o: THREE.Vector3) { return o.copy(this.list[i].at); }
  reset() { for (const p of this.list) { p.on = false; p.k = 0; p.sp.set(0); } }
}

/* ------------------------------------------------------------------ the Night Bell */

const BY = 3.42;
/** Seconds after the first pull at which the clapper strikes. */
const STRIKES = [0.42, 1.27, 2.12, 2.97, 3.82, 4.67];
function frameGeometry() {
  const beam = (a: [number, number, number][], r0: number, r1: number, seg = 20) => ink(rough(taper(a, u => L(r0, r1, u) + 0.03 * Math.pow(1 - u, 8), seg, 7), 0.035, 3.2, a[0][0]), drift, 0, 0.6);
  const parts = [beam([[-1.72, -0.1, 0], [-1.5, 1.1, 0.03], [-1.44, 2.3, 0], [-1.16, 3.55, 0], [-1.12, 4.1, 0]], 0.17, 0.115, 26), beam([[1.42, -0.1, 0.02], [1.5, 1.2, 0], [1.3, 2.5, 0], [1.36, 3.6, 0], [1.2, 4.35, 0]], 0.2, 0.12, 26),
    beam([[-1.75, 3.52, 0.02], [-0.9, 3.72, 0], [0, 3.74, 0.02], [0.9, 3.9, 0], [1.9, 4.06, 0]], 0.14, 0.11, 26), beam([[-1.42, 2.75, 0.03], [-1.05, 3.25, 0.03], [-0.62, 3.7, 0.03]], 0.07, 0.055, 10), beam([[1.32, 2.9, 0.03], [1.05, 3.4, 0.03], [0.66, 3.82, 0.03]], 0.07, 0.055, 10),
    beam([[-1.6, 0.32, -0.1], [0, 0.18, -0.16], [1.5, 0.36, -0.1]], 0.075, 0.07, 14), ...rope(-1.17, 3.62, 0.15, 6, -0.1), ...rope(1.35, 3.96, 0.155, 6, 0.05), ...rope(0, 3.74, 0.16, 5, Math.PI / 2 - 0.1)];
  for (const [x, n, k] of [[-1.72, 9, 5], [1.44, 10, 8]]) for (const g of salt(n, 0.3, 0.14, k)) { g.translate(x, 0, 0); parts.push(g); }
  // Two small paper streamers, faded by the long day.
  for (const [x, y, l] of [[-1.7, 3.5, 0.8], [1.85, 4.02, 1.05], [1.72, 4.0, 0.6]]) { const g = new THREE.PlaneGeometry(0.11, l, 1, 8), p = g.attributes.position; g.translate(0, -l / 2, 0); for (let i = 0; i < p.count; i++) { const q = -p.getY(i); p.setXYZ(i, p.getX(i) + 0.07 * Math.sin(q * 5), p.getY(i), 0.08 * Math.sin(q * 4 + 1)); } g.computeVertexNormals(); g.translate(x, y, 0.1); const b = g.clone(); b.scale(1, 1, 1); parts.push(ink(g, l > 0.9 ? 0x6f7fd8 : 0xb48ad0, 0.35, 0.8)); }
  return merge(parts);
}
function bellGeometry() {
  const bronze = (_x: number, y: number, _z: number, o: THREE.Color) => { o.set(0x25306f).lerp(C.set(0x4f63b8), clamp01(1 + y * 0.62) * 0.8); if (y < -1.36 || (y > -1.08 && y < -1.02) || (y > -0.42 && y < -0.36)) o.set(0x93a8ec); };
  const parts = [ink(lathe([[0.001, -0.14], [0.12, -0.14], [0.2, -0.17], [0.34, -0.24], [0.41, -0.35], [0.435, -0.36], [0.44, -0.42], [0.43, -0.43], [0.46, -0.66], [0.5, -0.88], [0.56, -1.01], [0.585, -1.02], [0.6, -1.08], [0.595, -1.09], [0.7, -1.27], [0.79, -1.355], [0.8, -1.365], [0.8, -1.42], [0.76, -1.44], [0.7, -1.4]], 44), bronze, -0.42, 1), ink(lathe([[0.7, -1.4], [0.6, -1.24], [0.5, -0.95], [0.4, -0.5], [0.001, -0.3]], 30), 0x0d0f38, 0.5, 1)];
  // Hand-beaten, then pricked with stars inside.
  const p = parts[0].attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getX(i), p.getZ(i)), d = 1 - 0.012 * Math.max(0, Math.sin(a * 9 + p.getY(i) * 8)) * Math.sin(p.getY(i) * 19 + a * 4); p.setX(i, p.getX(i) * d); p.setZ(i, p.getZ(i) * d); }
  // The phases of the moon round its waist.
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * TAU, full = Math.max(0.06, 1 - Math.abs(((i + 4) % 9) - 4) / 2.7), r = 0.115, s = new THREE.Shape(); s.absarc(0, 0, r, -Math.PI / 2, Math.PI / 2, false); const bulge = r * (1 - 2 * full); for (let k = 1; k <= 12; k++) { const q = Math.PI / 2 - (k / 12) * Math.PI; s.lineTo(Math.cos(q) * bulge * 0.98, Math.sin(q) * r); }
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.02, bevelEnabled: false, curveSegments: 12 }), f = i > 4 ? Math.PI : 0; g.rotateZ(f); g.rotateX(-0.2); g.translate(0, -0.72, 0.478); g.rotateY(a); parts.push(ink(g, 0xf3ead2, 0.9, 1));
  }
  for (const s of [1, -1]) { const g = new THREE.TorusGeometry(0.1, 0.035, 7, 16); g.translate(s * 0.075, -0.07, 0); parts.push(ink(g, 0x6f83cf, -0.5, 1)); }
  return merge(parts);
}
function clapperGeometry() {
  const parts = [ink(tube([[0, -0.3, 0], [0, -0.8, 0], [0, -1.35, 0]], 0.026, 6, 6), 0x3a457f, -0.4, 1), ink(new THREE.SphereGeometry(0.135, 16, 12).translate(0, -1.44, 0), 0x7f92dd, -0.4, 1), ink(tube([[0, -1.55, 0], [0.012, -1.8, 0], [-0.01, -2.04, 0]], 0.018, 8, 5), 0xd8c4a8, 0, 0.8)];
  const knot = new THREE.IcosahedronGeometry(0.06, 1); knot.translate(0, -2.06, 0); parts.push(ink(knot, 0x8b5cc8, 0.5, 1));
  for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU; parts.push(ink(tube([[Math.sin(a) * 0.025, -2.08, Math.cos(a) * 0.025], [Math.sin(a) * 0.055, -2.2, Math.cos(a) * 0.055], [Math.sin(a) * 0.05, -2.34, Math.cos(a) * 0.05]], 0.013, 4, 4), i % 2 ? 0x8b5cc8 : 0x5a6be0, 0.5, 1)); }
  return merge(parts);
}

/** The Night Bell. Same shape as the Great Lamp: `won` rings it. */
export class NightBell {
  group = new THREE.Group(); light = 0; readonly at = new THREE.Vector3();
  private swing = new THREE.Group(); private bell: THREE.Mesh; private clapper: THREE.Mesh; private h = halo(0x86a4ff, 5, 0); private rings: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>; private t = -1;
  constructor(p: Pt) {
    const mat = inkMat({ rim: 0x8fb0ff, edge: 0.6 }, { side: THREE.DoubleSide, roughness: 0.6 }); this.group.name = 'nightbell'; this.group.position.set(p.x, p.y, -0.75); this.at.set(p.x, p.y + BY - 1, 0.1);
    this.swing.position.y = BY + 0.2; this.bell = mesh(bellGeometry(), mat); this.clapper = mesh(clapperGeometry(), mat); this.swing.add(this.bell, this.clapper); this.h.position.set(0, BY - 0.8, 0.2);
    this.rings = new THREE.Mesh(new THREE.PlaneGeometry(44, 44), nightShader({ uT: { value: -1 }, uAt: { value: STRIKES } }, `uniform float uT; uniform float uAt[${STRIKES.length}];`, /* glsl */ `
      vec2 q = vP.xy; float r = length(q) + 0.10 * sin(atan(q.y, q.x) * 5.0 + uT), a = 0.0; vec3 glow = vec3(0.0);
      for (int i = 0; i < ${STRIKES.length}; i++) { float age = uT - uAt[i]; if (age > 0.0 && age < 3.2) { float R = 0.7 + 8.4 * age - 0.5 * age * age, w = 0.5 + age * 1.1, life = 1.0 - age / 3.2, d = R - r;
        a = max(a, smoothstep(0.0, 0.10, d) * smoothstep(w, w * 0.25, d) * life); glow += (vec3(1.0, 0.34, 0.16) * exp(-d * d * 60.0) * 0.9 + vec3(0.20, 0.34, 1.0) * exp(-abs(d) * 3.0) * 0.28) * life; } }
      vec3 c = mix(vec3(0.020, 0.030, 0.17), vec3(0.13, 0.06, 0.36), vn(q * 0.55 + uT * 0.2)) + vec3(0.75, 0.88, 1.0) * stars(q * 1.9, uTime) * 1.6;
      float k = clamp(a * 0.88 + dot(glow, vec3(0.5)), 0.0, 1.0); if (k < 0.004) discard; gl_FragColor = vec4((c * a * 0.88 + glow) / max(k, 0.001), k);`)); this.rings.position.set(0, BY - 0.9, -0.35); this.rings.frustumCulled = false; this.rings.renderOrder = 1;
    this.group.add(mesh(frameGeometry(), mat), this.swing, this.h, this.rings); this.reset();
  }
  update(won: boolean, dt: number, time: number) {
    if (!won) { if (this.t >= 0) this.reset(); const a = Math.sin(time * 0.8) * 0.022; this.swing.rotation.z = a; this.clapper.rotation.z = Math.sin(time * 0.8 - 0.7) * 0.035; return; }
    if (this.t < 0) this.t = 0; this.t += dt; const t = this.t, W = Math.PI / 0.85, amp = (0.62 * smooth(0, 0.5, t)) * Math.exp(-t * 0.11);
    // Each swing ends with a strike, and each strike sends out a ring of night.
    this.swing.rotation.z = -Math.sin(t * W) * amp; this.clapper.rotation.z = Math.sin(t * W - 0.75) * amp * 0.62;
    let hit = 0; for (const s of STRIKES) if (t > s) hit = Math.max(hit, Math.exp(-(t - s) * 3.2)); this.bell.scale.setScalar(1 + 0.02 * hit * Math.sin(t * 60)); this.light = smooth(0.3, 0.7, t) * (0.7 + 0.9 * hit);
    this.h.visible = t > 0.3; this.h.material.opacity = 0.1 + 0.3 * hit; this.h.scale.setScalar(4 + 2.5 * hit); this.rings.material.uniforms.uT.value = t; this.rings.visible = t > STRIKES[0] && t < STRIKES[STRIKES.length - 1] + 3.2;
  }
  reset() { this.t = -1; this.light = 0; this.swing.rotation.z = this.clapper.rotation.z = 0; this.bell.scale.setScalar(1); this.h.visible = this.rings.visible = false; }
}

/** The Long Legs of Noon: pale paper with hard cobalt shade by day, inked and lit from inside by night. One material draws scale, feather, cloth, horn, cloud and window. */
import * as THREE from 'three';
import { enliven, noise } from '../art';
import { NOISE, base } from './noon-kit';

export type V3 = [number, number, number];
export const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z), C = (c: THREE.ColorRepresentation) => new THREE.Color(c);
export const { lerp, clamp, smoothstep: smooth } = THREE.MathUtils;
export const TAU = Math.PI * 2;
/** What a surface is, for the shader. `u` runs -1..1 across it and `v` along it (0..1, or world units on cloth and carved bands). */
export const KIND = { skin: 0, feather: 1, scute: 2, cloth: 3, horn: 4, cloud: 5, pane: 6, down: 7, band: 8, pave: 9 } as const;
export const PAPER = { cream: C(0xf4e6cc), warm: C(0xe6cfae), blue: C(0x9fb0ea), slate: C(0x5a68b4), rose: C(0xd98a9e), lilac: C(0xb49be0), teal: C(0x5fb8c4), straw: C(0xe2c07e) };
export const LIGHT = { cyan: C(0x2ad4e8), violet: C(0x8a5cff), pink: C(0xff5fb4), sky: C(0x4a8cff), pearl: C(0xaecbff), honey: C(0xffb45a), none: C(0x000000) };
export const mixed = (a: THREE.Color, b: THREE.Color, k: number) => a.clone().lerp(b, k);
export const dim = (c: THREE.Color, k: number) => c.clone().multiplyScalar(k);

export interface Pen { kind?: number; /** full colour, seen at night and faintly by day */ color?: THREE.Color; /** light it gives at night */ lum?: THREE.Color; /** cobalt shade drawn on by day, 0..1 */ ink?: number; /** how far the wind moves it */ sway?: number; seed?: number }
type Spot = (u: number, v: number, p: THREE.Vector3) => void;
const A = V(0, 0, 0), B = V(0, 0, 0), D = V(0, 0, 0), P = V(0, 0, 0);
/** Collects patches into one mesh. */
export class Hide {
  p: number[] = []; n: number[] = []; c: number[] = []; m: number[] = []; l: number[] = []; s: number[] = []; i: number[] = [];
  get count() { return this.p.length / 3; }
  /** Things too flat to throw a shadow. */ private low?: Hide; get lay() { return (this.low ??= new Hide()); } get laid() { return this.low; }
  /**
   * A patch of (nu + 1) x (nv + 1) points; `at` places each for u, v in 0..1. Its front is u x v; `flip` turns it over.
   * `mark` gives the shader's own u and v, and `tint` may change the pen point by point.
   */
  patch(nu: number, nv: number, at: Spot, pen: Pen = {}, o: { flip?: boolean; mark?: (u: number, v: number) => [number, number]; tint?: (u: number, v: number, p: THREE.Vector3, q: { color: THREE.Color; lum: THREE.Color; ink: number; sway: number }) => void } = {}) {
    const from = this.count, W = nu + 1, H = nv + 1, pts = new Float32Array(W * H * 3), kind = pen.kind ?? 0, seed = pen.seed ?? 0, q = { color: new THREE.Color(), lum: new THREE.Color(), ink: 0, sway: 0 };
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { at(i / nu, j / nv, P); pts.set([P.x, P.y, P.z], (j * W + i) * 3); }
    const get = (i: number, j: number, out: THREE.Vector3) => out.fromArray(pts, (j * W + i) * 3);
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
      get(Math.min(nu, i + 1), j, A).sub(get(Math.max(0, i - 1), j, D)); get(i, Math.min(nv, j + 1), B).sub(get(i, Math.max(0, j - 1), D)); D.crossVectors(A, B); if (o.flip) D.negate(); const L = D.length(); if (L > 1e-9) D.divideScalar(L); else D.set(0, 1, 0);
      get(i, j, P); q.color.copy(pen.color ?? PAPER.cream); q.lum.copy(pen.lum ?? LIGHT.none); q.ink = pen.ink ?? 0; q.sway = pen.sway ?? 0; o.tint?.(i / nu, j / nv, P, q);
      const [mu, mv] = o.mark ? o.mark(i / nu, j / nv) : [(i / nu) * 2 - 1, j / nv];
      this.put(P, D, q.color, mu, mv, kind, seed, q.lum, q.ink, q.sway);
    }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = from + j * W + i, b = a + 1, c = a + W, d = c + 1; if (o.flip) this.i.push(a, c, b, b, c, d); else this.i.push(a, b, c, b, d, c); }
    return this;
  }
  private put(p: THREE.Vector3, n: THREE.Vector3, c: THREE.Color, u: number, v: number, kind: number, seed: number, l: THREE.Color, ink: number, sway: number) {
    this.p.push(p.x, p.y, p.z); this.n.push(n.x, n.y, n.z); this.c.push(c.r, c.g, c.b); this.m.push(u, v, kind, seed); this.l.push(l.r, l.g, l.b, ink); this.s.push(sway);
  }
  /** Any ready-made geometry, moved by `m`. */
  solid(g: THREE.BufferGeometry, pen: Pen = {}, m?: THREE.Matrix4, tint?: (x: number, y: number, z: number, q: { color: THREE.Color; lum: THREE.Color; ink: number }) => void) {
    if (m) g.applyMatrix4(m); const from = this.count, pos = g.attributes.position, nor = g.attributes.normal, uv = g.attributes.uv, q = { color: new THREE.Color(), lum: new THREE.Color(), ink: 0 };
    for (let i = 0; i < pos.count; i++) { P.fromBufferAttribute(pos, i); D.fromBufferAttribute(nor, i); q.color.copy(pen.color ?? PAPER.cream); q.lum.copy(pen.lum ?? LIGHT.none); q.ink = pen.ink ?? 0; tint?.(P.x, P.y, P.z, q); this.put(P, D, q.color, uv ? uv.getX(i) * 2 - 1 : 0, uv ? uv.getY(i) : 0, pen.kind ?? 0, pen.seed ?? 0, q.lum, q.ink, pen.sway ?? 0); }
    if (g.index) for (let i = 0; i < g.index.count; i++) this.i.push(from + g.index.getX(i)); else for (let i = 0; i < pos.count; i++) this.i.push(from + i);
    g.dispose(); return this;
  }
  build() {
    const g = new THREE.BufferGeometry(), f = (k: string, a: number[], n: number) => g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(a), n)), b = (k: string, a: number[], n: number, by: number) => { const u = new Uint8Array(a.length); for (let i = 0; i < a.length; i++) u[i] = clamp(a[i] * by, 0, 255); g.setAttribute(k, new THREE.BufferAttribute(u, n, true)); };
    f('position', this.p, 3); f('normal', this.n, 3); b('color', this.c, 3, 255); f('mark', this.m, 4); b('lum', this.l, 4, 255); f('sway', this.s, 1); g.setIndex(this.i);
    this.p = this.n = this.c = this.m = this.l = this.s = this.i = []; return g;
  }
}
/** One Hide per stretch of x, and for tall things per `storey`, so that what is off the screen is skipped. */
export class Hides {
  m = new Map<string, Hide>();
  constructor(public size = 24) {}
  at(x: number, storey = 0) { const k = `${Math.floor(x / this.size)}|${storey}`; let v = this.m.get(k); if (!v) this.m.set(k, (v = new Hide())); return v; }
  build(mat: THREE.Material, into: THREE.Object3D, cast = true) { const put = (v: Hide, shade: boolean) => { if (!v.count) return; const o = new THREE.Mesh(v.build(), mat); o.castShadow = shade; o.receiveShadow = true; o.matrixAutoUpdate = false; into.add(o); };
    for (const v of this.m.values()) { if (v.laid) put(v.laid, false); put(v, cast); } }
}

/** The noon sky in GLSL: high and white, with broad faint rays standing out from where his tail burns, far to the right. */
export const NOON_SKY = /* glsl */ `
vec3 noonDay(vec3 d){ float e = max(0.0, d.y / max(0.05, length(d.xz))); vec3 c = mix(uHor, vec3(0.80, 0.84, 0.92), smoothstep(0.04, 0.40, e)); c = mix(c, vec3(1.0, 0.94, 0.80), 0.30 + 0.45 * smoothstep(0.25, 0.75, e)) + vec3(0.10, 0.045, -0.03) * exp(-e * 9.0);
  vec3 s = normalize(vec3(160.0, 46.0, -37.0) - cameraPosition); vec3 r = normalize(cross(vec3(0.0, 1.0, 0.0), s)), q = cross(s, r); float a = atan(dot(d, q), dot(d, r)), near = acos(clamp(dot(d, s), -1.0, 1.0));
  float ray = smoothstep(0.25, 0.9, 0.5 + 0.5 * sin(a * 26.0 + 0.6 * sin(near * 3.0))) * exp(-near * 0.9) * smoothstep(0.02, 0.25, e + 0.06); c = mix(c, vec3(1.0, 0.925, 0.76), ray * 0.50); return c + vec3(0.16, 0.12, 0.05) * exp(-near * 2.6); }`;

/** Where the walking leg's foot is, for the clouds it pushes aside: x, y of the sole, how far it has lifted (0..1), and which way it is going. */
export const STEP = { value: new THREE.Vector4(0, -100, 0, 0) };
export interface HideOpts { /** vanishes upward in the glare between these heights */ glare?: [number, number]; /** and to the right between these */ east?: [number, number]; /** air in front of things far behind the path, 0..1 */ air?: number; /** stands in his shadow by day: blue all over, 0..1 */ shade?: number; /** billows that roll out of the walking foot's way */ cloud?: boolean; rim?: number; side?: THREE.Side }
export function hideMat(o: HideOpts = {}) {
  const m = enliven(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.93, side: o.side ?? THREE.DoubleSide, envMapIntensity: 0.5 }), { rim: o.rim ?? 0.3 }), first = m.onBeforeCompile;
  m.onBeforeCompile = (sh, r) => {
    first.call(m, sh, r); Object.assign(sh.uniforms, { uHor: base().uHor, uStep: STEP, uGlare: { value: new THREE.Vector4(...(o.glare ?? [900, 901]), ...(o.east ?? [900, 901])) }, uAir: { value: o.air ?? 0 } });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 mark, lum; attribute float sway; varying vec4 vMark, vLum; varying vec3 vOP; uniform vec4 uStep;')
// Sheets have two sides: for shadows, step off them towards the sun, whichever way they face.
      .replace('#include <shadowmap_vertex>', THREE.ShaderChunk.shadowmap_vertex.replace(/(vec3 shadowWorldNormal = transform[^;]+;)/, '$1 shadowWorldNormal *= 2.0 * sign(dot(shadowWorldNormal, vec3(-0.386, 0.702, 0.597)) + 0.0001);'))
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvMark = mark; vLum = lum; vOP = position;')
      .replace('vWP = wp0.xyz;', /* glsl */ `if (sway > 0.0) { float a = uTime * 0.9 + wp0.x * 0.23 + wp0.z * 0.31 - wp0.y * 0.30, b = uTime * 2.3 + wp0.x * 0.9 + wp0.y * 0.7 + mark.w * 20.0; wp0.x += sway * (sin(a) + 0.35 * sin(b)); wp0.z += sway * 0.6 * cos(a * 0.8 + 1.0); wp0.y += sway * 0.25 * sin(b * 0.7); }
        ${o.cloud ? /* glsl */ `
        #ifdef USE_INSTANCING
        { vec3 c = (modelMatrix * instanceMatrix[3]).xyz; float slow = uTime * 0.11 + c.x * 0.7 + c.z * 0.3; wp0.x += 0.35 * sin(slow); wp0.y += 0.16 * sin(slow * 1.7 + 2.0);
          // The foot parts the billows, and they close again behind it.
          vec2 v = c.xz - vec2(uStep.x, -5.5); float l = length(v * vec2(1.0, 0.8)), k = smoothstep(12.0, 3.0, l) * smoothstep(9.0, 2.0, abs(c.y - uStep.y)) * smoothstep(0.0, 0.25, uStep.z); wp0.xz += normalize(v + vec2(0.01)) * k * 4.2; wp0.y -= k * 4.6; }
        #endif` : ''}
        vWP = wp0.xyz;`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', /* glsl */ `#include <common>
        varying vec4 vMark, vLum; varying vec3 vOP; uniform float uTime; uniform vec3 uHor, uHero; uniform vec4 uGlare; uniform float uAir; float gInk, gShine, totalStars = 0.0; vec3 gPaint; ${NOISE} ${NOON_SKY}`)
      // After the bleaching, so that by day the drawn shade stays cobalt.
      .replace('#include <roughnessmap_fragment>', /* glsl */ `float kind = floor(vMark.z + 0.5), mu = vMark.x, mv = vMark.y, seed = vMark.w, tone = 1.0; gInk = vLum.a; gShine = 0.35;
        gPaint = vColor.rgb; float fw = length(fwidth(vOP)), crisp = 1.0 - smoothstep(0.05, 0.22, fw);
        if (kind == 0.0) { float n = vn(vOP.xy * 1.7 + vOP.z), g = vn(vec2(vOP.x * 2.2 + vOP.z * 2.0, vOP.y * 11.0)); tone = 0.90 + 0.10 * n + 0.10 * (g - 0.5) * crisp; }
        else if (kind == 1.0) { float v = abs(mu), q = mv * (26.0 + 8.0 * seed) - v * 5.5 + seed * 9.0, fine = 1.0 - smoothstep(0.12, 0.45, fwidth(q)), barbs = (0.5 + 0.5 * sin(q * 6.2832)) * fine, shaft = smoothstep(0.09, 0.03, v) * smoothstep(1.0, 0.6, mv);
          float edge = max(smoothstep(0.80, 0.98, v) * smoothstep(0.03, 0.2, mv), 0.55 * smoothstep(0.965, 0.995, mv)), slit = smoothstep(0.80, 0.97, sin(mv * 23.0 + seed * 40.0 - v * 4.0) * 0.5 + 0.5) * smoothstep(0.45, 0.9, v) * smoothstep(0.1, 0.3, mv);
          tone = 1.0 - 0.13 * barbs - 0.10 * shaft; gInk = clamp(gInk + (1.0 - smoothstep(0.0, 0.40, mv)) * 0.42 + edge * 0.80 + slit * 0.6 + barbs * 0.10, 0.0, 1.0); gShine = smoothstep(0.15, 1.0, mv) * (0.30 + 0.45 * barbs) + edge * 1.1 + shaft * 0.7; }
        else if (kind == 2.0) { float d = mv + 0.10 * (1.0 - mu * mu), ring = sin(d * 34.0 + seed * 6.0 + 1.2 * vn(vOP.xy * 2.0)), fine = 1.0 - smoothstep(0.5, 1.6, fwidth(d * 34.0)), edge = max(smoothstep(0.875, 0.94, mv), smoothstep(0.93, 0.985, abs(mu)));
          float pore = smoothstep(0.72, 0.80, vn(vOP.xy * 7.0 + vOP.z * 5.0)) * crisp; tone = (0.94 + 0.10 * seed) * (1.0 - 0.07 * smoothstep(0.1, 0.9, ring) * fine * smoothstep(0.25, 0.7, mv)); gInk = clamp(gInk + (1.0 - smoothstep(0.0, 0.30, mv)) * 0.5 + pore * 0.16 + edge * 0.34, 0.0, 1.0);
          // At night the growth rings hold a little light, and each scale has its own few stars.
          vec2 g = vOP.xy * 2.1 + vOP.z * 1.3, i = floor(g); float h = h21(i + 0.5), st = smoothstep(0.13, 0.0, length(fract(g) - 0.5 - (vec2(h21(i + 3.0), h21(i + 9.0)) - 0.5) * 0.7)) * step(0.80, h) * (0.6 + 0.4 * sin(uTime * (0.8 + h) + h * 80.0));
          gShine = edge * 1.0 + 0.24 * smoothstep(0.6, 1.0, ring) * fine * smoothstep(0.35, 0.85, mv) + 0.10 * mv; totalStars = st * crisp; }
        else if (kind == 3.0) { float a = abs(mu), hem = smoothstep(0.80, 0.86, a), line = smoothstep(0.05, 0.02, abs(a - 0.62)), w = sin(mv * 40.0) * sin(mu * 60.0), dash = smoothstep(0.2, 0.4, abs(fract(mv * 0.9 + seed) - 0.5)) * smoothstep(0.34, 0.26, a); tone = 1.0 + 0.05 * w * crisp; gInk = clamp(gInk + hem * 0.62 + line * 0.55 + dash * 0.42, 0.0, 1.0); gShine = 0.16 + hem * 0.9 + line * 0.9 + dash * 0.55; }
        else if (kind == 4.0) { float g = vn(vec2(mu * 14.0 + seed * 9.0, mv * 5.0)), h = vn(vec2(mu * 40.0, mv * 9.0 + seed)); tone = 0.88 + 0.16 * g + 0.10 * (h - 0.5) * crisp; gInk = clamp(gInk + smoothstep(0.55, 0.9, g) * 0.16, 0.0, 1.0); gShine = 0.18 + 0.5 * smoothstep(0.62, 0.9, g); }
        else if (kind == 5.0) { tone = 1.02; gShine = 0.5; }
        else if (kind == 6.0) { gInk = 1.0; tone = 0.62 + 0.25 * mv; gShine = (0.75 + 0.35 * mv) * (0.90 + 0.10 * sin(uTime * 2.1 + seed * 30.0)); }
        else if (kind == 7.0) { float n = vn(vOP.xy * 9.0 + vOP.z * 7.0); tone = 0.92 + 0.14 * n; gShine = 0.25 + 0.75 * mv; }
        else if (kind == 8.0) { float a = abs(mv - 0.5) * 2.0, rim = smoothstep(0.70, 0.76, a), groove = smoothstep(0.05, 0.02, abs(a - 0.68)), c = abs(fract(mu) - 0.5), sun = smoothstep(0.02, -0.02, length(vec2((fract(mu) - 0.5) * 1.5, (mv - 0.5) * 1.1)) - 0.17), an = atan((mv - 0.5) * 1.1, (fract(mu) - 0.5) * 1.5), rr = length(vec2((fract(mu) - 0.5) * 1.5, (mv - 0.5) * 1.1)), rays = smoothstep(0.03, -0.03, abs(rr - 0.29) - 0.055) * step(0.15, sin(an * 12.0)), bead = rim * smoothstep(0.30, 0.18, length(vec2(fract(mu * 6.0) - 0.5, (a - 0.87) * 3.2)));
          float cut = clamp(sun + rays + groove + bead, 0.0, 1.0); tone = 0.97 + 0.05 * vn(vOP.xy * 5.0); gInk = clamp(gInk + cut * 0.72, 0.0, 1.0); gShine = cut * 1.15 + 0.06; }
        else { float d = mv, ring = sin(length(vec2(mu, mv - 1.2)) * 17.0 + seed * 6.0), edge = max(smoothstep(0.93, 0.985, abs(mu)), max(smoothstep(0.93, 0.985, mv), smoothstep(0.07, 0.015, mv))); tone = (0.95 + 0.09 * seed) * (1.0 - 0.05 * smoothstep(0.2, 0.9, ring) * crisp); gInk = clamp(gInk + edge * 0.40, 0.0, 1.0); gShine = edge * 0.65 + 0.05; }
        { vec3 tint = mix(vec3(1.0), vec3(0.17, 0.27, 0.86), gInk); diffuseColor.rgb = mix(min(diffuseColor.rgb * 1.12, vec3(0.97)) * tone * tint, diffuseColor.rgb * (0.75 + 0.5 * tone) * (1.0 - 0.45 * gInk) * 0.60, gLife); }
        #include <roughnessmap_fragment>`)
      .replace('#include <emissivemap_fragment>', /* glsl */ `#include <emissivemap_fragment>
        { totalEmissiveRadiance += (vLum.rgb * gShine * 1.7 + vec3(0.55, 0.80, 1.25) * totalStars * 1.5) * gLife; ${o.cloud ? 'totalEmissiveRadiance += vec3(0.022, 0.045, 0.14) * gLife * (0.15 + 0.75 * max(0.0, normal.y));' : 'totalEmissiveRadiance += gPaint * vec3(0.012, 0.018, 0.060) * gLife * (0.4 + 0.8 * max(0.0, normal.y));'}
          // His own lantern warms whatever he stands beside in the dark.
          vec3 L = uHero + vec3(0.0, 0.7, 0.5) - vWP; float q = dot(L, L); totalEmissiveRadiance += gPaint * vec3(1.0, 0.46, 0.16) * 0.55 * gLife * (0.25 + 0.75 * max(0.0, dot(normalize(normal), mat3(viewMatrix) * (L / sqrt(q + 0.01))))) / (1.0 + q * 0.42); }`)
      // Hard cobalt wherever the sun does not reach.
      .replace('#include <opaque_fragment>', /* glsl */ `{ const vec3 W = vec3(0.3, 0.59, 0.11); float sun = dot(reflectedLight.directDiffuse, W) / max(0.02, dot(diffuseColor.rgb, W)), lit = smoothstep(${o.cloud ? '-0.12, 0.75' : '0.03, 0.42'}, sun);
          vec3 day = reflectedLight.directDiffuse * ${o.cloud ? '0.74' : '0.94'} + reflectedLight.indirectDiffuse * mix(${o.cloud ? 'vec3(0.62, 0.86, 1.62)' : 'vec3(0.52, 0.80, 1.72)'}, vec3(1.0, 0.97, 0.90), lit) + totalEmissiveRadiance; ${o.shade ? `day = mix(day, mix(vec3(0.27, 0.38, 0.84), vec3(0.66, 0.72, 0.95), smoothstep(0.30, 0.80, dot(diffuseColor.rgb, W))) * (0.90 + 0.16 * lit), ${o.shade.toFixed(2)});` : ''} day = min(day, vec3(1.16, 1.12, 1.06)); outgoingLight = mix(day, outgoingLight, gLife); }
        #include <opaque_fragment>`);
    if (o.glare || o.east || o.air) sh.fragmentShader = sh.fragmentShader.replace('#include <dithering_fragment>', /* glsl */ `#include <dithering_fragment>
        { float g = max(max(smoothstep(uGlare.x, uGlare.y, vWP.y), smoothstep(uGlare.z, uGlare.w, vWP.x)), uAir * smoothstep(-7.0, -46.0, vWP.z) * mix(1.0, 0.45, gLife)); vec3 d = normalize(vWP - cameraPosition); float e = max(0.0, d.y / max(0.05, length(d.xz)));
          vec3 dusk = mix(vec3(0.030, 0.075, 0.20), vec3(0.006, 0.012, 0.065), smoothstep(0.0, 0.45, e)) + vec3(0.02, 0.16, 0.20) * exp(-e * 11.0); gl_FragColor.rgb = mix(gl_FragColor.rgb, mix(noonDay(d), dusk, gLife), g);
          // At night nothing of it is left over the stars.
          if (g > 0.97 && gLife > 0.5) discard; }`);
  };
  const key = 'legs' + JSON.stringify([!!(o.glare || o.east || o.air), !!o.cloud, o.rim, o.side, o.shade]); m.customProgramCacheKey = () => key; return m;
}

// ---------------------------------------------------------------- shapes
/** A surface to lay scales on: `a` runs round or along it, `b` up it. Writes a place and the way out. */
export type Surf = (a: number, b: number, p: THREE.Vector3, n: THREE.Vector3) => void;
const SP = V(0, 0, 0), SN = V(0, 0, 0), LIFT = [0.10, 0.30, 0.62, 0.92, 1.0, 0.80, 0.05], DOWN = [0, 0.30, 0.62, 0.86, 0.96, 1.0, 0.985];
/** One scale, `w` wide and `h` high, hanging from (a, b): thin at its root, thick at its round lower lip. */
export function scute(h0: Hide, s: Surf, a: number, b: number, w: number, h: number, thick: number, pen: Pen, nu = 8, round = 0.30) {
  // Scales trodden flat need far fewer points.
  const flat = thick < 0.07, n = flat ? 3 : 6, L = flat ? [0.10, 1, 1, 0.05] : LIFT, D0 = flat ? [0, 0.90, 1, 0.985] : DOWN, M = flat ? [0, 0.88, 1, 1] : [0, 0.3, 0.62, 0.86, 0.95, 1, 1];
  h0.patch(flat ? Math.min(nu, 5) : nu, n, (u, v, p) => { const j = Math.round(v * n), t = D0[j], x = u * 2 - 1, corner = Math.pow(Math.abs(x), 5), droop = (1 - x * x) * round * t * t; s(a + x * w * 0.5 * (1 - 0.05 * t * t), b - h * (t * (1 - 0.16 * corner) + droop), SP, SN); p.copy(SP).addScaledVector(SN, L[j] * thick * (1 - 0.55 * corner * corner)); },
    { kind: KIND.scute, ...pen }, { flip: true, mark: (u, v) => [u * 2 - 1, M[Math.round(v * n)]] });
}
/** An upright column: centre, radius by height. `a` is in world units round its face, 0 looking at us. */
export const column = (x: number, z: number, r: (y: number) => number, lean = (_y: number) => 0): Surf => (a, y, p, n) => { const R = r(y), t = a / R; n.set(Math.sin(t), 0, Math.cos(t)); p.set(x + lean(y) + n.x * R, y, z + n.z * R); };

export interface Vane { /** how far the tip hangs, as a share of its length */ droop?: number; /** height of the shaft over the edges */ cup?: number; /** sideways curl */ bend?: number; /** turns up at both ends like a boat */ keel?: number; seg?: number; across?: number; lum?: THREE.Color; color?: THREE.Color; tip?: THREE.Color; ink?: number; sway?: number; seed?: number; shape?: (v: number) => number }
const FD = V(0, 0, 0), FS = V(0, 0, 0), FN = V(0, 0, 0);
export const leafShape = (v: number) => Math.pow(Math.sin(Math.PI * (0.07 + 0.93 * Math.pow(v, 0.80))), 0.62) * (v > 0.999 ? 0.05 : 1);
/** One feather from `o` along `dir`, its face towards `nor`. */
export function feather(h: Hide, o: THREE.Vector3, dir: THREE.Vector3, nor: THREE.Vector3, len: number, wide: number, f: Vane = {}) {
  FN.copy(nor).normalize(); FD.copy(dir).addScaledVector(FN, -dir.dot(FN)).normalize(); FS.crossVectors(FN, FD); const d = FD.clone(), s = FS.clone(), a = FN.clone(), droop = f.droop ?? 0, cup = f.cup ?? 0.25, bend = f.bend ?? 0, keel = f.keel ?? 0, shape = f.shape ?? leafShape, seed = f.seed ?? 0, sway = f.sway ?? 0;
  h.patch(f.across ?? 4, f.seg ?? 7, (u, v, p) => { const x = u * 2 - 1, w = shape(v) * wide * 0.5, rag = 1 + 0.07 * Math.sin(v * 41 + seed * 20) * Math.abs(x) * smooth(v, 0.1, 0.3); p.copy(o).addScaledVector(d, v * len).addScaledVector(s, x * w * rag + bend * len * v * v).addScaledVector(a, (1 - x * x) * cup * wide * 0.5 * shape(v) + keel * len * (Math.pow(2 * v - 0.9, 2) - 0.2)); p.y -= droop * len * v * v; },
    { kind: KIND.feather, color: f.color, lum: f.lum, ink: f.ink, seed }, { mark: (u, v) => [u * 2 - 1, v], tint: f.tip || sway ? (_u, v, _p, q) => { if (f.tip) q.color.lerp(f.tip, v); q.sway = sway * v * v; } : undefined });
}
/** A round tube along `pts` whose radius follows `r`. */
export function tube(h: Hide, pts: THREE.Vector3[], r: (v: number) => number, pen: Pen = {}, seg = 12, rad = 8, sway?: (v: number) => number, tint?: (v: number, q: { color: THREE.Color; lum: THREE.Color; ink: number }) => void) {
  const cv = new THREE.CatmullRomCurve3(pts), f = cv.computeFrenetFrames(seg), c = Array.from({ length: seg + 1 }, (_, i) => cv.getPointAt(i / seg));
  h.patch(rad, seg, (u, v, p) => { const i = Math.round(v * seg), a = u * TAU, R = r(v); p.copy(c[i]).addScaledVector(f.normals[i], Math.cos(a) * R).addScaledVector(f.binormals[i], Math.sin(a) * R); }, pen, { tint: sway || tint ? (_u, v, _p, q) => { if (sway) q.sway = sway(v); tint?.(v, q); } : undefined });
}
/** Cloth following `pts`, `w` wide along `side`. Marks run in world units along it. */
export function ribbon(h: Hide, pts: THREE.Vector3[], side: (v: number) => THREE.Vector3, w: (v: number) => number, pen: Pen, seg = 24, sway?: (v: number) => number) {
  const cv = new THREE.CatmullRomCurve3(pts), L = cv.getLength(), c = Array.from({ length: seg + 1 }, (_, i) => cv.getPointAt(i / seg));
  h.patch(2, seg, (u, v, p) => p.copy(c[Math.round(v * seg)]).addScaledVector(side(v), (u - 0.5) * w(v)), { kind: KIND.cloth, ...pen }, { mark: (u, v) => [u * 2 - 1, v * L], tint: sway && ((_u, v, _p, q) => { q.sway = sway(v); }) });
}
/** Unit billows, flat underneath, for instancing. */
export function billow(seed: number, detail: number) {
  const g = new THREE.IcosahedronGeometry(1, detail), p = g.attributes.position, key = new Map<string, number>(), h = new Hide(), idx: number[] = [], pts: THREE.Vector3[] = [];
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = `${Math.round(x * 999)},${Math.round(y * 999)},${Math.round(z * 999)}`; let at = key.get(k); if (at === undefined) { at = pts.length; key.set(k, at);
    const q = noise(x * 1.7 + seed, y * 1.7, z * 1.7 + seed), e = noise(x * 3.9 + seed, y * 3.9 + 7, z * 3.9), lobe = 1 - Math.abs(2 * e - 1), n = 0.80 + 0.34 * q + 0.20 * lobe * lobe; pts.push(V(x * n * 1.22, Math.max(y, -0.4) * n * 0.74, z * n)); } idx.push(at); }
  const s = new THREE.BufferGeometry(); s.setAttribute('position', new THREE.Float32BufferAttribute(pts.flatMap(v => [v.x, v.y, v.z]), 3)); s.setIndex(idx); s.computeVertexNormals(); g.dispose();
  h.solid(s, { kind: KIND.cloud, color: C(0xf3e8d6), lum: C(0x1c2c70) }, undefined, (_x, y, _z, q) => { q.ink = 0.58 * (1 - smooth(y, -0.35, 0.34)); q.color.lerp(PAPER.blue, 0.5 * (1 - smooth(y, -0.3, 0.45))); q.lum.multiplyScalar(0.3 + smooth(y, 0, 0.7)); }); return h.build();
}

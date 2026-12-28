/** What the Ringing Orchard is built from: shapes gathered into one mesh; one material that draws bark, cut wood, moss and mother-of-pearl by itself; glass that shines from inside and answers when it is struck. */
import * as THREE from 'three';
import { U, noise } from '../art';

/** What a surface is made of. */
export const PLAIN = 0, BARK = 1, CUT = 2, MOSS = 3, SOIL = 4, FUNGUS = 5, GLASS = 6;
export type P3 = [number, number, number]; export type Tint = number | ((x: number, y: number, z: number, out: THREE.Color) => void);
const c = new THREE.Color(), a = new THREE.Vector3(), b = new THREE.Vector3(), n = new THREE.Vector3(), TAU = Math.PI * 2;
/** A light that is painted on whatever is near it, once, when the place is built. */
export interface Lamp { x: number; y: number; z: number; r: number; c: THREE.Color; a: number }
export const lamp = (x: number, y: number, z: number, r: number, col: number, k = 1): Lamp => ({ x, y, z, r, c: new THREE.Color(col), a: k });

export class Build {
  p: number[] = []; n: number[] = []; c: number[] = []; k: number[] = []; m = new THREE.Matrix4(); private s: THREE.Matrix4[] = []; lamps: Lamp[] = [];
  push(x = 0, y = 0, z = 0, ry = 0, s: number | P3 = 1, rx = 0, rz = 0) { this.s.push(this.m.clone()); const v = typeof s === 'number' ? [s, s, s] : s; this.m.multiply(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), new THREE.Vector3(v[0], v[1], v[2]))); return this; }
  pop() { this.m = this.s.pop()!; return this; }
  vert(v: THREE.Vector3, m: THREE.Vector3, col: Tint, kind: number, glow: number, dark = 1) {
    if (typeof col === 'function') col(v.x, v.y, v.z, c); else c.set(col); c.multiplyScalar(dark); let lit = 0, r = 0, g = 0, l = 0;
    for (const q of this.lamps) { const dx = q.x - v.x; if (dx > q.r || dx < -q.r) continue; const dy = q.y - v.y, dz = q.z - v.z, d = Math.hypot(dx, dy, dz); if (d > q.r) continue; const f = (1 - d / q.r) ** 2 * q.a * Math.max(0.12, 0.35 + 0.65 * (dx * m.x + dy * m.y + dz * m.z) / (d + 0.01)); r += q.c.r * f; g += q.c.g * f; l += q.c.b * f; lit += f; }
    if (lit > 0.004) { const e = Math.min(0.62, lit); c.r += (r / lit - c.r) * e; c.g += (g / lit - c.g) * e; c.b += (l / lit - c.b) * e; glow = Math.max(glow, e * 0.5); }
    this.p.push(v.x, v.y, v.z); this.n.push(m.x, m.y, m.z); this.c.push(c.r, c.g, c.b); this.k.push(kind, glow);
  }
  quad(q: ArrayLike<number>[], col: Tint, kind = 0, glow = 0, dark = 1, N?: P3[]) {
    const v = q.map(e => new THREE.Vector3(e[0], e[1], e[2]).applyMatrix4(this.m)); n.crossVectors(a.subVectors(v[1], v[0]), b.subVectors(v[2], v[0])); if (n.lengthSq() < 1e-9) n.crossVectors(a.subVectors(v[2], v[0]), b.subVectors(v[3], v[0])); n.normalize(); const m = n.clone(); for (const i of [0, 1, 2, 0, 2, 3]) this.vert(v[i], N ? new THREE.Vector3(...N[i]) : m, col, kind, glow, dark);
  }
  /** A skin given by a function of 0..1, 0..1, with round shading. `wrap`: its left and right edge are one. `drop`: leaves out what lies in this square. */
  skin(f: (u: number, v: number) => ArrayLike<number>, nu: number, nv: number, col: Tint, kind: number | ((x: number, y: number, z: number) => number) = 0, glow = 0, wrap = false, drop?: (i: number, j: number) => boolean) {
    const P: THREE.Vector3[] = [], N: THREE.Vector3[] = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const q = f(i / nu, j / nv); P.push(new THREE.Vector3(q[0], q[1], q[2]).applyMatrix4(this.m)); N.push(new THREE.Vector3()); }
    const W = nu + 1; for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const o = j * W + i; for (const [p, q, r] of [[o, o + 1, o + W + 1], [o, o + W + 1, o + W]]) { n.crossVectors(a.subVectors(P[q], P[p]), b.subVectors(P[r], P[p])); N[p].add(n); N[q].add(n); N[r].add(n); } }
    if (wrap) for (let j = 0; j <= nv; j++) { const p = N[j * W], q = N[j * W + nu]; p.add(q); q.copy(p); } for (const m of N) if (m.lengthSq() < 1e-12) m.set(0, 1, 0); else m.normalize();
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { if (drop?.(i, j)) continue; const o = j * W + i; for (const q of [o, o + 1, o + W + 1, o, o + W + 1, o + W]) this.vert(P[q], N[q], col, typeof kind === 'function' ? kind(P[o].x, P[o].y, P[o].z) : kind, glow); }
  }
  /** Turned shape: radius and height pairs from below. */
  turn(col: Tint, prof: number[][], x = 0, y = 0, z = 0, seg = 14, kind = 0, glow = 0, sz = 1) { const L = prof.length - 1; this.skin((u, v) => { const j = Math.min(L - 1, Math.floor(v * L + 1e-6)), t = v * L - j, r = prof[j][0] + (prof[j + 1][0] - prof[j][0]) * t, h = prof[j][1] + (prof[j + 1][1] - prof[j][1]) * t, A = u * TAU; return [x + Math.sin(A) * r, y + h, z + Math.cos(A) * r * sz]; }, seg, L, col, kind, glow, true); }
  ball(col: Tint, r: number, x: number, y: number, z: number, kind = 0, glow = 0, sy = 1, seg = 12) { const N = Math.max(4, Math.round(seg * 0.6)); this.turn(col, Array.from({ length: N + 1 }, (_, i) => { const t = (i / N - 0.5) * Math.PI; return [Math.max(0.001, Math.cos(t) * r), Math.sin(t) * r * sy]; }), x, y, z, seg, kind, glow); }
  /** A tube through points; its radius is a function of how far along. Returns points along it. */
  rope(col: Tint, pts: number[][], r: number | ((t: number) => number), N = 12, seg = 6, kind = 0, glow = 0) {
    const cv = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(p[0], p[1], p[2]))), up = new THREE.Vector3(), t = new THREE.Vector3(), rows = Array.from({ length: N + 1 }, (_, i) => { const u = i / N, o = cv.getPoint(u), e = new THREE.Vector3(); cv.getTangent(u, t); up.set(0.13, 0, 1).cross(t).normalize(); if (up.lengthSq() < 0.5) up.set(1, 0, 0); e.crossVectors(t, up); return { o, x: up.clone(), e, R: typeof r === 'number' ? r : r(u) }; });
    this.skin((u, v) => { const q = rows[Math.round(v * N)], A = -u * TAU, X = Math.cos(A) * q.R, E = Math.sin(A) * q.R; return [q.o.x + q.x.x * X + q.e.x * E, q.o.y + q.x.y * X + q.e.y * E, q.o.z + q.x.z * X + q.e.z * E]; }, seg, N, col, kind, glow, true); return cv;
  }
  geometry() { const g = new THREE.BufferGeometry(); for (const [k, v, s] of [['position', this.p, 3], ['normal', this.n, 3], ['color', this.c, 3], ['aK', this.k, 2]] as const) g.setAttribute(k, new THREE.Float32BufferAttribute(v, s)); this.p = this.n = this.c = this.k = []; g.computeBoundingSphere(); return g; }
  /** Cut across x into pieces about as wide as this: what is out of the picture, or out of the light, is not drawn. */
  pieces(mat: THREE.Material, wide: number, cast = true) {
    const at = new Map<number, number[]>(), group = new THREE.Group(), m = this.p.length / 9; for (let i = 0; i < m; i++) { const j = Math.floor((this.p[i * 9] + this.p[i * 9 + 3] + this.p[i * 9 + 6]) / 3 / wide), l = at.get(j); if (l) l.push(i); else at.set(j, [i]); }
    for (const l of at.values()) { const q = new Build(); for (const [k, w] of [['p', 3], ['n', 3], ['c', 3], ['k', 2]] as const) { const from = this[k], to = q[k]; for (const i of l) for (let j = i * w * 3; j < (i + 1) * w * 3; j++) to.push(from[j]); } const o = new THREE.Mesh(q.geometry(), mat); o.castShadow = cast; o.receiveShadow = true; o.matrixAutoUpdate = false; group.add(o); }
    this.p = this.n = this.c = this.k = []; return group;
  }
}
const NOISE = `float hh(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float vv(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(hh(i), hh(i+vec2(1,0)), f.x), mix(hh(i+vec2(0,1)), hh(i+vec2(1,1)), f.x), f.y); }`;
/** Bark, wood, moss, soil. `edge`: the colour of the sea behind, which creeps round every trunk. */
export function stuff(edge: number, o: THREE.MeshStandardMaterialParameters = {}) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.78, ...o }), rim = { value: new THREE.Color(edge) };
  m.onBeforeCompile = sh => {
    sh.uniforms.uRim = rim; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aK; varying vec2 vK; varying vec3 vWq;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvK = aK; vWq = (modelMatrix * vec4(position, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec2 vK; varying vec3 vWq; uniform vec3 uRim; ${NOISE}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      float kd = floor(vK.x + 0.5), away = smoothstep(18.0, 46.0, vFogDepth), shiny = 0.0; vec2 g = vec2(vWq.x + vWq.z * 0.8, vWq.y);
      if (kd == 1.0) { float w = g.x * 1.9 + 1.7 * vv(vec2(g.x * 0.7, g.y * 0.33)), f = fract(w), id = hh(vec2(floor(w), 7.0)); float fur = smoothstep(0.0, 0.16, f) * smoothstep(1.0, 0.72, f), cr = vv(vec2(w * 1.3, g.y * 1.5 + id * 9.0)); diffuseColor.rgb *= mix(0.42 + 0.72 * fur * (0.7 + 0.5 * id) + 0.4 * smoothstep(0.55, 0.85, cr), 0.9, away * 0.8); }
      else if (kd == 2.0) { float r = vv(vec2(g.x * 6.0 + 2.0 * vv(g * 0.8), g.y * 0.8)); diffuseColor.rgb *= 0.74 + 0.42 * r; }
      else if (kd == 3.0) { float s = vv(vWq.xz * 2.2 + vWq.y) * 0.55 + vv(vWq.xz * vec2(9.0, 7.0)) * 0.45; diffuseColor.rgb *= 0.55 + 0.95 * s; }
      else if (kd == 4.0) { float s = vv(g * 0.6) * 0.5 + vv(g * vec2(2.0, 3.4)) * 0.3 + vv(vWq.xz * 5.0) * 0.2; diffuseColor.rgb *= 0.55 + 0.95 * s; }
      else if (kd == 5.0) { float s = 0.5 + 0.5 * sin(length(vec2(vWq.z * 1.3, vWq.y * 2.0 + 0.6 * vv(g * 1.5))) * 9.0); diffuseColor.rgb *= 0.78 + 0.34 * s; shiny = 0.4; }`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, 0.3, shiny);')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      { float f = pow(1.0 - clamp(abs(dot(normalize(vNormal), normalize(vViewPosition))), 0.0, 1.0), 2.6); totalEmissiveRadiance += uRim * f * 0.62 * (kd == 0.0 ? 0.4 : 1.0) + diffuseColor.rgb * vK.y; }`);
  }; m.customProgramCacheKey = () => 'pears-stuff'; return m;
}

/** What rings: where it began, how long ago, how hard. A wave of light runs out from it through all the glass of the orchard. */
export const RING = { at: { value: new THREE.Vector4(0, 0, 99, 0) } };
/** The outline of a pear, 1 wide at its belly, its middle at the origin. */
export const PEAR = [[0, -1.02], [0.24, -1.0], [0.5, -0.92], [0.8, -0.68], [0.97, -0.34], [1, -0.02], [0.92, 0.3], [0.72, 0.62], [0.5, 0.94], [0.39, 1.22], [0.3, 1.42], [0.16, 1.54], [0, 1.58]];
export const pearShape = (seg: number, thin = 1) => new THREE.LatheGeometry(PEAR.filter((_, i) => i % thin === 0 || i === PEAR.length - 1).map(q => new THREE.Vector2(q[0], q[1])), seg);
export interface Bulb { x: number; y: number; z: number; s: number; c: number; /** how much light is in it */ a?: number }
/** Glass that hangs in the trees behind: solid, bright at its rim, with a light at its heart. It sways a little, all together, and answers `RING`. */
export function bulbs(at: Bulb[], far = false, sway = 1) {
  const m = new THREE.MeshStandardMaterial({ roughness: 0.16 }), o = new THREE.InstancedMesh(far ? pearShape(7, 3) : pearShape(10, 2), m, at.length), M = new THREE.Matrix4(); at.forEach((q, i) => { o.setMatrixAt(i, M.makeScale(q.s, q.s, q.s).setPosition(q.x, q.y, q.z)); o.setColorAt(i, new THREE.Color(q.c).multiplyScalar(q.a ?? 1)); });
  m.onBeforeCompile = sh => { Object.assign(sh.uniforms, { uTime: U.uTime, uRing: RING.at });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTime; uniform vec4 uRing; varying float vRing; varying float vLow;').replace('#include <begin_vertex>', `#include <begin_vertex>
      vec3 iw = instanceMatrix[3].xyz; float far = distance(iw.xy, uRing.xy) + abs(iw.z) * 0.6, wv = uRing.w * exp(-pow((far - uRing.z * 15.0) * 0.42, 2.0)) / (1.0 + far * 0.03); vRing = wv; vLow = position.y;
      float sw = ${sway.toFixed(2)} * (0.05 * sin(uTime * 0.8 + iw.x * 0.35 + iw.z) + 0.16 * wv * sin(uTime * 21.0)); transformed.x += (1.9 - position.y) * sw; `);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vRing; varying float vLow;').replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      float q = clamp(dot(normalize(vNormal), normalize(vViewPosition)), 0.0, 1.0); float heart = smoothstep(0.55, 1.0, q) * smoothstep(0.9, -0.5, vLow); totalEmissiveRadiance += vColor.rgb * (0.16 + 0.75 * pow(1.0 - q, 2.0) + 0.85 * heart) + vec3(1.0, 0.82, 0.6) * heart * heart * 0.42 * dot(vColor.rgb, vec3(0.33)); totalEmissiveRadiance *= 1.0 + 1.5 * vRing;`); };
  o.instanceMatrix.needsUpdate = true; o.frustumCulled = false; o.castShadow = false; return o;
}

/** Soft light in the air, laid over the picture, all in one call. */
export interface Glow { x: number; y: number; z: number; s: number; c: number; a?: number }
export function glows(at: Glow[]) {
  const g = new THREE.InstancedBufferGeometry(), P = new THREE.PlaneGeometry(2, 2), p = new Float32Array(at.length * 4), k = new Float32Array(at.length * 4); g.index = P.index; g.setAttribute('position', P.attributes.position); at.forEach((o, i) => { c.set(o.c); p.set([o.x, o.y, o.z, o.s], i * 4); k.set([c.r, c.g, c.b, o.a ?? 0.4], i * 4); });
  const aP = new THREE.InstancedBufferAttribute(p, 4), aC = new THREE.InstancedBufferAttribute(k, 4); g.setAttribute('aP', aP); g.setAttribute('aC', aC); g.instanceCount = at.length;
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: true, blending: THREE.AdditiveBlending, uniforms: { ...THREE.UniformsLib.fog, uRing: RING.at },
    vertexShader: `attribute vec4 aP, aC; varying vec2 vQ; varying vec4 vC; uniform vec4 uRing;\n#include <fog_pars_vertex>\nvoid main(){ vQ = position.xy; vC = aC; float far = distance(aP.xy, uRing.xy) + abs(aP.z) * 0.6; vC.a *= 1.0 + 1.6 * uRing.w * exp(-pow((far - uRing.z * 15.0) * 0.42, 2.0)); vec4 mvPosition = modelViewMatrix * vec4(aP.xyz, 1.0); mvPosition.xy += position.xy * aP.w; gl_Position = projectionMatrix * mvPosition;\n#include <fog_vertex>\n}`,
    fragmentShader: `varying vec2 vQ; varying vec4 vC;\n#include <fog_pars_fragment>\nvoid main(){ float a = max(0.0, 1.0 - length(vQ)); gl_FragColor = vec4(vC.rgb * a * a * vC.a, 1.0);\n#include <fog_fragment>\n}` })); m.frustumCulled = false; m.renderOrder = 6;
  return { mesh: m, /** moves one and gives it a new strength */ set(i: number, x: number, y: number, z: number, s: number, alpha: number) { p.set([x, y, z, s], i * 4); k[i * 4 + 3] = alpha; aP.needsUpdate = aC.needsUpdate = true; } };
}
/** Whether something at x, z, about r wide, can be in this camera's picture. */
export const seenBy = (cam: THREE.PerspectiveCamera) => (x: number, z: number, r: number) => Math.abs(x - cam.position.x) < (cam.position.z - z) * Math.tan((cam.fov * Math.PI) / 360) * cam.aspect * 1.04 + r;
export { noise };

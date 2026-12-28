/** Building blocks of the Moth Nursery: one bag of painted pieces, and one material that knows every light in the room. */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { U } from '../art';

export type V3 = [number, number, number];
export type Col = THREE.ColorRepresentation | ((x: number, y: number, z: number, out: THREE.Color) => void);
export const C = (h: number) => new THREE.Color(h);
const seen = new Map<number, THREE.Color>();
/** The same colour every time, to be read and never changed: the room asks for its colours tens of thousands of times while it is built. */
export const K = (h: number) => { let c = seen.get(h); if (!c) seen.set(h, (c = new THREE.Color(h))); return c; };
class Dab extends THREE.Color { override set(v: THREE.ColorRepresentation | number, g?: number, b?: number): this { return typeof v === 'number' && g === undefined ? this.copy(K(v)) : g === undefined ? super.set(v as THREE.ColorRepresentation) : super.set(v as number, g, b!); } }
/** What a surface is made of; the shader draws it. The three woods differ in the way their grain runs. */
export const PLAIN = 0, WOOD_X = 1, WOOD_Y = 2, WOOD_Z = 3, WOOL = 4, PITH = 5, PLANK = 6, BARK = 7, TILE = 8, DOTS = 9, RINGS = 10;

/** Every light of the room. `cosy`: how warm the room has become, 0..1. `stove`, `stars`, `moon`: how bright each is. */
export const N = { uCosy: { value: 0 }, uStove: { value: 0 }, uStars: { value: 0 }, uMoon: { value: 1 } };
/** Where the stove door, the middle of the paper stars and the window are. */
export const STOVE: V3 = [11.05, 1.02, -3.0], STARS: V3 = [17, 6.4, -1.2], WINDOW = { x: 6.3, y: 5.0, z: -5.35, r: 1.72 }, BEAM: V3 = [0.24, -0.74, 0.66];

const at3 = (v: V3) => `vec3(${v.map(n => n.toFixed(3)).join(', ')})`;
export const NOISE = /* glsl */ `float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(h21(i), h21(i+vec2(1,0)), f.x), mix(h21(i+vec2(0,1)), h21(i+vec2(1,1)), f.x), f.y); }`;
/** `aK.x` says what it is made of, `aK.y` above 0 shines (and waits for the warmth), below 0 is polished metal. */
export function nookMat(p: THREE.MeshStandardMaterialParameters = {}, o: { vertex?: string; uniforms?: Record<string, { value: unknown }>; key?: string } = {}) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, side: THREE.DoubleSide, envMapIntensity: 0.45, ...p });
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, N, { uTime: U.uTime, uHero: U.uHero }, o.uniforms ?? {});
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\nattribute vec2 aK; varying vec2 vK; varying vec3 vW; uniform float uTime; ${o.uniforms ? Object.keys(o.uniforms).map(k => `uniform float ${k};`).join(' ') : ''}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\nvK = aK; ${o.vertex ?? ''}`).replace('#include <project_vertex>', '#include <project_vertex>\nvW = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec2 vK; varying vec3 vW; uniform vec3 uHero; uniform float uCosy, uStove, uStars, uMoon, uTime; float gHere; ${NOISE}`)
      .replace('#include <color_fragment>', /* glsl */ `#include <color_fragment>
        { float k = floor(vK.x + 0.5); vec3 q = vW;
          if (k > 0.5 && k < 3.5) { float al = k < 1.5 ? q.x : k < 2.5 ? q.y : q.z; vec2 ac = k < 1.5 ? q.yz : k < 2.5 ? q.xz : q.xy; float g = vn(vec2(al * 0.8, dot(ac, vec2(9.0, 11.0)))), f = vn(vec2(al * 2.4 + 5.0, dot(ac, vec2(37.0, 41.0)))); diffuseColor.rgb *= 0.74 + 0.34 * g + 0.17 * f; }
          else if (k == 4.0) { vec2 w = vec2(q.x + q.z * 0.6, q.y + q.z * 0.35) * 15.0; float st = abs(fract(w.x + 0.5 * abs(fract(w.y) - 0.5)) - 0.5) * 2.0; diffuseColor.rgb *= 0.78 + 0.24 * st + 0.14 * vn(w * 1.7); }
          else if (k == 5.0) { float f = vn(vec2(q.x * 7.0 + q.z * 5.0, q.y * 0.9)), f2 = vn(vec2(q.x * 23.0 + q.z * 17.0, q.y * 2.2)); diffuseColor.rgb *= 0.76 + 0.3 * f + 0.18 * f2; }
          else if (k == 6.0) { float w = 0.62, row = floor(q.z / w), v = fract(q.z / w), len = 3.4, u = q.x / len + h21(vec2(row, 3.0)), id = floor(u), e = min(v, 1.0 - v) * w, eu = min(fract(u), 1.0 - fract(u)) * len; float h = h21(vec2(id, row)); diffuseColor.rgb *= (0.76 + 0.36 * h) * (0.78 + 0.3 * vn(vec2(q.x * 0.9 + h * 20.0, q.z * 15.0)) + 0.14 * vn(vec2(q.x * 3.0, q.z * 50.0))); diffuseColor.rgb *= mix(0.42, 1.0, smoothstep(0.0, 0.028, min(e, eu)));
            float peg = length(vec2(eu - 0.12, e - 0.13)); diffuseColor.rgb *= mix(0.6, 1.0, smoothstep(0.024, 0.036, peg)); }
          else if (k == 8.0) { float a = atan(q.z + 4.15, q.x - 11.05), row = q.y / 0.29, r0 = floor(row), col = a * 3.4 + 0.5 * mod(r0, 2.0), c0 = floor(col); vec2 e = min(vec2(fract(row), fract(col)), 1.0 - vec2(fract(row), fract(col))) * vec2(0.29, 0.30); float d = min(e.x, e.y); diffuseColor.rgb *= 0.72 + 0.5 * h21(vec2(c0, r0)); vec2 m = vec2(fract(col), fract(row)) - 0.5; float fl = smoothstep(0.05, 0.02, abs(length(m) - 0.24 - 0.05 * cos(atan(m.y, m.x) * 4.0))); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.80, 0.66, 0.42), fl * 0.55 * step(0.62, h21(vec2(c0 + 5.0, r0)))); diffuseColor.rgb = mix(vec3(0.05, 0.05, 0.08), diffuseColor.rgb, smoothstep(0.006, 0.022, d)); }
          else if (k == 9.0) { vec2 w = q.xy * vec2(4.2, 3.4); w.x += 0.5 * mod(floor(w.y), 2.0); vec2 f = fract(w) - 0.5; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.86, 0.68, 0.38), smoothstep(0.24, 0.18, length(f)) * step(3.45, q.y)); diffuseColor.rgb *= 0.88 + 0.14 * vn(q.xy * 22.0); }
          else if (k == 10.0) { vec2 v = vec2(abs(q.x - 11.0) / 12.67, max(0.0, 3.2 - q.y) / 5.65); float f = pow(pow(v.x, 2.9) + pow(v.y, 2.9), 0.345), d = (1.0 - f) * 6.0 + 0.10 * (vn(q.xy * 1.3) - 0.5); float ring = sin(d * 26.0 + 2.0 * vn(q.xy * 0.4)), fib = 0.86 + 0.22 * vn(vec2(d * 60.0, q.x * 1.4 + q.y)); vec3 pith = mix(vec3(0.50, 0.26, 0.15), vec3(0.34, 0.15, 0.11), smoothstep(-0.5, 0.7, ring)); pith = mix(pith, vec3(0.20, 0.08, 0.09), 0.72 * smoothstep(0.3, 1.5, d)); diffuseColor.rgb = d < 0.20 ? vec3(0.055, 0.025, 0.045) : mix(vec3(0.24, 0.11, 0.08), pith, smoothstep(0.20, 0.30, d)); diffuseColor.rgb *= fib * 0.82 * (0.62 + 0.38 * smoothstep(-0.02, -0.5, q.y)) * (1.0 - 0.45 * smoothstep(-0.5, -2.4, q.y)); }
          else if (k == 7.0) { diffuseColor.rgb *= 0.66 + 0.5 * vn(vec2(q.x * 3.0 + q.y * 1.2, q.y * 3.4 - q.x)) + 0.26 * vn(q.xy * 13.0); } }
        vec3 lamp = uHero + vec3(0.0, 0.62, 0.0) - vW, fire = ${at3(STOVE)} - vW, star = ${at3(STARS)} - vW; float ld = dot(lamp, lamp), fd = dot(fire, fire), sd = dot(star, star);
        gHere = clamp(uCosy + 0.62 / (1.0 + ld * 0.16) + 0.35 * uStove / (1.0 + fd * 0.12), 0.0, 1.0); { float l = dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11)); vec3 cold = mix(vec3(l), diffuseColor.rgb, 0.42) * vec3(0.52, 0.62, 1.0) * 0.92; diffuseColor.rgb = mix(cold, diffuseColor.rgb, 0.30 + 0.70 * gHere); }`)
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\n{ float mt = clamp(-vK.y, 0.0, 1.0); metalnessFactor = mix(metalnessFactor, 0.85, mt); roughnessFactor = mix(roughnessFactor, 0.34, mt); }')
      .replace('#include <emissivemap_fragment>', /* glsl */ `#include <emissivemap_fragment>
        { vec3 n = normalize(normal); mat3 vm = mat3(viewMatrix); vec3 a = diffuseColor.rgb;
          #define LIT(v, wrap) (wrap + (1.0 - wrap) * max(0.0, dot(n, vm * normalize(v))))
          vec3 e = a * vec3(1.0, 0.56, 0.24) * 1.25 * LIT(lamp, 0.25) / (0.55 + ld * 0.5) + a * vec3(1.0, 0.44, 0.15) * uStove * LIT(fire, 0.15) * 7.0 / (1.6 + fd * 0.60) + a * vec3(1.0, 0.76, 0.46) * uStars * LIT(star, 0.3) * 4.6 / (2.0 + sd * 0.36);
          // The moon lays the window down on the floor, bars and all.
          vec3 b = ${at3(BEAM)}; float back = (vW.z - ${WINDOW.z.toFixed(2)}) / b.z; vec2 w = vW.xy - b.xy * back - vec2(${WINDOW.x.toFixed(2)}, ${WINDOW.y.toFixed(2)}); float soft = 0.05 + 0.03 * back, pane = smoothstep(${WINDOW.r.toFixed(2)}, ${WINDOW.r.toFixed(2)} - soft * 4.0, length(w)) * smoothstep(0.05, 0.05 + soft, abs(w.x)) * smoothstep(0.05, 0.05 + soft, abs(w.y + 0.15)) * step(0.2, back) * (0.8 + 0.3 * vn(w * 3.0));
          e += a * vec3(0.38, 0.52, 1.0) * pane * uMoon * 1.5 * max(0.0, dot(n, vm * -b));
          float f = pow(1.0 - abs(dot(n, normalize(vViewPosition))), 3.0); e += a * mix(vec3(0.35, 0.48, 1.0), vec3(1.0, 0.70, 0.42), gHere) * f * 0.35;
          float g = max(vK.y, 0.0); e += vColor.rgb * g * mix(0.18, 1.0, uCosy); totalEmissiveRadiance += e; }`);
  };
  const key = 'nook' + (o.key ?? ''); m.customProgramCacheKey = () => key; return m;
}

/** Gives every corner its colour. */
function daub(g: THREE.BufferGeometry, c: Col) {
  const n = g.index ? g.toNonIndexed() : g; if (!n.attributes.normal) n.computeVertexNormals(); const p = n.attributes.position.array, a = new Float32Array(p.length), col = new Dab(); if (typeof c !== 'function') col.set(c);
  for (let i = 0; i < p.length; i += 3) { if (typeof c === 'function') c(p[i], p[i + 1], p[i + 2], col); a[i] = col.r; a[i + 1] = col.g; a[i + 2] = col.b; } n.setAttribute('color', new THREE.BufferAttribute(a, 3)); return n;
}
/** Collects pieces for one mesh. */
export class Stuff {
  private gs: { g: THREE.BufferGeometry; k: number; glow: number }[] = []; private m = new THREE.Matrix4(); private flip = false;
  add(g: THREE.BufferGeometry, c: Col, k = PLAIN, glow = 0) { const q = daub(g, c); if (this.flip || !this.m.equals(ID)) q.applyMatrix4(this.m); this.gs.push({ g: q, k, glow }); return this; }
  /** Everything added inside `f` stands there, turned and scaled. */
  within(x: number, y: number, z: number, f: () => void, ry = 0, s = 1, rz = 0, rx = 0) { const was = this.m.clone(); this.m.multiply(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(s, s, s))); f(); this.m.copy(was); }
  geometry() {
    let n = 0; for (const { g } of this.gs) n += g.attributes.position.count; const p = new Float32Array(n * 3), r = new Float32Array(n * 3), c = new Float32Array(n * 3), k = new Float32Array(n * 2); let i = 0;
    for (const o of this.gs) { const q = o.g.attributes.position.count; p.set(o.g.attributes.position.array, i * 3); r.set(o.g.attributes.normal.array, i * 3); c.set(o.g.attributes.color.array, i * 3); for (let j = 0; j < q; j++) { k[(i + j) * 2] = o.k; k[(i + j) * 2 + 1] = o.glow; } i += q; o.g.dispose(); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(r, 3)); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.setAttribute('aK', new THREE.BufferAttribute(k, 2)); this.gs = []; return g;
  }
  mesh(mat: THREE.Material, cast = true, receive = true) { const o = new THREE.Mesh(this.geometry(), mat); o.castShadow = cast; o.receiveShadow = receive; return o; }
}
const ID = new THREE.Matrix4();
/** A box with soft edges, standing on `y`, its middle at x and z. */
export const rbox = (x: number, y: number, z: number, w: number, h: number, d: number, r = 0.05, seg = 1) => new RoundedBoxGeometry(w, h, d, seg, Math.min(r, w / 2.01, h / 2.01, d / 2.01)).translate(x, y + h / 2, z);
/** A bent sheet of nu x nv cells. */
export function sheet(nu: number, nv: number, f: (u: number, v: number) => V3, wrap = false) {
  const p: number[] = [], i: number[] = []; for (let b = 0; b <= nv; b++) for (let a = 0; a <= nu; a++) p.push(...f(a / nu, b / nv));
  for (let b = 0; b < nv; b++) for (let a = 0; a < nu; a++) { const q = b * (nu + 1) + a; i.push(q, q + 1, q + nu + 1, q + 1, q + nu + 2, q + nu + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(i); g.computeVertexNormals();
  if (wrap) { const n = g.attributes.normal; for (let b = 0; b <= nv; b++) { const a = b * (nu + 1), z = a + nu; const x = n.getX(a) + n.getX(z), y = n.getY(a) + n.getY(z), w = n.getZ(a) + n.getZ(z), l = Math.hypot(x, y, w) || 1; n.setXYZ(a, x / l, y / l, w / l); n.setXYZ(z, x / l, y / l, w / l); } }
  return g;
}
/** The same, but every cell keeps one colour of its own: stripes, patches and knitting with clean edges. */
export function cells(nu: number, nv: number, f: (u: number, v: number) => V3, tone: (i: number, j: number, out: THREE.Color) => void): [THREE.BufferGeometry, Col] { let k = 0; return [sheet(nu, nv, f).toNonIndexed(), (_x, _y, _z, c) => { const t = Math.floor(k++ / 6); tone(t % nu, Math.floor(t / nu), c); }]; }
/** A tube whose thickness changes along its length, through `pts`. Its rings stay upright to its path; made by hand, because a room like this has hundreds. */
export function taper(pts: V3[], r: (u: number) => number, seg = 24, rad = 7) {
  const cv = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), at: THREE.Vector3[] = [], P = new Float32Array((seg + 1) * (rad + 1) * 3), O = new Float32Array(P.length), I: number[] = [], t = new THREE.Vector3(), n = new THREE.Vector3(), b = new THREE.Vector3(); cv.arcLengthDivisions = Math.max(16, Math.min(120, seg * 2)); for (let i = 0; i <= seg; i++) at.push(cv.getPointAt(i / seg));
  for (let i = 0; i <= seg; i++) { t.subVectors(at[Math.min(seg, i + 1)], at[Math.max(0, i - 1)]).normalize(); if (!i) n.set(Math.abs(t.x) < 0.8 ? 1 : 0, 0, Math.abs(t.x) < 0.8 ? 0 : 1); n.addScaledVector(t, -n.dot(t)).normalize(); b.crossVectors(t, n); const k = r(i / seg), c = at[i]; for (let j = 0; j <= rad; j++) { const a = (j / rad) * Math.PI * 2, x = Math.cos(a), y = Math.sin(a), q = (i * (rad + 1) + j) * 3; O[q] = n.x * x + b.x * y; O[q + 1] = n.y * x + b.y * y; O[q + 2] = n.z * x + b.z * y; P[q] = c.x + O[q] * k; P[q + 1] = c.y + O[q + 1] * k; P[q + 2] = c.z + O[q + 2] * k; if (i < seg && j < rad) { const g = i * (rad + 1) + j; I.push(g, g + 1, g + rad + 1, g + 1, g + rad + 2, g + rad + 1); } } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(O, 3)); g.setIndex(I); return g;
}
/** A slowly moving veil of light: the moon through the window, or the breath of the kettle. */
export function veil(g: THREE.BufferGeometry, fragment: string, uniforms: Record<string, { value: unknown }>, add = true) {
  return new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, uniforms: { ...N, uTime: U.uTime, ...uniforms }, vertexShader: 'varying vec2 vU; varying vec3 vW; void main(){ vU = uv; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `varying vec2 vU; varying vec3 vW; uniform float uTime, uCosy, uMoon, uStove; ${NOISE} ${fragment}` }));
}

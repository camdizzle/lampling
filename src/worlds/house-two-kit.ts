/** What the three houses of World 2 are drawn with: one material that knows every lamp in the room, and a few shapes. The bag of painted pieces is the Nursery's (house-moths-kit.ts). */
import * as THREE from 'three';
import { U } from '../art';
import { NOISE } from './house-moths-kit';
export { C, K, NOISE, Stuff, cells, rbox, sheet, taper, veil, type Col, type V3 } from './house-moths-kit';

/** What a surface is made of. A house adds its own from 20 on. A negative glow is polished metal, one above 0 shines. */
export const PLAIN = 0, GRAIN_X = 1, GRAIN_Y = 2, GRAIN_Z = 3, CLOTH = 4, CARD = 5, THREAD = 6;
export const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v), ease = (v: number) => { const k = clamp01(v); return k * k * (3 - 2 * k); }, mix = (a: number, b: number, k: number) => a + (b - a) * k;
/** Goes past the end and comes back, 0 to 1. */
export const spring = (v: number) => (v <= 0 ? 0 : v >= 1 ? 1 : 1 - Math.exp(-6 * v) * Math.cos(v * 11));

/** Lamps without shadows. Each has a place, a strength and a colour; the hero's own flame comes by itself. */
export class Lamps {
  at: THREE.Vector4[]; tone: THREE.Vector3[]; /** how much of the daylight or moonlight from outside gets in */ room = { value: 1 }; /** the colour of that light */ air = { value: new THREE.Vector3(1, 1, 1) };
  constructor(readonly many: number) { this.at = Array.from({ length: many }, () => new THREE.Vector4()); this.tone = Array.from({ length: many }, () => new THREE.Vector3(1, 0.7, 0.35)); }
  set(i: number, x: number, y: number, z: number, power: number, colour?: THREE.Color) { this.at[i].set(x, y, z, power); if (colour) this.tone[i].set(colour.r, colour.g, colour.b); }
}
export interface SkinOpts { /** GLSL functions the others use */ head?: string; /** more surfaces: GLSL that reads `k` and `q` and changes `diffuseColor` */ skin?: string; /** after the lamps: may change `e`, the light that is added */ light?: string; vertex?: string; uniforms?: Record<string, { value: number }>; key: string }
/** `aK.x` says what a corner is made of, `aK.y` how it shines. Grain and prints lie on the thing itself and move with it. */
export function skin(lamps: Lamps, o: SkinOpts, p: THREE.MeshStandardMaterialParameters = {}) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.88, side: THREE.DoubleSide, envMapIntensity: 0.4, ...p }), own = Object.keys(o.uniforms ?? {}).map(k => `uniform float ${k};`).join(' ');
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, { uTime: U.uTime, uHero: U.uHero, uLamp: { value: lamps.at }, uTone: { value: lamps.tone }, uRoom: lamps.room, uAir: lamps.air }, o.uniforms ?? {});
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\nattribute vec2 aK; varying vec2 vK; varying vec3 vW, vO; uniform float uTime; ${own}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\nvK = aK; vO = position; ${o.vertex ?? ''}`).replace('#include <project_vertex>', '#include <project_vertex>\nvW = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec2 vK; varying vec3 vW, vO; uniform vec3 uHero; uniform vec4 uLamp[${lamps.many}]; uniform vec3 uTone[${lamps.many}]; uniform float uTime, uRoom; uniform vec3 uAir; ${own} ${NOISE} ${o.head ?? ''}`)
      .replace('#include <color_fragment>', /* glsl */ `#include <color_fragment>
        { float k = floor(vK.x + 0.5); vec3 q = vO;
          if (k > 0.5 && k < 3.5) { float al = k < 1.5 ? q.x : k < 2.5 ? q.y : q.z; vec2 ac = k < 1.5 ? q.yz : k < 2.5 ? q.xz : q.xy; float g = vn(vec2(al * 0.9, dot(ac, vec2(9.0, 11.0)))), f = vn(vec2(al * 2.6 + 5.0, dot(ac, vec2(37.0, 41.0)))); diffuseColor.rgb *= 0.76 + 0.32 * g + 0.16 * f; }
          else if (k == 4.0) { vec2 w = vec2(q.x + q.z * 0.6, q.y + q.z * 0.35) * 17.0; float st = abs(fract(w.x + 0.5 * abs(fract(w.y) - 0.5)) - 0.5) * 2.0; diffuseColor.rgb *= 0.82 + 0.20 * st + 0.12 * vn(w * 1.7); }
          else if (k == 5.0) { diffuseColor.rgb *= 0.84 + 0.16 * vn(vec2(q.x * 3.0 + q.z, q.y * 26.0)) + 0.12 * vn(q.xy * 1.3 + q.z); }
          else if (k == 6.0) { float a = atan(vNormal.x, vNormal.z), l = abs(fract(q.y * 15.0 + 0.10 * sin(q.x * 5.0) + 0.12 * sin(q.y * 3.0)) - 0.5) * 2.0; diffuseColor.rgb *= 0.62 + 0.52 * l + 0.10 * vn(vec2(q.x * 30.0, q.y * 15.0)); }
          ${o.skin ?? ''} }`)
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\n{ float mt = clamp(-vK.y, 0.0, 1.0); metalnessFactor = mix(metalnessFactor, 0.85, mt); roughnessFactor = mix(roughnessFactor, 0.32, mt); }')
      .replace('#include <emissivemap_fragment>', /* glsl */ `#include <emissivemap_fragment>
        { vec3 n = normalize(normal); mat3 vm = mat3(viewMatrix); vec3 a = diffuseColor.rgb, e = vec3(0.0), v = uHero + vec3(0.0, 0.62, 0.0) - vW; float d2 = dot(v, v);
          e += a * vec3(1.0, 0.60, 0.28) * 0.9 * (0.25 + 0.75 * max(0.0, dot(n, vm * normalize(v)))) / (0.6 + d2 * 0.55);
          for (int i = 0; i < ${lamps.many}; i++) { float w = uLamp[i].w; if (w > 0.001) { v = uLamp[i].xyz - vW; d2 = dot(v, v); e += a * uTone[i] * w * (0.22 + 0.78 * max(0.0, dot(n, vm * normalize(v)))) / (0.45 + d2 * 0.42); } }
          float f = pow(1.0 - abs(dot(n, normalize(vViewPosition))), 3.0); e += a * vec3(0.55, 0.55, 1.0) * f * 0.30;
          ${o.light ?? ''}
          e += vColor.rgb * max(vK.y, 0.0); totalEmissiveRadiance += e; }`)
      .replace('#include <aomap_fragment>', '#include <aomap_fragment>\nreflectedLight.directDiffuse *= uRoom * uAir; reflectedLight.indirectDiffuse *= uRoom * uAir; reflectedLight.directSpecular *= uRoom; reflectedLight.indirectSpecular *= uRoom;');
  };
  const key = 'room' + o.key; m.customProgramCacheKey = () => key; return m;
}
/** A flat star with a raised middle on both sides, as one folds it from paper. */
export function paperStar(r = 1, thick = 0.34, inner = 0.52, points = 5) {
  const P: number[] = [], at = (i: number) => { const a = Math.PI / 2 + (i * Math.PI) / points, q = i % 2 ? r * inner : r; return [Math.cos(a) * q, Math.sin(a) * q, 0]; };
  for (let i = 0; i < points * 2; i++) { const a = at(i), b = at(i + 1); P.push(0, 0, thick * r, ...a, ...b, 0, 0, -thick * r, ...b, ...a); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); return g;
}
/** A canvas painted once, and once more when the letters have arrived; `f` draws on it. */
export function painting(w: number, h: number, f: (g: CanvasRenderingContext2D) => void) { const c = document.createElement('canvas'), g = c.getContext('2d')!; c.width = w; c.height = h; f(g); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  if (!['Kavoon', 'Salsa'].every(n => document.fonts.check(`40px ${n}`))) void Promise.all(['Kavoon', 'Salsa'].map(n => document.fonts.load(`40px ${n}`))).then(() => { g.clearRect(0, 0, w, h); f(g); t.needsUpdate = true; }).catch(() => {}); return t; }
/** What cannot be seen because it lies in front of him never catches his jump: for tall windows, how high and low the camera sees at the depth `z`. */
export const eyes = { camera: null as THREE.PerspectiveCamera | null };
export function seen(z: number) { const c = eyes.camera; if (!c) return { x: 7, w: 9, y: 4, h: 5 }; const d = c.position.z - z, h = Math.tan((c.fov * Math.PI) / 360) * d, pitch = c.getWorldDirection(new THREE.Vector3()); return { x: c.position.x, w: h * c.aspect, y: c.position.y + (pitch.y / -pitch.z) * d, h }; }

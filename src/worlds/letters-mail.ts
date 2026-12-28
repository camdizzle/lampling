/** Letters, folded and blown up like small cushions: those that wait in the air, those he stands on, and those that have been posted and climb away. The origin is the middle of the upper edge, where he stands. */
import * as THREE from 'three';
import { U, rng } from '../art';
import { C } from './letters-look';

/** Half as wide and as high as it is, and half as thick, before it is made larger or smaller. */
export const HALF = { w: 1.42, h: 0.93, d: 0.6 };
/** An envelope: two sheets that meet along their edges. aF: where on its face (-1 to 1), and which part (0 behind, 1 in front, 2 its seal). */
function envelope(nu: number, nv: number, seal: boolean) {
  const P: number[] = [], F: number[] = [], I: number[] = [], at = (u: number, v: number, e: number) => { const t = Math.max(0, (1 - u ** 4) * (1 - v ** 4)) ** 0.6; P.push(u * HALF.w * (1 - 0.055 * v * v), -HALF.h + v * HALF.h * (1 - 0.075 * u * u) + 0.012, e * HALF.d * t); };
  for (const e of [1, -1]) { const o = P.length / 3; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const u = Math.sin(((i / nu) * 2 - 1) * Math.PI / 2 * 0.92) / Math.sin(Math.PI / 2 * 0.92), v = Math.sin(((j / nv) * 2 - 1) * Math.PI / 2 * 0.92) / Math.sin(Math.PI / 2 * 0.92); at(u, v, e); F.push(u, v, e > 0 ? 1 : 0); } for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = o + j * (nu + 1) + i, b = a + 1, c = a + nu + 2, d = a + nu + 1; if (e > 0) I.push(a, b, c, a, c, d); else I.push(b, a, d, b, d, c); } }
  if (seal) { const o = P.length / 3, s = new THREE.SphereGeometry(0.19, 14, 8), p = s.attributes.position, z = HALF.d * (1 - 0.18 ** 4) ** 0.6; for (let i = 0; i < p.count; i++) { P.push(p.getX(i), p.getY(i) - HALF.h * 1.18, p.getZ(i) * 0.5 + z); F.push(p.getX(i) / 0.19, p.getY(i) / 0.19, 2); } for (const i of s.index!.array) I.push(o + i); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aF', new THREE.Float32BufferAttribute(F, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
}
/** Paper with folds and a seal. `iA`: how much light there is in it, a number of its own, how many wrote it (0 one, 1 a whole street), how far it has gone. */
function paper() {
  const m = new THREE.MeshStandardMaterial({ roughness: 0.82 });
  m.onBeforeCompile = sh => {
    sh.uniforms.uTime = U.uTime;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aF, iP, iL; attribute vec4 iA; varying vec3 vF, vP, vL; varying vec4 vA;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvF = aF; vP = iP; vL = iL; vA = iA;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vF, vP, vL; varying vec4 vA; uniform float uTime;
#define ID (floor(vA.y * 100.0 + 0.5) * 0.01)
 float hh(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float vv(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(hh(i), hh(i+vec2(1,0)), f.x), mix(hh(i+vec2(0,1)), hh(i+vec2(1,1)), f.x), f.y); }
      /* writing: lines of loops, broken into words */ float pen(vec2 p, float n, float s){ float r = p.y * n, row = floor(r), f = fract(r) - 0.5 + 0.26 * sin(p.x * 34.0 + row * 9.0 + s) * vv(vec2(p.x * 10.0 + s, row)); return smoothstep(0.17, 0.07, abs(f)) * smoothstep(0.30, 0.38, vv(vec2(p.x * 4.5 + s, row * 7.0))); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      vec2 p = vF.xy; float lit = vA.x, back = step(vF.z, 0.5), seal = step(1.5, vF.z), many = vA.z, far = clamp(vA.w, 0.0, 1.0), aa = fwidth(p.x) * 1.1 + 0.001, ln = mix(0.016, 0.05, far);
      float flap = p.y - (0.95 - 1.13 * (1.0 - abs(p.x))), low = -p.y - (0.12 + 0.84 * abs(p.x)); float isFlap = step(0.0, flap), isLow = step(0.0, low) * (1.0 - isFlap);
      vec3 col = vP * (0.93 + 0.12 * vv(p * 9.0 + ID)); float fold = isFlap > 0.5 ? 1.0 : isLow > 0.5 ? 0.93 : 0.80; fold *= mix(1.0, 0.72 + 0.28 * smoothstep(0.0, 0.16, -flap), 1.0 - isFlap); fold *= mix(1.0, 0.84 + 0.16 * smoothstep(0.0, 0.12, -low), (1.0 - isFlap) * (1.0 - isLow)); fold = mix(fold, 0.86, back);
      // Along the edge of every third one runs a border of stripes: it goes far.
      float e = min((1.0 - abs(p.x)) * 1.5, 1.0 - abs(p.y)), air = step(0.66, hh(vec2(ID, 2.0))) * (1.0 - many), st = fract((p.x * 1.5 + p.y) * 3.2 + 0.2 * ID); vec3 stripe = st < 0.33 ? vec3(0.10, 0.22, 0.62) : st < 0.5 ? vP : st < 0.83 ? vec3(0.42, 0.20, 0.66) : vP; col = mix(col, stripe * 0.9, air * smoothstep(0.10 + aa, 0.10 - aa, e) * (1.0 - back) * 0.9);
      vec3 ink = vec3(0.035, 0.06, 0.20); float line = max(smoothstep(ln + aa, ln - aa, abs(flap) * 0.7), smoothstep(ln * 0.8 + aa, ln * 0.8 - aa, abs(low) * 0.76) * (1.0 - isFlap)) * (1.0 - back);
      // Written by a whole street: names over names, and stamps.
      float names = 0.0; vec3 stampC = vec3(0.0); float stamp = 0.0; if (many > 0.5) { vec2 g = p * vec2(3.2, 3.6), i = floor(g), f = fract(g) - 0.5; float h = hh(i + ID), a = (h - 0.5) * 0.7; f = mat2(cos(a), sin(a), -sin(a), cos(a)) * f; names = smoothstep(0.10, 0.05, abs(f.y + 0.14 * sin(f.x * 24.0 + h * 30.0) * (0.6 + 0.4 * sin(f.x * 9.0)))) * step(abs(f.x), 0.36) * step(0.25, h);
        for (int k = 0; k < 3; k++) { vec2 o = p - vec2(0.72 - float(k) * 0.30, 0.66 - 0.05 * float(k * k)); float a2 = 0.12 * (float(k) - 1.0); o = mat2(cos(a2), sin(a2), -sin(a2), cos(a2)) * o * vec2(1.0, 0.66); float d = max(abs(o.x) - 0.115, abs(o.y) - 0.135) + 0.012 * sin(o.x * 90.0) * sin(o.y * 90.0); float in1 = smoothstep(aa, -aa, d); stamp = max(stamp, in1); stampC = mix(stampC, d > -0.03 ? vec3(0.92, 0.95, 1.0) : (k == 0 ? vec3(0.24, 0.40, 0.86) : k == 1 ? vec3(0.46, 0.28, 0.80) : vec3(0.10, 0.55, 0.56)) * (0.7 + 0.6 * smoothstep(0.05, 0.02, length(o))), in1); } }
      col *= fold; col = mix(col, ink, max(line * 0.85, names * 0.7) * (1.0 - seal)); col = mix(col, stampC, stamp); col = mix(col, ink, 0.35 * smoothstep(0.05, 0.0, e) * (1.0 - far));
      // The seal: wax with a star pressed into it.
      vec3 wax = vec3(0.20, 0.10, 0.56); if (seal > 0.5) { float r = length(p), an = atan(p.y, p.x), star = smoothstep(0.03, -0.03, r - 0.42 - 0.20 * cos(an * 5.0 - 1.57)); col = wax * (0.8 + 0.9 * star) + 0.10 * smoothstep(0.72, 0.8, r); } else if (vF.z > 0.5) { float r = length((p - vec2(0.0, -0.18)) * vec2(1.52, 1.0)); col = mix(col, wax, smoothstep(0.235 + aa, 0.235 - aa, r) * step(0.05, far)); }
      diffuseColor.rgb = col;`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      { float r2 = dot(p, p * vec2(0.8, 1.0)), core = 0.46 + 0.62 * exp(-r2 * 1.5); float in1 = pen(p * vec2(1.0, 0.92) + 0.03, 4.6, ID) * smoothstep(0.96, 0.8, abs(p.x)) * smoothstep(0.92, 0.75, abs(p.y)) * (1.0 - many); vec3 e = mix(vL, vec3(1.0), 0.15) * core * mix(0.62, 1.0, fold) * (1.0 - 0.55 * in1) * (1.0 - 0.85 * max(line, names * 0.7)); e = mix(e, stampC * 0.35, stamp); if (seal > 0.5) e = vec3(0.10, 0.05, 0.30);
        totalEmissiveRadiance += diffuseColor.rgb * 0.055 + e * lit; }`);
  };
  m.customProgramCacheKey = () => 'letters-paper'; return m;
}
const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), S = new THREE.Vector3(), tint = new THREE.Color();
/** Many letters in one call. Begin with `start`, `add` them, `end`. */
export class Letters {
  mesh: THREE.InstancedMesh; private a: THREE.InstancedBufferAttribute[]; private n = 0;
  constructor(public max: number, fine: boolean, cast = false) {
    const g = fine ? envelope(20, 14, true) : envelope(8, 6, false), at = (k: string, s: number) => { const b = new THREE.InstancedBufferAttribute(new Float32Array(max * s), s); b.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, b); return b; }; this.a = [at('iP', 3), at('iL', 3), at('iA', 4)];
    this.mesh = new THREE.InstancedMesh(g, paper(), max); this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); this.mesh.frustumCulled = false; this.mesh.castShadow = cast; this.mesh.receiveShadow = false; this.mesh.count = 0;
  }
  start() { this.n = 0; }
  /** `who`: a number that is its own: its colour and its writing. `turn`, `lean`, `roll`: round the upright, towards us, sideways. */
  add(x: number, y: number, z: number, size: number, who: number, lit: number, o: { turn?: number; lean?: number; roll?: number; flat?: number; many?: number; far?: number; dim?: number } = {}) {
    if (this.n >= this.max || size < 0.01) return; const i = this.n++, d = o.dim ?? 1, f = o.flat ?? 1; this.mesh.setMatrixAt(i, M.compose(P.set(x, y, z), Q.setFromEuler(E.set(o.lean ?? 0, o.turn ?? 0, o.roll ?? 0, 'YXZ')), S.set(size * (2 - f) ** 0.5, size * f, size)));
    const k = kindOf(who); tint.set(C.paper[k]).multiplyScalar(0.62 * d).toArray(this.a[0].array, i * 3); tint.set(C.light[k]).toArray(this.a[1].array, i * 3); this.a[2].setXYZW(i, lit, (who * 7.31) % 97, o.many ?? 0, o.far ?? 0);
  }
  end() { this.mesh.count = this.n; this.mesh.visible = this.n > 0; if (this.n) { this.mesh.instanceMatrix.needsUpdate = true; for (const b of this.a) b.needsUpdate = true; } }
}
/** Which of the three papers: neighbours differ. */
export const kindOf = (who: number) => who % 3;

/** Whoever looks: set by the scenery before the letters are drawn. `free`: seconds since the bell rang, for the letters that still hang on the lines; -1 before. */
export const EYE: { camera: THREE.PerspectiveCamera | null; free: number } = { camera: null, free: -1 };
/** The way every letter takes: a crooked stair into the night, laid out in the picture itself (-1 to 1 across, and up), so that it is seen from every stop and in every window. `q`: which step, 0 the newest. */
const STAIR: [x: number, y: number, far: number, size: number][] = [
  [-0.88, 0.12, 30, 1], [-0.64, 0.25, 34, 1], [-0.41, 0.31, 38, 1], [-0.19, 0.4, 43, 1.02], [0.01, 0.45, 48, 1.04], [0.19, 0.53, 54, 1.06],
  [0.2, 0.645, 60, 1.08], [0.05, 0.69, 66, 1.08], [-0.09, 0.71, 72, 1.1], [-0.22, 0.75, 78, 1.1], [-0.34, 0.775, 84, 1.1], [-0.36, 0.85, 90, 1.1],
  [-0.25, 0.88, 96, 1.1], [-0.14, 0.89, 102, 1.1], [-0.03, 0.915, 108, 1.1], [0.07, 0.925, 114, 1.1], [0.16, 0.95, 120, 1.1], [0.25, 0.96, 126, 1.1]];
const r = rng(77), SKY = Array.from({ length: 80 }, (_, i) => [(r() * 2 - 1) * 0.92, 0.6 + 0.36 * r(), 0.42 + 0.3 * r(), i] as const);
export function stairAt(q: number, out: { x: number; y: number; far: number; size: number }, seed: number) {
  const L = STAIR.length - 1, k = Math.min(q, L - 1e-3), i = Math.floor(k), t = k - i, a = STAIR[Math.max(0, i - 1)], b = STAIR[i], c = STAIR[i + 1], d = STAIR[Math.min(L, i + 2)], cr = (n: 0 | 1 | 2 | 3) => 0.5 * (2 * b[n] + (c[n] - a[n]) * t + (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * t * t + (3 * b[n] - a[n] - 3 * c[n] + d[n]) * t * t * t);
  out.x = cr(0); out.y = cr(1); out.far = cr(2); out.size = cr(3);
  // Beyond the last step they are stars, each in a place of its own.
  if (q > L) { const s = SKY[seed % SKY.length], e = THREE.MathUtils.smoothstep(q, L, L + 7); out.x += (s[0] - out.x) * e; out.y += (s[1] - out.y) * e; out.size += (s[2] - out.size) * e; } return out;
}

/** Tools for the Drum House: one material for everything in it, and a heap that packs shapes into few meshes. */
import * as THREE from 'three';
import { U } from '../art';

export const TAU = Math.PI * 2, C = (h: THREE.ColorRepresentation) => new THREE.Color(h), V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v), ease = (v: number) => { const k = clamp01(v); return k * k * (3 - 2 * k); };
/** From the lowest drum to the highest. */
export const TONES = [0xff4a38, 0xffb020, 0x7ed348, 0x22c4d2, 0xa670ff];
/** The same colour as paint: deeper than as light. */
export const paintOf = (i: number) => C(TONES[i]).offsetHSL(i === 1 ? -0.015 : i === 4 ? 0.022 : 0, 0.05, i === 4 ? -0.09 : -0.13);

// ------------------------------------------------------------------ what can move and shine
/** Everything that moves or shines on its own is a part with a number. Part 0 is the room itself. */
export const PART = { room: 0, drum: 1, note: 6, dancer: 14, tap: 23, lamp: 31, heart: 39, skin: 40, door: 41, band: 42, arm: 45, eye: 51, call: 53, /** the three rings of painted petals on the heart */ bloom: 58 }, PARTS = 61;
/** a: how far a part is from its place, and how tall it is (1); below 0 its size as a whole. b: tilt, glow, turn, and how far its petals are lifted. */
export const parts = { a: new Float32Array(PARTS * 4), b: new Float32Array(PARTS * 4) };
export function still() { for (let i = 0; i < PARTS; i++) { parts.a.set([0, 0, 0, 1], i * 4); parts.b.set([0, 0, 0, 0], i * 4); } parts.b[1] = 1; }
/** Lights without shadows that this room's material works out for itself: the five drums, the hum, his flame, and three groups of lamps. */
export const LIGHTS = 10, lights = { at: new Float32Array(LIGHTS * 4), tone: new Float32Array(LIGHTS * 3) };
/** While the hum goes round, the rest of the room holds its breath: how much darker it is. */
export const hush = { value: 0 };
const uni = { uHush: hush, uA: { value: parts.a }, uB: { value: parts.b }, uL: { value: lights.at }, uLC: { value: lights.tone } };

const MOVE = /* glsl */ `
  attribute vec4 aM; attribute vec2 aI; attribute vec3 aP; uniform vec4 uA[${PARTS}], uB[${PARTS}];
  vec2 rot(vec2 p, float a){ float c = cos(a), s = sin(a); return vec2(c * p.x - s * p.y, s * p.x + c * p.y); }`;
const BEGIN = /* glsl */ `
  { int id = int(aI.x + 0.5); if (id > 0) { vec4 A = uA[id], B = uB[id]; vec3 q = transformed - aP; float w = aM.x;
    if (A.w < 0.0) q *= -A.w; else { q.y *= mix(1.0, A.w, w); q.xz *= mix(1.0, inversesqrt(max(0.2, A.w)), w); }
    q.y += aM.z * B.w * 0.42; q.xz *= 1.0 - aM.z * B.w * 0.10;
    q.xy = rot(q.xy, B.x * w); q.xz = rot(q.xz, B.z * aM.y); transformed = aP + q + A.xyz * w; } }`;
/** Vertex colours, wood or skin drawn by the shader, polish below 0 and light above it, and the room's own lights. */
export function drumMat(p: THREE.MeshStandardMaterialParameters = {}) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.82, ...p });
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, uni, { uTime: U.uTime });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\n${MOVE}\nvarying vec3 vW, vWN; varying vec4 vK; varying vec3 vP;`)
      .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n{ int id = int(aI.x + 0.5); if (id > 0) { objectNormal.xy = rot(objectNormal.xy, uB[id].x * aM.x); objectNormal.xz = rot(objectNormal.xz, uB[id].z * aM.y); } }')
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n${BEGIN}\nvW = (modelMatrix * vec4(transformed, 1.0)).xyz; vWN = mat3(modelMatrix) * objectNormal; vK = vec4(aM.w, uB[int(aI.x + 0.5)].y, aI.y, aI.x); vP = aP;`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', /* glsl */ `#include <common>
      varying vec3 vW, vWN, vP; varying vec4 vK; uniform vec4 uL[${LIGHTS}]; uniform vec3 uLC[${LIGHTS}]; uniform float uTime, uHush;
      float h1(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h1(i), h1(i + vec2(1, 0)), f.x), mix(h1(i + vec2(0, 1)), h1(i + vec2(1, 1)), f.x), f.y); }
      float line(float v, float w){ float a = abs(v), e = fwidth(v) + 1e-4; return 1.0 - smoothstep(w, w + e, a); }
      /* a row of small teeth: u runs along, v from 0 to 1 */
      float teeth(float u, float v){ return smoothstep(-0.03, 0.03, 1.0 - abs(fract(u) * 2.0 - 1.0) - v); }`)
      .replace('#include <color_fragment>', /* glsl */ `#include <color_fragment>
        { int g = int(vK.z + 0.5);
        if (g == 1 || g == 2 || g == 3) { float al = g == 1 ? vW.x : g == 2 ? vW.y : vW.z; vec2 ac = g == 1 ? vW.yz : g == 2 ? vW.xz : vW.xy;
          diffuseColor.rgb *= 0.76 + 0.30 * vn(vec2(al * 0.6, dot(ac, vec2(8.0, 9.7)))) + 0.18 * vn(vec2(al * 1.7 + 7.0, dot(ac, vec2(29.0, 33.0)))); }
        else if (g == 4) { diffuseColor.rgb *= 0.86 + 0.16 * vn(vW.xz * 2.3) + 0.12 * vn(vW.xy * 7.0); }
        else if (g == 5) { /* the wall: staves side by side, with a painted band along the foot */
          float u = vP.x, v = vP.y, s = floor(u), f = fract(u); diffuseColor.rgb *= 0.70 + 0.34 * h1(vec2(s, 3.0)) + 0.22 * vn(vec2(s * 7.0 + f * 9.0, v * 0.7)) + 0.12 * vn(vec2(s * 5.0 + f * 31.0, v * 1.9));
          diffuseColor.rgb *= 1.0 - 0.62 * line(min(f, 1.0 - f), 0.035); diffuseColor.rgb *= 1.0 + 0.25 * line(f - 0.10, 0.03);
          float b = (v - 1.02) / 0.62; vec3 cream = vec3(0.80, 0.55, 0.34), red = vec3(0.44, 0.10, 0.10), blue = vec3(0.05, 0.20, 0.24); float worn = 0.72 + 0.28 * vn(vW.xy * 9.0 + s);
          if (b > -0.5 && b < 1.5) { float q = u * 0.5; vec3 c = b < 0.0 || b > 1.0 ? red : blue; if (b > 0.0 && b < 1.0) { c = mix(c, cream, teeth(q, b * 1.15)); c = mix(c, red, teeth(q, 0.35 + b * 1.6)); } float dots = smoothstep(0.24, 0.18, length(vec2(fract(q * 2.0) - 0.5, (b < 0.5 ? b + 0.25 : b - 1.25) * 1.5))); if (b < 0.0 || b > 1.0) c = mix(c, cream, dots); c = mix(c, cream, max(line(b, 0.035), line(b - 1.0, 0.035))); diffuseColor.rgb = mix(diffuseColor.rgb, c * worn, 0.62); } }
        else if (g == 6) { /* the floor: boards laid in rings, and a round painted rug */
          vec2 q = vec2(vW.x - 8.2, (vW.z + 2.4) * 1.12); float r = length(q), a = atan(q.y, q.x), w = 0.62, k = floor(r / w), f = fract(r / w), n = floor(k * 2.2 + 5.0), t = (a / 6.28318 + h1(vec2(k, 1.0))) * n, id = floor(t), e = fract(t) * 6.28318 * r / n;
          diffuseColor.rgb *= 0.72 + 0.34 * h1(vec2(k, id)) + 0.26 * vn(vec2(a * r * 0.9 + id, r * 13.0)) + 0.10 * vn(vec2(a * r * 2.0, r * 41.0)); diffuseColor.rgb *= 1.0 - 0.60 * max(line(min(f, 1.0 - f) * w, 0.018), line(min(e, 6.28318 * r / n - e), 0.018));
          float R = 3.55; if (r < R) { float z = r / R; vec3 cream = vec3(0.86, 0.66, 0.44), red = vec3(0.56, 0.13, 0.13), teal = vec3(0.05, 0.27, 0.29), gold = vec3(0.85, 0.45, 0.10), c = red;
            if (z > 0.93) c = cream; else if (z > 0.76) { float v = (z - 0.76) / 0.17; c = mix(teal, cream, teeth(a / 6.28318 * 34.0, v)); c = mix(c, gold, teeth(a / 6.28318 * 34.0, 0.30 + v * 1.5)); } else if (z > 0.70) c = gold; else if (z > 0.44) { float p = fract(a / 6.28318 * 17.0) - 0.5, v = (z - 0.57) / 0.10; c = mix(red, cream, smoothstep(1.0, 0.9, abs(v) + abs(p) * 3.2)); c = mix(c, teal, smoothstep(0.62, 0.52, abs(v) + abs(p) * 3.2)); } else if (z > 0.40) c = cream; else { float p = cos(a * 5.0); c = mix(teal, gold, smoothstep(0.0, 0.05, 0.24 + 0.10 * p - z)); c = mix(c, red, smoothstep(0.0, 0.03, 0.13 - z)); }
            c *= 0.80 + 0.20 * sin(r * 90.0) * smoothstep(0.06, 0.01, fwidth(r) * 1.0) + 0.14 * vn(q * 6.0); diffuseColor.rgb = c * 0.86; }
          /* what stands on it leaves a soft shade */ float sh = 1.0; for (int i = 0; i < 5; i++) sh *= 1.0 - 0.62 * smoothstep(1.15, 0.35, length(vW.xz - vec2(3.7 + 2.35 * float(i), 0.05))); sh *= 1.0 - 0.6 * smoothstep(1.05, 0.4, length(vW.xz - vec2(1.42, -2.95))); sh *= 1.0 - 0.6 * smoothstep(1.05, 0.4, length(vW.xz - vec2(15.6, -1.8))); diffuseColor.rgb *= sh; } }`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\ndiffuseColor.rgb *= (1.0 - uHush) * (1.0 + min(0.0, vK.y));')
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\n{ float mt = clamp(-vK.x, 0.0, 1.0); metalnessFactor = mix(metalnessFactor, 0.85, mt); roughnessFactor = mix(roughnessFactor, 0.36, mt); }')
      .replace('#include <emissivemap_fragment>', /* glsl */ `#include <emissivemap_fragment>
        { vec3 N = normalize(vWN), E = normalize(cameraPosition - vW); if (dot(N, E) < 0.0) N = -N; vec3 lit = vec3(0.0);
          for (int i = 0; i < ${LIGHTS}; i++) { vec3 d = uL[i].xyz - vW; float q = dot(d, d); lit += uLC[i] * uL[i].w * (0.30 + 0.70 * max(0.0, dot(N, d) * inversesqrt(q + 0.02))) / (1.0 + q * 0.55); }
          float f = pow(1.0 - max(0.0, dot(N, E)), 3.0);
          totalEmissiveRadiance += diffuseColor.rgb * (lit + 0.05 + f * 0.30 * vec3(1.0, 0.72, 0.5)) + vColor.rgb * mix(vec3(1.0), vColor.rgb, 0.6) * max(vK.x, 0.0) * max(0.0, vK.y); }`);
  };
  m.customProgramCacheKey = () => 'drumhouse'; return m;
}
/** The same movement for the shadows. */
export function drumDepth() {
  const m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
  m.onBeforeCompile = sh => { Object.assign(sh.uniforms, uni); sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\n${MOVE}`).replace('#include <begin_vertex>', `#include <begin_vertex>\n${BEGIN}`); };
  m.customProgramCacheKey = () => 'drumhouse-depth'; return m;
}

// ------------------------------------------------------------------ packing
export type Paint = THREE.ColorRepresentation | ((x: number, y: number, z: number, out: THREE.Color) => void);
export interface Put { /** which part it belongs to */ id?: number; /** the point it turns about */ at?: [number, number, number]; /** below 0 polish, above 0 light */ k?: number; /** 1, 2, 3 wood along x, y, z; 4 skin; 5 wall; 6 floor */ grain?: number;
  /** how much of the part's movement each point follows, how much of its turn, and how far it is lifted as a petal */ w?: (x: number, y: number, z: number) => number; turn?: number; lift?: (x: number, y: number, z: number) => number }
export class Heap {
  private p: number[] = []; private n: number[] = []; private c: number[] = []; private m: number[] = []; private i: number[] = []; private q: number[] = []; private ix: number[] = [];
  /** Takes the geometry over. For the wall, `at` is left out and the uv say which stave and how high. */
  add(g: THREE.BufferGeometry, c: Paint, o: Put = {}, move?: THREE.Matrix4) {
    if (move) g.applyMatrix4(move); if (!g.attributes.normal) g.computeVertexNormals(); const P = g.attributes.position, N = g.attributes.normal, T = o.grain === 5 ? g.attributes.uv : null, from = this.p.length / 3, col = C(typeof c === 'function' ? 0 : c), at = o.at ?? [0, 0, 0];
    for (let i = 0; i < P.count; i++) {
      const x = P.getX(i), y = P.getY(i), z = P.getZ(i); if (typeof c === 'function') c(x, y, z, col); this.p.push(x, y, z); this.n.push(N.getX(i), N.getY(i), N.getZ(i)); this.c.push(col.r, col.g, col.b);
      this.m.push(o.w ? o.w(x, y, z) : 1, o.turn ?? 0, o.lift ? o.lift(x, y, z) : 0, o.k ?? 0); this.i.push(o.id ?? 0, o.grain ?? 0); if (T) this.q.push(T.getX(i), T.getY(i), 0); else this.q.push(at[0], at[1], at[2]);
    }
    if (g.index) for (let i = 0; i < g.index.count; i++) this.ix.push(from + g.index.getX(i)); else for (let i = 0; i < P.count; i++) this.ix.push(from + i); g.dispose(); return this;
  }
  mesh(mat: THREE.Material, depth?: THREE.Material) {
    const g = new THREE.BufferGeometry(), f = (k: string, a: number[], n: number) => g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(a), n)); f('position', this.p, 3); f('normal', this.n, 3); f('color', this.c, 3); f('aM', this.m, 4); f('aI', this.i, 2); f('aP', this.q, 3); g.setIndex(this.ix);
    const o = new THREE.Mesh(g, mat); o.frustumCulled = false; o.matrixAutoUpdate = false; o.receiveShadow = true; o.castShadow = !!depth; if (depth) o.customDepthMaterial = depth; return o;
  }
}
const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler();
/** Where a shape goes. The matrix is used again: hand it on at once. */
export const put = (x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) => M.compose(V(x, y, z), Q.setFromEuler(E.set(rx, ry, rz)), V(sx, sy, sz));
/** Outer points last. */
export const lathe = (pts: [number, number][], seg = 28) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg);
export const rope = (pts: THREE.Vector3[], r: number, seg: number, rad = 5, closed = false) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, closed), seg, r, rad, closed);
export const rod = (a: THREE.Vector3, b: THREE.Vector3, r: number, rad = 5) => new THREE.TubeGeometry(new THREE.LineCurve3(a, b), 1, r, rad);
export const ball = (r: number, w = 10, h = 8) => new THREE.SphereGeometry(r, w, h);
export const rbox = (w: number, h: number, d: number, b = 0.05) => { const s = new THREE.Shape(), x = w / 2 - b, y = h / 2 - b; s.moveTo(-x, -y); s.lineTo(x, -y); s.lineTo(x, y); s.lineTo(-x, y); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: Math.max(0.01, d - 2 * b), bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 2 }); g.translate(0, 0, -(d - 2 * b) / 2); return g; };

// ------------------------------------------------------------------ signs
/** The sign of each drum, about 1 high and wide each way from its middle: disc, triangle, diamond, star, crescent. */
export function sign(i: number) {
  const s = new THREE.Shape();
  if (i === 0) s.absarc(0, 0, 0.82, 0, TAU);
  else if (i === 1) { const p = [0, 1, 2].map(k => V(Math.cos(TAU * k / 3 + Math.PI / 2) * 1.08, Math.sin(TAU * k / 3 + Math.PI / 2) * 1.08 - 0.18)), t = 0.16; s.moveTo(p[0].x + (p[1].x - p[0].x) * t, p[0].y + (p[1].y - p[0].y) * t); for (let k = 1; k <= 3; k++) { const a = p[k - 1], b = p[k % 3], c = p[(k + 1) % 3]; s.lineTo(b.x + (a.x - b.x) * t, b.y + (a.y - b.y) * t); s.quadraticCurveTo(b.x, b.y, b.x + (c.x - b.x) * t, b.y + (c.y - b.y) * t); } }
  else if (i === 2) { s.moveTo(0, 1); s.lineTo(0.8, 0); s.lineTo(0, -1); s.lineTo(-0.8, 0); s.closePath(); }
  else if (i === 3) { for (let k = 0; k <= 10; k++) { const a = Math.PI / 2 + (k * Math.PI) / 5, r = k % 2 ? 0.46 : 1.04; if (k) s.lineTo(Math.cos(a) * r, Math.sin(a) * r); else s.moveTo(Math.cos(a) * r, Math.sin(a) * r); } }
  else { s.absarc(-0.1, 0, 0.95, -1.05, 1.05, true); s.absarc(0.36, 0, 0.82, 1.5, -1.5, false); }
  return s;
}
export const flat = (i: number, size: number) => { const g = new THREE.ShapeGeometry(sign(i), 14); g.scale(size, size, 1); return g; };
export const thick = (i: number, size: number, deep: number) => { const g = new THREE.ExtrudeGeometry(sign(i), { depth: deep / size, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.05, bevelSegments: 2, curveSegments: 14 }); g.scale(size, size, size); return g; };

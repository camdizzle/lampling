/** What Mr. Wend and his room are made of: shapes gathered into one mesh, and one material that draws tiles, planks, quilting and knitting by itself. A shape belongs to a `slot` if its light changes, and to a `bone` if it moves: bone 0 lies along his spine and bends with it, the others are stiff (wend-body.ts). */
import * as THREE from 'three';
import { U } from './art';

/** What a surface is made of. */
export const PLAIN = 0, TILE = 1, GLASS = 2, PLASTER = 3, PLANK = 4, QUILT = 5, KNIT = 6, COIR = 7, SKIN = 8, CARPET = 9, BRASS = 10, CHECK = 11, FROST = 12;
export type V3 = [number, number, number];
export type Tint = number | ((x: number, y: number, z: number, out: THREE.Color) => void);
const c = new THREE.Color(), n = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3(), TAU = Math.PI * 2;
export const SLOTS = 24, BONES = 14;

export class Shapes {
  private p: number[] = []; private n: number[] = []; private c: number[] = []; private k: number[] = []; private s: number[] = []; private m = new THREE.Matrix4(); private kept: THREE.Matrix4[] = [];
  /** the light that these belong to, 0 one that never changes; the bone they hang on */ slot = 0; bone = 0;
  get triangles() { return this.p.length / 9; }
  push(x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s: number | V3 = 1) { this.kept.push(this.m.clone()); this.m.multiply(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), typeof s === 'number' ? new THREE.Vector3(s, s, s) : new THREE.Vector3(...s))); return this; }
  pop() { this.m = this.kept.pop()!; return this; }
  private vert(v: THREE.Vector3, nor: THREE.Vector3, col: THREE.Color, kind: number, glow: number, u: number, w: number) { this.p.push(v.x, v.y, v.z); this.n.push(nor.x, nor.y, nor.z); this.c.push(col.r, col.g, col.b); this.k.push(kind, glow, u, w); this.s.push(this.slot, this.bone); }
  /** Four corners against the clock, seen from outside. The pattern runs from the first to the second and from the first to the fourth. */
  quad(q: V3[], col: number, kind = 0, glow = 0, dark = 1, off = [0, 0]) {
    const v = q.map(e => new THREE.Vector3(...e).applyMatrix4(this.m)); n.crossVectors(a.subVectors(v[1], v[0]), b.subVectors(v[2], v[0])); if (n.lengthSq() < 1e-9) n.crossVectors(a.subVectors(v[2], v[0]), b.subVectors(v[3], v[0])); n.normalize(); c.set(col).multiplyScalar(dark);
    const w = v[0].distanceTo(v[1]), h = v[0].distanceTo(v[3]), o = (w - v[3].distanceTo(v[2])) / 2, uv = [[0, 0], [w, 0], [w - o, h], [o, h]]; for (const i of [0, 1, 2, 0, 2, 3]) this.vert(v[i], n, c, kind, glow, uv[i][0] + off[0], uv[i][1] + off[1]);
  }
  /** x, y, z: middle of the foot. `top`: how much smaller above. */
  box(col: number, w: number, h: number, d: number, x: number, y: number, z: number, kind = 0, glow = 0, top = 1) {
    const X = w / 2, Z = d / 2, x1 = X * top, z1 = Z * top, B: V3[] = [[x - X, y, z + Z], [x + X, y, z + Z], [x + X, y, z - Z], [x - X, y, z - Z]], T: V3[] = [[x - x1, y + h, z + z1], [x + x1, y + h, z + z1], [x + x1, y + h, z - z1], [x - x1, y + h, z - z1]];
    for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; this.quad([B[i], B[j], T[j], T[i]], col, kind, glow); } this.quad(T, col, kind, glow); this.quad([B[3], B[2], B[1], B[0]], col, kind, glow, 0.7); return this;
  }
  /** Any geometry of three.js, painted. `uv`: how its own two directions are scaled for the pattern. */
  add(g: THREE.BufferGeometry, col: Tint, kind = 0, glow: number | ((x: number, y: number, z: number) => number) = 0, uv = [1, 1]) {
    const q = g.index ? g.toNonIndexed() : g, p = q.attributes.position, m = q.attributes.normal, t = q.attributes.uv, N = new THREE.Matrix3().getNormalMatrix(this.m);
    for (let i = 0; i < p.count; i++) { a.fromBufferAttribute(p, i); if (typeof col === 'function') col(a.x, a.y, a.z, c); else c.set(col); const l = typeof glow === 'function' ? glow(a.x, a.y, a.z) : glow; n.fromBufferAttribute(m, i).applyMatrix3(N).normalize(); this.vert(a.applyMatrix4(this.m), n, c, kind, l, t ? t.getX(i) * uv[0] : 0, t ? t.getY(i) * uv[1] : 0); }
    return this;
  }
  ball(col: Tint, x: number, y: number, z: number, r: number | V3, kind = 0, glow = 0, seg = 14) { const s = typeof r === 'number' ? [r, r, r] : r; return this.push(x, y, z, 0, 0, 0, s as V3).add(new THREE.SphereGeometry(1, seg, Math.max(6, Math.round(seg * 0.65))), col, kind, glow, [s[0] * TAU, s[1] * Math.PI]).pop(); }
  /** Turned: pairs of radius and height, from below. */
  turn(col: Tint, prof: [number, number][], x: number, y: number, z: number, seg = 18, kind = 0, glow = 0) { return this.push(x, y, z).add(new THREE.LatheGeometry(prof.map(q => new THREE.Vector2(...q)), seg), col, kind, glow, [prof[0][0] * TAU + 1, 1]).pop(); }
  /** A tube through points; its radius may change along it. */
  rope(col: Tint, pts: V3[], r: number | ((u: number) => number), seg = 14, rad = 7, kind = 0, glow = 0) {
    const curve = pts.length > 2 ? new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))) : new THREE.LineCurve3(new THREE.Vector3(...pts[0]), new THREE.Vector3(...pts[1])) as THREE.Curve<THREE.Vector3>, g = new THREE.TubeGeometry(curve as THREE.CatmullRomCurve3, seg, 1, rad), p = g.attributes.position, o = new THREE.Vector3();
    for (let i = 0; i <= seg; i++) { curve.getPointAt(i / seg, o); const k = typeof r === 'number' ? r : r(i / seg); for (let j = 0; j <= rad; j++) { const q = i * (rad + 1) + j; p.setXYZ(q, o.x + (p.getX(q) - o.x) * k, o.y + (p.getY(q) - o.y) * k, o.z + (p.getZ(q) - o.z) * k); } } g.computeVertexNormals(); return this.add(g, col, kind, glow, [curve.getLength(), 1]);
  }
  build(o: { mat?: THREE.Material; cast?: boolean } = {}) {
    const g = new THREE.BufferGeometry(); for (const [k, v, s] of [['position', this.p, 3], ['normal', this.n, 3], ['color', this.c, 3], ['aK', this.k, 4], ['aS', this.s, 2]] as const) g.setAttribute(k, new THREE.Float32BufferAttribute(v, s));
    const m = new THREE.Mesh(g, o.mat ?? stuff()); m.castShadow = o.cast !== false; m.receiveShadow = true; m.frustumCulled = false; return m;
  }
}

/** How a spine bends whatever hangs on it: see `Spine` in wend-body.ts. Reads `position` as (to the side, up, along) and returns it in the room. */
export const BEND = /* glsl */ `
attribute vec2 aS; uniform sampler2D uSpine; uniform vec4 uLay; uniform mat4 uBone[${BONES}];
vec4 spineAt(float b){ float k = clamp(b / uLay.w, 0.0, 1.0) * ${(255).toFixed(1)}, i = floor(k); return mix(texelFetch(uSpine, ivec2(int(i), 0), 0), texelFetch(uSpine, ivec2(min(int(i) + 1, 255), 0), 0), k - i); }
mat4 boneOf(vec3 p){ if (aS.y > 0.5) return uBone[int(aS.y + 0.5)];
  bool lost = p.z > uLay.x - uLay.z && p.z < uLay.y - uLay.z; float b = p.z > uLay.y - uLay.z ? uLay.x - (uLay.y - p.z) : min(p.z, uLay.x - uLay.z); vec4 O = spineAt(b); vec3 T = normalize(spineAt(b - 0.16).xyz - spineAt(b + 0.16).xyz + vec3(1e-4, 0.0, 0.0)), S = normalize(cross(T, vec3(0.0, 1.0, 0.0)) + vec3(0.0, 0.0, 1e-5)), Q = cross(S, T); float w = lost ? O.w * 0.985 : O.w;
  return mat4(vec4(S * w, 0.0), vec4(Q * w, 0.0), vec4(-T, 0.0), vec4(O.xyz + T * p.z, 1.0)); }`;
export interface Bend { uSpine: { value: THREE.DataTexture | null }; /** how long he is now, how long he is made, how much of that is the end that keeps its length, how much the texture holds */ uLay: { value: THREE.Vector4 }; uBone: { value: THREE.Matrix4[] } }

/** The light somebody carries about behind the panes (`FROST`): x, y, and how strong. */
export const CARRIED = { value: new THREE.Vector3() };
/** `lit`: how bright each slot is. `bend`: for whatever lies along his spine. */
export function stuff(o: { lit?: { value: number[] }; bend?: Bend; rim?: number; side?: THREE.Side } = {}) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.72, side: o.side ?? THREE.FrontSide }), lit = o.lit ?? { value: Array(SLOTS).fill(1) as number[] }, rim = (o.rim ?? 0).toFixed(2);
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, { uLit: lit, uTime: U.uTime, uCarried: CARRIED }, o.bend ?? {});
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\nattribute vec4 aK; ${o.bend ? BEND : 'attribute vec2 aS;'} uniform float uLit[${SLOTS}]; varying vec4 vK; varying float vL; varying vec3 vWp;`)
      .replace('#include <beginnormal_vertex>', o.bend ? 'mat4 bn = boneOf(position); vec3 objectNormal = mat3(bn) * normal; if (dot(objectNormal, objectNormal) < 1e-4) objectNormal = vec3(0.0, 1.0, 0.0);' : '#include <beginnormal_vertex>')
      .replace('#include <begin_vertex>', `${o.bend ? 'vec3 transformed = (bn * vec4(position, 1.0)).xyz;' : '#include <begin_vertex>'}\nvK = aK; vL = uLit[int(aS.x + 0.5)]; vWp = (modelMatrix * vec4(transformed, 1.0)).xyz;`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', /* glsl */ `#include <common>
      varying vec4 vK; varying float vL; varying vec3 vWp; uniform vec3 uCarried; float hh(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float vv(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hh(i), hh(i + vec2(1, 0)), f.x), mix(hh(i + vec2(0, 1)), hh(i + vec2(1, 1)), f.x), f.y); }`)
      .replace('#include <color_fragment>', /* glsl */ `#include <color_fragment>
      int kd = int(vK.x + 0.5); vec2 q = vK.zw; float rough = 0.72, metal = 0.0, wide = fwidth(q.x) + fwidth(q.y), far = smoothstep(0.10, 0.45, wide);
      if (kd == 1) { vec2 s = q * 1.55, t = fract(s) - 0.5; float id = hh(floor(s)), r = smoothstep(0.5, 0.45, max(abs(t.x), abs(t.y))), l = length(t), an = atan(t.y, t.x), fl = smoothstep(0.045, 0.0, abs(l - 0.27 - 0.07 * cos(an * 4.0))) + smoothstep(0.09, 0.05, l); vec3 g = mix(diffuseColor.rgb * (0.62 + 0.5 * id), vec3(0.98, 0.90, 0.72), min(1.0, fl) * 0.85); diffuseColor.rgb = mix(mix(vec3(0.86, 0.78, 0.62), g, r), diffuseColor.rgb * 1.15, far); rough = 0.26; }
      else if (kd == 3) { float s = vv(q * 1.3 + 3.0) * 0.6 + vv(q * 5.0) * 0.4, p = smoothstep(0.05, 0.0, abs(fract(q.x * 1.1) - 0.5) - 0.42 * 0.02); diffuseColor.rgb *= 0.86 + 0.22 * s - 0.05 * p * (1.0 - far); }
      else if (kd == 4) { float r = fract(q.x * 2.2), g = vv(vec2(q.x * 26.0, q.y * 1.4)); diffuseColor.rgb *= (0.76 + 0.32 * hh(vec2(floor(q.x * 2.2), 3.0)) + 0.16 * g) * mix(smoothstep(0.0, 0.07, r), 1.0, far); rough = 0.5; }
      else if (kd == 5) { vec2 s = vec2(q.x * 1.9 + q.y * 2.1, q.x * 1.9 - q.y * 2.1), t = abs(fract(s) - 0.5); float seam = smoothstep(0.5, 0.40, max(t.x, t.y)), puff = (1.0 - 2.0 * t.x) * (1.0 - 2.0 * t.y); diffuseColor.rgb *= mix(0.50 + 0.38 * seam + 0.42 * sqrt(max(0.0, puff)), 1.0, far); float knob = smoothstep(0.13, 0.08, length(0.5 - t)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.0, 0.62, 0.20), knob * (1.0 - far)); rough = 0.42; }
      else if (kd == 6) { vec2 s = q * vec2(11.0, 13.0); s.y += abs(fract(s.x) - 0.5) * 1.1; float v = abs(fract(s.y) - 0.5), e = smoothstep(0.5, 0.36, abs(fract(s.x) - 0.5)); diffuseColor.rgb *= mix(0.62 + 0.46 * smoothstep(0.02, 0.34, v) * e, 0.92, far); rough = 0.95; }
      else if (kd == 7) { float g = vv(q * vec2(34.0, 22.0)); diffuseColor.rgb *= 0.62 + 0.62 * g; rough = 1.0; }
      else if (kd == 8) { float g = vv(q * 9.0) * 0.5 + vv(q * 23.0) * 0.5; diffuseColor.rgb *= 0.9 + 0.18 * g; rough = 0.46; }
      else if (kd == 9) { float g = vv(q * 30.0), d = smoothstep(0.06, 0.0, abs(length(fract(q * 1.4) - 0.5) - 0.3)); diffuseColor.rgb *= 0.82 + 0.26 * g; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.0, 0.66, 0.26), d * 0.5 * (1.0 - far)); rough = 0.95; }
      else if (kd == 12) { float r = abs(fract(q.x * 5.0) - 0.5); diffuseColor.rgb = mix(vec3(0.03, 0.17, 0.20), diffuseColor.rgb, 0.10) * (0.8 + 0.7 * r); rough = 0.35; }
      else if (kd == 10) { metal = 0.72; rough = 0.30; }
      else if (kd == 11) { vec2 s = floor(q * 0.69); float w = mod(s.x + s.y, 2.0), g = smoothstep(0.0, 0.03, min(min(fract(q.x * 0.69), fract(q.y * 0.69)), min(1.0 - fract(q.x * 0.69), 1.0 - fract(q.y * 0.69)))); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.005, 0.30, 0.28), w) * (0.7 + 0.3 * g) * (0.9 + 0.2 * hh(s)); rough = 0.24; }`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = rough;').replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor = metal;')
      .replace('#include <lights_fragment_end>', /* glsl */ `#include <lights_fragment_end>
      { vec3 sp = reflectedLight.directSpecular; reflectedLight.directSpecular = sp * (0.42 / (0.42 + max(sp.r, max(sp.g, sp.b)))); } // a polished floor may shine, it may not blind`)
      .replace('#include <emissivemap_fragment>', /* glsl */ `#include <emissivemap_fragment>
      { float g = vK.y * vL; if (g > 0.0) { vec3 e = vColor.rgb * g; if (kd == 2) e *= 0.82 + 0.3 * vv(q * 3.0 + vWp.xy); if (kd == 12) e *= 0.08 + 1.8 * uCarried.z * exp(-dot(vWp.xy - uCarried.xy, vWp.xy - uCarried.xy) * 0.55); totalEmissiveRadiance += e; } if (kd == 10) totalEmissiveRadiance += vColor.rgb * 0.16;
        float f = pow(1.0 - abs(dot(normalize(normal), normalize(vViewPosition))), 2.4); totalEmissiveRadiance += (diffuseColor.rgb * 0.8 + vec3(0.30, 0.20, 0.10)) * f * ${rim} * (0.4 + 0.6 * smoothstep(-0.5, 0.7, normal.y)); }`);
  };
  m.customProgramCacheKey = () => `wend${+!!o.bend}|${rim}`; return m;
}
/** His shadow bends as he does. */
export function shade(bend: Bend) { const m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }); m.onBeforeCompile = sh => { Object.assign(sh.uniforms, bend); sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\n${BEND}`).replace('#include <begin_vertex>', 'vec3 transformed = (boneOf(position) * vec4(position, 1.0)).xyz;'); }; m.customProgramCacheKey = () => 'wend-shade'; return m; }

/** Soft light in the air, laid over the picture; each belongs to a slot. */
export function glows(at: { x: number; y: number; z: number; s: number; c: number; a?: number; slot?: number; flat?: number }[], lit: { value: number[] }) {
  const g = new THREE.InstancedBufferGeometry(), P = new THREE.PlaneGeometry(2, 2), p: number[] = [], k: number[] = [], s: number[] = []; g.index = P.index; g.setAttribute('position', P.attributes.position); for (const o of at) { c.set(o.c); p.push(o.x, o.y, o.z, o.s); k.push(c.r, c.g, c.b, o.a ?? 0.4); s.push(o.slot ?? 0, o.flat ?? 1); }
  g.setAttribute('aP', new THREE.InstancedBufferAttribute(new Float32Array(p), 4)); g.setAttribute('aC', new THREE.InstancedBufferAttribute(new Float32Array(k), 4)); g.setAttribute('aS', new THREE.InstancedBufferAttribute(new Float32Array(s), 2)); g.instanceCount = at.length;
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uLit: lit }, vertexShader: `attribute vec4 aP, aC; attribute vec2 aS; uniform float uLit[${SLOTS}]; varying vec2 u; varying vec4 vC; void main(){ u = position.xy; vC = aC; vC.a *= uLit[int(aS.x + 0.5)]; vec4 m = modelViewMatrix * vec4(aP.xyz, 1.0); m.xy += position.xy * vec2(aP.w, aP.w * aS.y) * length(modelMatrix[0].xyz); gl_Position = projectionMatrix * m; }`, fragmentShader: 'varying vec2 u; varying vec4 vC; void main(){ float a = max(0.0, 1.0 - length(u)); gl_FragColor = vec4(vC.rgb * a * a * vC.a, 1.0); }' })); m.frustumCulled = false; m.renderOrder = 6; return m;
}

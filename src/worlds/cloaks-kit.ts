/** The Cloakroom at the Bottom: how its things are made. Shapes gathered into few meshes, and one material that draws velvet, wood, wallpaper and carpet by itself and knows of the lamps on the walls. Colours: cloaks-look.ts. */
import * as THREE from 'three';
/** What a surface is: plain, cloth with a nap, boards, wallpaper, carpet, panels, brass, and shelves full of things nobody has asked for yet. Whatever glows does so by the second number. */
export const PLAIN = 0, NAP = 1, PLANK = 2, PAPER = 3, CARPET = 4, PANEL = 5, BRASS = 6, LIT = 7, HOLES = 8;
export type V3 = [number, number, number];
const c = new THREE.Color(), a = new THREE.Vector3(), b = new THREE.Vector3(), n = new THREE.Vector3(), TAU = Math.PI * 2;
export class Kit {
  p: number[] = []; n: number[] = []; c: number[] = []; k: number[] = []; m = new THREE.Matrix4(); private s: THREE.Matrix4[] = [];
  push(x: number, y: number, z: number, ry = 0, s = 1) { this.s.push(this.m.clone()); this.m.multiply(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), new THREE.Vector3(s, s, s))); return this; }
  tilt(rx: number, rz: number) { this.m.multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, 0, rz))); return this; }
  pop() { this.m = this.s.pop()!; return this; }
  /** Four corners against the clock, seen from outside. The pattern runs from the first to the second, and from the first to the fourth. */
  quad(q: number[][], col: number, kind = 0, glow = 0, dark = 1, off = [0, 0]) {
    const v = q.map(e => new THREE.Vector3(e[0], e[1], e[2]).applyMatrix4(this.m)); n.crossVectors(a.subVectors(v[1], v[0]), b.subVectors(v[2], v[0])); if (n.lengthSq() < 1e-9) n.crossVectors(a.subVectors(v[2], v[0]), b.subVectors(v[3], v[0])); n.normalize(); c.set(col).multiplyScalar(dark);
    const w = v[0].distanceTo(v[1]), h = v[0].distanceTo(v[3]), w2 = v[3].distanceTo(v[2]), o = (w - w2) / 2, uv = [[0, 0], [w, 0], [w - o, h], [o, h]];
    for (const i of [0, 1, 2, 0, 2, 3]) { this.p.push(v[i].x, v[i].y, v[i].z); this.n.push(n.x, n.y, n.z); this.c.push(c.r, c.g, c.b); this.k.push(kind, glow, uv[i][0] + off[0], uv[i][1] + off[1]); }
  }
  /** x, y, z: middle of the foot. `top`: how much smaller above. */
  box(col: number, w: number, h: number, d: number, x: number, y: number, z: number, kind = 0, glow = 0, top = 1) {
    const X = w / 2, Z = d / 2, x1 = X * top, z1 = Z * top, B = [[x - X, y, z + Z], [x + X, y, z + Z], [x + X, y, z - Z], [x - X, y, z - Z]], T = [[x - x1, y + h, z + z1], [x + x1, y + h, z + z1], [x + x1, y + h, z - z1], [x - x1, y + h, z - z1]];
    for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; this.quad([B[i], B[j], T[j], T[i]], col, kind, glow); } this.quad(T, col, kind, glow); this.quad([B[3], B[2], B[1], B[0]], col, kind, glow);
  }
  /** Turned shape: radius and height pairs from below. */
  turn(col: number | ((j: number, i: number) => number), prof: number[][], x: number, y: number, z: number, seg = 12, kind = 0, glow = 0, sz = 1) {
    for (let j = 0; j + 1 < prof.length; j++) for (let i = 0; i < seg; i++) { const A = (i / seg) * TAU, B = ((i + 1) / seg) * TAU, [r0, y0] = prof[j], [r1, y1] = prof[j + 1], f = (A: number, r: number, h: number) => [x + Math.sin(A) * r, y + h, z + Math.cos(A) * r * sz]; this.quad([f(A, r0, y0), f(B, r0, y0), f(B, r1, y1), f(A, r1, y1)], typeof col === 'function' ? col(j, i) : col, kind, glow); }
  }
  ball(col: number, r: number, x: number, y: number, z: number, kind = 0, glow = 0, sy = 1, seg = 12) { const N = Math.max(5, Math.round(seg * 0.6)); this.turn(col, Array.from({ length: N + 1 }, (_, i) => { const t = (i / N - 0.5) * Math.PI; return [Math.max(0.001, Math.cos(t) * r), Math.sin(t) * r * sy]; }), x, y, z, seg, kind, glow); }
  /** A stick from one point to another. */
  beam(col: number, p: number[], q: number[], r0: number, r1 = r0, seg = 6, kind = 0, glow = 0) { this.rope(col, [p, q], t => r0 + (r1 - r0) * t, 1, seg, kind, glow); }
  /** A tube through points; its radius is a function of how far along. */
  rope(col: number, pts: number[][], r: number | ((t: number) => number), N = 12, seg = 6, kind = 0, glow = 0) {
    const cv = pts.length > 2 ? new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(p[0], p[1], p[2]))) : new THREE.LineCurve3(new THREE.Vector3(...(pts[0] as V3)), new THREE.Vector3(...(pts[1] as V3))), up = new THREE.Vector3(), t = new THREE.Vector3(), o = new THREE.Vector3(), e = new THREE.Vector3(); let was: number[][] | null = null;
    for (let i = 0; i <= N; i++) { const u = i / N, R = typeof r === 'number' ? r : r(u); cv.getPoint(u, o); cv.getTangent(u, t); up.set(0.13, 0, 1).cross(t).normalize(); if (up.lengthSq() < 0.5) up.set(1, 0, 0); e.crossVectors(t, up); const ring = Array.from({ length: seg }, (_, j) => { const A = (j / seg) * TAU; return [o.x + (up.x * Math.cos(A) + e.x * Math.sin(A)) * R, o.y + (up.y * Math.cos(A) + e.y * Math.sin(A)) * R, o.z + (up.z * Math.cos(A) + e.z * Math.sin(A)) * R]; }); if (was) for (let j = 0; j < seg; j++) { const l = (j + 1) % seg; this.quad([was[j], was[l], ring[l], ring[j]], col, kind, glow); } was = ring; }
  }
  /** A skin given by a function of 0..1, 0..1; seen from both sides unless `one`. */
  skin(f: (u: number, v: number) => number[], nu: number, nv: number, col: number | ((u: number, v: number) => number), kind = 0, glow = 0, one = false) {
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const u = i / nu, v = j / nv, u1 = (i + 1) / nu, v1 = (j + 1) / nv, q = [f(u, v), f(u1, v), f(u1, v1), f(u, v1)], k = typeof col === 'function' ? col((i + 0.5) / nu, (j + 0.5) / nv) : col; this.quad(q, k, kind, glow); if (!one) this.quad([q[1], q[0], q[3], q[2]], k, kind, glow); }
  }
  /** A flat outline in the plane z, with a thickness behind it. Corners against the clock; only for outlines without deep bays. */
  cut(col: number, pts: number[][], z: number, d = 0.2, kind = 0, glow = 0) { const mx = pts.reduce((s, p) => s + p[0], 0) / pts.length, my = pts.reduce((s, p) => s + p[1], 0) / pts.length; pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; this.quad([[mx, my, z], [p[0], p[1], z], [q[0], q[1], z], [q[0], q[1], z]], col, kind, glow); if (d) this.quad([[p[0], p[1], z], [p[0], p[1], z - d], [q[0], q[1], z - d], [q[0], q[1], z]], col, kind, glow, 0.8); }); }
  build(m: THREE.Material, cast = false) { const o = new THREE.Mesh(this.geometry(), m); o.castShadow = cast; o.receiveShadow = true; return o; }
  geometry() { const g = new THREE.BufferGeometry(); for (const [k, v, s] of [['position', this.p, 3], ['normal', this.n, 3], ['color', this.c, 3], ['aK', this.k, 4]] as const) g.setAttribute(k, new THREE.Float32BufferAttribute(v, s)); g.computeBoundingSphere(); this.p = []; this.n = []; this.c = []; this.k = []; return g; }
}
/** Where he is (x, y, how much his light shows of what hangs there), the lamps nearest to the picture (x, y, z, how far they shine), and the time: every material here knows them. */
export const LAMPS = 5, U = { uHim: { value: new THREE.Vector3() }, uLamp: { value: Array.from({ length: LAMPS }, () => new THREE.Vector4(0, -99, 0, 0)) }, uTime: { value: 0 } };
const COMMON = `
  uniform vec4 uLamp[${LAMPS}]; uniform vec3 uHim; varying vec4 vK; varying vec3 vWp; varying vec2 vTone;
  float hh(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float vv(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(hh(i), hh(i+vec2(1,0)), f.x), mix(hh(i+vec2(0,1)), hh(i+vec2(1,1)), f.x), f.y); }`;
const PAINT = `
  float kd = floor(vK.x + 0.5); vec2 q = vK.zw; float away = smoothstep(26.0, 60.0, vFogDepth), shiny = 0.0, nap = 0.0, star = 0.0;
  if (kd == 1.0) { nap = 1.0; float s = vv(q * vec2(7.0, 2.4)) * 0.6 + vv(q * 21.0) * 0.4; vec3 b = diffuseColor.rgb;
    float t = vTone.x; float pat = 0.0; if (t > 0.86) pat = smoothstep(0.62, 0.7, abs(fract(q.x * 2.2) - 0.5) * 2.0); else if (t > 0.72) pat = max(step(0.82, fract(q.x * 1.7)), step(0.82, fract(q.y * 1.7))) * 0.8; else if (t > 0.6) { vec2 d = fract(q * 2.4 + vec2(0.5 * mod(floor(q.y * 2.4), 2.0), 0.0)) - 0.5; pat = smoothstep(0.2, 0.14, length(d)); } else if (t > 0.48) pat = 0.5 * step(0.5, fract(q.x * 3.0 + abs(fract(q.y * 1.5) - 0.5) * 1.6));
    vec3 other = vTone.y > 0.5 ? b * 0.42 : mix(b, vec3(1.0, 0.74, 0.42), 0.42); diffuseColor.rgb = mix(b, other, pat * (1.0 - away)) * (0.74 + 0.42 * s); }
  else if (kd == 2.0) { float r = fract(q.x * 1.6); float g = vv(vec2(q.x * 14.0, q.y * 0.7 + floor(q.x * 1.6) * 7.0)); diffuseColor.rgb *= (0.62 + 0.4 * hh(vec2(floor(q.x * 1.6), 3.0)) + 0.24 * g) * mix(smoothstep(0.0, 0.05, r), 1.0, away); shiny = 0.45; }
  else if (kd == 3.0) { /* damask: a hook and a bow, over and over */ vec2 c = vec2(q.x / 1.1 + 0.5 * mod(floor(q.y / 1.3), 2.0), q.y / 1.3); vec2 t = (fract(c) - 0.5) * vec2(1.1, 1.3); float bow = smoothstep(0.03, 0.0, abs(length(vec2(abs(t.x) - 0.19, t.y - 0.06)) - 0.13)); float hook = smoothstep(0.03, 0.0, abs(length(t - vec2(0.0, 0.3)) - 0.09)) * step(-0.02, t.x + t.y - 0.22) + smoothstep(0.028, 0.0, abs(t.x)) * step(-0.36, t.y) * step(t.y, 0.22); diffuseColor.rgb = mix(diffuseColor.rgb * (0.86 + 0.14 * step(0.5, fract(q.x / 1.1))), vec3(1.0, 0.72, 0.42), min(1.0, bow + hook) * 0.34 * (1.0 - away)); }
  else if (kd == 4.0) { float e = min(q.y, 1.0 - q.y); vec2 d = abs(fract(vec2(q.x * 0.8, q.y * 2.0)) - 0.5); float g = smoothstep(0.07, 0.02, abs(e - 0.13)) + smoothstep(0.05, 0.0, abs(d.x + d.y - 0.32)) * step(0.2, e); diffuseColor.rgb = mix(diffuseColor.rgb * (0.8 + 0.3 * vv(q * vec2(16.0, 9.0))), vec3(1.0, 0.7, 0.28), min(1.0, g) * 0.6 * (1.0 - away)); nap = 0.4; }
  else if (kd == 5.0) { vec2 t = fract(q / vec2(1.5, 2.2)) - 0.5; float e = max(abs(t.x) * 1.5, abs(t.y) * 2.2 - 0.35); diffuseColor.rgb *= mix(mix(1.12, 0.78, smoothstep(0.52, 0.56, e)) * mix(1.0, 0.45, smoothstep(0.03, 0.0, abs(e - 0.55))), 0.85, away) * (0.8 + 0.3 * vv(q * vec2(13.0, 1.6))); shiny = 0.35; }
  else if (kd == 6.0) shiny = 0.95;
  else if (kd == 8.0) { /* folded blankets, hat boxes, hats, and here and there a button that still shines */
    vec2 c = q / vec2(1.7, 1.3), id = floor(c), t = fract(c); float e = min(min(t.x, 1.0 - t.x) * 1.7, min(t.y, 1.0 - t.y) * 1.3), a = hh(id), b = hh(id + 7.3); vec3 wood = diffuseColor.rgb; float x = (t.x - 0.5) * 1.7, y = t.y * 1.3 - 0.08, w = 0.0, sh = 1.0, n = b;
    if (a < 0.4) { float k = floor(y / 0.17), f = fract(y / 0.17) - 0.5; float half_ = 0.52 - 0.1 * hh(id + k); w = step(k, 1.5 + floor(b * 3.9)) * step(0.0, y) * smoothstep(0.03, -0.01, length(vec2(max(0.0, abs(x + 0.06 * (hh(id - k) - 0.5)) - half_ + 0.07), f * 0.17)) - 0.075); sh = 1.0 - 0.9 * abs(f + 0.1); n = hh(id + k * 1.7); }
    else if (a < 0.62) { w = smoothstep(0.015, -0.015, max(abs(x) - 0.42, abs(y - 0.3) - 0.3)); float lid = step(0.43, y); w = max(w, smoothstep(0.015, -0.015, max(abs(x) - 0.47, abs(y - 0.51) - 0.1))); sh = (0.55 + 0.45 * sqrt(max(0.0, 1.0 - x * x * 4.0))) * mix(0.78 + 0.22 * step(0.5, fract(x * 5.0)), 1.1, lid); }
    else if (a < 0.8) { w = max(smoothstep(0.02, -0.02, length(vec2(x * 0.42, y - 0.08)) - 0.2 + 1.2 * max(0.0, abs(y - 0.08) - 0.05)), smoothstep(0.02, -0.02, length(vec2(x, (y - 0.08) * 0.8)) - 0.33) * step(0.08, y)); sh = 0.6 + 0.6 * y + 0.5 * smoothstep(0.05, 0.03, abs(y - 0.17)); }
    vec3 thing = n < 0.25 ? vec3(0.42, 0.03, 0.10) : n < 0.45 ? vec3(0.02, 0.17, 0.20) : n < 0.62 ? vec3(0.16, 0.05, 0.30) : n < 0.8 ? vec3(0.45, 0.20, 0.04) : vec3(0.04, 0.17, 0.08);
    diffuseColor.rgb = mix(mix(wood * 0.13, thing * sh, w * (1.0 - 0.5 * away)), wood * (0.8 + 0.3 * vv(q * vec2(3.0, 14.0))), smoothstep(0.07, 0.05, e)); star = step(0.86, hh(id + 3.1)) * smoothstep(0.05, 0.0, length(vec2(x - 0.12, y - 0.16))); }`;
/** The lamps shine on what is near them, warm, a little round the corner; and cloth has a bloom along its edges where any light reaches it. */
const SHINE = `
  { vec3 nw = inverseTransformDirection(normal, viewMatrix), sum = vec3(0.0); for (int i = 0; i < ${LAMPS}; i++) { vec4 l = uLamp[i]; if (l.w < 0.1) continue; vec3 v = l.xyz - vWp; float d = length(v); float f = max(0.0, 1.0 - d / l.w); sum += vec3(1.0, 0.62, 0.3) * f * f * (1.0 + 0.16 * max(0.0, l.w - 9.0)) * (0.35 + 0.65 * max(0.0, dot(nw, v / max(d, 0.001)) * 0.7 + 0.3)); }
    sum = sum / (1.0 + 0.5 * max(sum.r, 0.0)); float him = max(0.0, 1.0 - length(vWp - vec3(uHim.xy + vec2(0.0, 0.7), 0.6)) / 9.0); vec3 lit = sum * 1.5 + vec3(1.0, 0.6, 0.28) * him * him * uHim.z * 0.5;
    float rim = pow(1.0 - clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0), 2.4); totalEmissiveRadiance += diffuseColor.rgb * lit * (1.0 + nap * rim * 2.2) + diffuseColor.rgb * nap * rim * vec3(0.10, 0.09, 0.16);
    totalEmissiveRadiance += vec3(1.0, 0.66, 0.24) * star * 0.8 + (kd == 8.0 ? diffuseColor.rgb * vec3(0.16, 0.13, 0.2) : vec3(0.0));
    if (vK.y > 0.0) totalEmissiveRadiance += vColor.rgb * vK.y; }`;
const paint = (sh: THREE.WebGLProgramParametersWithUniforms, common: string, vertex: string) => {
  Object.assign(sh.uniforms, U); sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\nattribute vec4 aK; varying vec4 vK; varying vec3 vWp; varying vec2 vTone; ${common}`).replace('#include <begin_vertex>', `#include <begin_vertex>\nvK = aK; vTone = vec2(0.0, 1.0);\n${vertex}`);
  sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>${COMMON}`).replace('#include <color_fragment>', `#include <color_fragment>${PAINT}`).replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(mix(roughnessFactor, 1.0, smoothstep(24.0, 34.0, vFogDepth)), 0.3, shiny);').replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>${SHINE}`);
};
/** Everything that stands. */
export function walls() { const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 }); m.onBeforeCompile = sh => paint(sh, '', '#ifdef USE_INSTANCING\nvWp = (modelMatrix * instanceMatrix * vec4(position, 1.0)).xyz; vTone = fract(instanceMatrix[3].xz * vec2(7.31, 3.77));\n#else\nvWp = (modelMatrix * vec4(position, 1.0)).xyz;\n#endif'); m.customProgramCacheKey = () => 'cloaks-walls'; return m; }
/** The coats: they breathe, and their sleeves lift a little after his light when he goes by, like weed. `aArm`: which arm (-1, 1; 0 none), how far down it (0 to 1), how much it swings. */
export function coats() {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92 });
  m.onBeforeCompile = sh => { paint(sh, 'attribute vec3 aArm; uniform vec3 uHim; uniform float uTime; vec3 turned(vec3 v, vec3 a, vec3 b){ vec3 c = cross(a, b); float d = dot(a, b); return v * d + cross(c, v) + c * dot(c, v) / (1.0 + d + 0.001); }', `
      vec3 o0 = instanceMatrix[3].xyz; float sz = length(instanceMatrix[0].xyz), ph = fract(sin(dot(vec2(o0.z, sz), vec2(12.9, 78.2))) * 437.5) * 6.283; vTone = vec2(fract(ph * 1.7), fract(ph * 3.1));
      if (abs(aArm.x) > 0.5) { vec3 S = vec3(aArm.x * 0.74, -0.14, 0.05), sw = (instanceMatrix * vec4(S, 1.0)).xyz; vec3 to = vec3(uHim.xy + vec2(0.0, 0.6), 0.9) - sw; float d = length(to.xy); float lift = smoothstep(7.0, 2.6, d) * smoothstep(-9.5, -1.0, sw.z) * 0.62 * uHim.z * (0.75 + 0.25 * sin(uTime * 0.8 + ph)); vec3 dl = normalize((to * mat3(instanceMatrix)) + vec3(0.0, 0.0, 0.4)), down = normalize(vec3(aArm.x * 0.13, -1.0, 0.03)), dir = normalize(mix(down, dl, lift * smoothstep(0.0, 0.6, aArm.y + 0.25)) + vec3(0.0001));
        vec3 H = S + down * 2.9 * aArm.y, off = transformed - H; transformed = S + dir * 2.9 * aArm.y + vec3(0.0, -0.45 * lift * sin(aArm.y * 3.14), 0.12 * lift) + turned(off, down, dir); }
      float w = aArm.z; transformed.x += w * w * 0.2 * sin(uTime * 0.7 + ph + position.y * 0.5); transformed.z += w * w * 0.16 * sin(uTime * 0.55 + ph * 2.0 + position.y * 0.6);
      vWp = (modelMatrix * instanceMatrix * vec4(transformed, 1.0)).xyz;`); };
  m.customProgramCacheKey = () => 'cloaks-coats'; return m;
}
export interface Glow { x: number; y: number; z: number; s: number; c: number; a?: number }
/** Soft light in the air, laid over the picture. The sea dims it. */
export function glows(at: Glow[]) {
  const g = new THREE.InstancedBufferGeometry(), P = new THREE.PlaneGeometry(2, 2); g.index = P.index; g.setAttribute('position', P.attributes.position); const p: number[] = [], k: number[] = []; for (const o of at) { c.set(o.c); p.push(o.x, o.y, o.z, o.s); k.push(c.r, c.g, c.b, o.a ?? 0.4); } g.setAttribute('aP', new THREE.InstancedBufferAttribute(new Float32Array(p), 4)); g.setAttribute('aC', new THREE.InstancedBufferAttribute(new Float32Array(k), 4)); g.instanceCount = at.length;
  const m = new THREE.Mesh(g, light('attribute vec4 aP, aC; varying vec2 u; varying vec4 vC;', 'u = position.xy; vC = aC; vec4 mvPosition = viewMatrix * vec4(aP.xyz, 1.0); mvPosition.xy += position.xy * aP.w;', 'varying vec2 u; varying vec4 vC;', 'float a = max(0.0, 1.0 - length(u)); gl_FragColor = vec4(vC.rgb * a * a * vC.a, 1.0);')); m.frustumCulled = false; m.renderOrder = 6; return m;
}
/** A shader for light that is laid over everything, and that knows of fog and sea. The vertex part must make `mvPosition`. */
export function light(vd: string, v: string, fd: string, f: string, uniforms: Record<string, THREE.IUniform> = {}, more: THREE.ShaderMaterialParameters = {}) {
  return new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: true, ...more, uniforms: Object.assign(THREE.UniformsUtils.clone(THREE.UniformsLib.fog), uniforms),
    vertexShader: `${vd}\n#include <fog_pars_vertex>\nvoid main(){ ${v}\ngl_Position = projectionMatrix * mvPosition;\n#include <fog_vertex>\n}`, fragmentShader: `${fd}\n#include <fog_pars_fragment>\nvoid main(){ ${f}\n#include <fog_fragment>\n}` });
}
/** The same thing in many places. */
export function many(g: THREE.BufferGeometry, m: THREE.Material, at: THREE.Matrix4[], cast = false) { const o = new THREE.InstancedMesh(g, m, Math.max(1, at.length)); at.forEach((q, i) => o.setMatrixAt(i, q)); o.count = at.length; o.computeBoundingSphere(); o.castShadow = cast; o.receiveShadow = true; return o; }
const E = new THREE.Euler(), Q = new THREE.Quaternion(), P0 = new THREE.Vector3(), S0 = new THREE.Vector3();
export const put = (x: number, y: number, z: number, ry = 0, s = 1, rz = 0, rx = 0, sy = s) => new THREE.Matrix4().compose(P0.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz)), S0.set(s, sy, s));
/** Rounds what is round: where several faces meet at a blunt angle they share their normal. */
export function soften(g: THREE.BufferGeometry, blunt = 0.45) {
  const p = g.attributes.position, n0 = g.attributes.normal, at = new Map<string, number[]>(); for (let i = 0; i < p.count; i++) { const k = `${p.getX(i).toFixed(3)},${p.getY(i).toFixed(3)},${p.getZ(i).toFixed(3)}`; (at.get(k) ?? at.set(k, []).get(k)!).push(i); }
  const out = new Float32Array(p.count * 3), v = new THREE.Vector3(), s = new THREE.Vector3(), w = new THREE.Vector3();
  for (const l of at.values()) for (const i of l) { v.fromBufferAttribute(n0, i); s.set(0, 0, 0); for (const j of l) { w.fromBufferAttribute(n0, j); if (w.dot(v) > blunt) s.add(w); } s.normalize(); out.set([s.x, s.y, s.z], i * 3); }
  g.setAttribute('normal', new THREE.BufferAttribute(out, 3)); return g;
}

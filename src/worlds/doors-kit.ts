/** The House with Too Many Front Doors: how its walls are made. Shapes gathered into few meshes, and one material that draws tiles, plaster, planks and panels by itself. The colours stand in doors-look.ts. */
import * as THREE from 'three';
export const PLAIN = 0, TILES = 1, GLASS = 2, PLASTER = 3, PAPER = 4, COBBLE = 5, PLANK = 6, GLAZE = 8, CLOTH = 9, STRIPES = 10;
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
  /** A window: its frame, its light, its bars. */
  win(x: number, y: number, z: number, w: number, h: number, light: number, glow = 1.9, frame = 0xffe8c8, bars = 0x4a2024) { const W = w / 2; if (frame >= 0) this.box(frame, w + 0.18, h + 0.18, 0.08, x, y - 0.09, z); this.quad([[x - W, y, z + 0.06], [x + W, y, z + 0.06], [x + W, y + h, z + 0.06], [x - W, y + h, z + 0.06]], light, GLASS, glow); if (bars >= 0) { this.box(bars, 0.05, h, 0.04, x, y, z + 0.07); this.box(bars, w, 0.05, 0.04, x, y + h * 0.55, z + 0.07); } }
  /** A lamp on a hook or a post: a small cage with light in it. */
  lamp(x: number, y: number, z: number, light: number, s = 1, cap = 0x2a2420) { this.turn(light, [[0.05, 0], [0.18, 0.08], [0.2, 0.34], [0.06, 0.46]].map(q => q.map(v => v * s)), x, y, z, 8, GLASS, 2.6); this.turn(cap, [[0.26, 0.4], [0.22, 0.46], [0.02, 0.66]].map(q => q.map(v => v * s)), x, y, z, 8); }
  build(m: THREE.Material, cast = false) { const o = new THREE.Mesh(this.geometry(), m); o.castShadow = cast; o.receiveShadow = true; return o; }
  geometry() { const g = new THREE.BufferGeometry(); for (const [k, v, s] of [['position', this.p, 3], ['normal', this.n, 3], ['color', this.c, 3], ['aK', this.k, 4]] as const) g.setAttribute(k, new THREE.Float32BufferAttribute(v, s)); g.computeBoundingSphere(); this.p = []; this.n = []; this.c = []; this.k = []; return g; }
}
/** What the front of the first hall does when he goes in: tile by tile it is gone, from his door on. x, y of the door, and how far it has come. */
export const GONE = { value: new THREE.Vector3(14, 1, 0) };
/** The walls. `front`: this one goes away with `GONE`. */
export function walls(front = false) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.66 });
  m.onBeforeCompile = sh => {
    if (front) sh.uniforms.uGone = GONE;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aK; varying vec4 vK; varying vec3 vWp;').replace('#include <color_vertex>', '#include <color_vertex>\n#ifdef USE_INSTANCING_COLOR\nif (abs(aK.x - 3.0) > 0.5) vColor.rgb = color.rgb; // only plaster takes the colour of its house\n#endif').replace('#include <begin_vertex>', `#include <begin_vertex>
      vK = aK; vec4 wp = vec4(position, 1.0);
      #ifdef USE_INSTANCING
        wp = instanceMatrix * wp;
      #endif
      vWp = (modelMatrix * wp).xyz;`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      varying vec4 vK; varying vec3 vWp; ${front ? 'uniform vec3 uGone;' : ''} float hh(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float vv(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(hh(i), hh(i+vec2(1,0)), f.x), mix(hh(i+vec2(0,1)), hh(i+vec2(1,1)), f.x), f.y); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      ${front ? 'vec2 gc = floor(vWp.xy * 1.6); float gone = uGone.z * 34.0 - length((gc + 0.5) / 1.6 - uGone.xy) - 2.5 * hh(gc); if (gone > 0.0 && uGone.z > 0.0) discard;' : ''}
      float kd = floor(vK.x + 0.5); vec2 q = vK.zw; float away = smoothstep(26.0, 70.0, vFogDepth); float shiny = 0.0;
      if (kd == 1.0) { vec2 s = vec2(0.42, 0.34); float row = floor(q.y / s.y); vec2 t = vec2(fract(q.x / s.x + 0.5 * mod(row, 2.0)) - 0.5, fract(q.y / s.y)); float id = hh(vec2(floor(q.x / s.x + 0.5 * mod(row, 2.0)), row));
        float e = t.y - 0.42 * (1.0 - sqrt(max(0.0, 1.0 - 3.6 * t.x * t.x))); vec3 g = diffuseColor.rgb * (0.72 + 0.55 * id) * mix(0.45, 1.0, smoothstep(0.0, 0.16, e)) * (1.12 - 0.35 * t.y); diffuseColor.rgb = mix(g, diffuseColor.rgb * 0.95, away); shiny = 0.75; }
      else if (kd == 8.0) { vec2 s = q * 2.0; vec2 t = fract(s) - 0.5; float id = hh(floor(s)); float r = smoothstep(0.5, 0.45, max(abs(t.x), abs(t.y))); float fl = smoothstep(0.05, 0.0, abs(length(t) - 0.26 - 0.06 * cos(atan(t.y, t.x) * 4.0))); diffuseColor.rgb = mix(mix(vec3(0.9, 0.8, 0.62), mix(diffuseColor.rgb * (0.5 + 0.5 * id), vec3(0.95, 0.85, 0.65), max(fl, step(0.8, id) * 0.5)), r), diffuseColor.rgb, away); shiny = 0.9; }
      else if (kd == 3.0) { float s = vv(q * 1.6 + vWp.xz) * 0.6 + vv(q * 6.0) * 0.4; diffuseColor.rgb *= 0.78 + 0.36 * s; diffuseColor.rgb *= 0.72 + 0.28 * smoothstep(0.0, 1.0, q.y); }
      else if (kd == 4.0) { /* wallpaper: broad stripes, and in every other one a row of small keys */ float w = q.x / 0.62, id = floor(w), f = fract(w) - 0.5; float band = mod(id, 2.0); vec2 t = vec2(f * 0.62, (fract(q.y / 0.8 + 0.25 * mod(id, 4.0)) - 0.5) * 0.8);
        float key = smoothstep(0.018, 0.0, abs(length(t - vec2(0.0, 0.10)) - 0.07)) + smoothstep(0.02, 0.008, abs(t.x)) * step(-0.17, t.y) * step(t.y, 0.03) + smoothstep(0.02, 0.008, abs(t.y + 0.14)) * step(0.0, t.x) * step(t.x, 0.07);
        diffuseColor.rgb *= mix(mix(0.8, 1.0, band), 0.9, away); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.0, 0.82, 0.5), min(1.0, key) * (1.0 - band) * 0.55 * (1.0 - away)); }
      else if (kd == 5.0) { vec2 s = floor(q / 1.2); float o = mod(s.x + s.y, 2.0); vec2 t = fract(q / 1.2) - 0.5; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.0, 0.30, 0.28), mix(o, 0.5, away) * 0.92) * (0.86 + 0.2 * hh(s)) * mix(1.0, smoothstep(0.5, 0.47, max(abs(t.x), abs(t.y))) * 0.4 + 0.6, 1.0 - away); /* no more: the light from behind would lie on it as one white blot */ shiny = 0.2; }
      else if (kd == 6.0) { float r = fract(q.x * 2.4); diffuseColor.rgb *= (0.7 + 0.5 * hh(vec2(floor(q.x * 2.4), 3.0))) * smoothstep(0.0, 0.08, r); }
      else if (kd == 9.0) { diffuseColor.rgb *= 0.8 + 0.3 * vv(q * vec2(9.0, 3.0)); }
      else if (kd == 10.0) { diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.95, 0.84, 0.62), smoothstep(0.46, 0.5, abs(fract(q.x * 3.1) - 0.5) * 2.0)); }`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(mix(roughnessFactor, 1.0, smoothstep(24.0, 34.0, vFogDepth)), 0.24, shiny);')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      ${front ? 'totalEmissiveRadiance += vec3(1.0, 0.7, 0.3) * 1.6 * smoothstep(-2.0, 0.0, gone) * step(0.001, uGone.z);' : ''}
      if (vK.y > 0.0) { vec3 lamp = vColor.rgb * vK.y; if (kd == 2.0) lamp *= 0.75 + 0.45 * vv(q * 3.0 + vWp.xy); totalEmissiveRadiance += lamp; }`);
  };
  m.customProgramCacheKey = () => `doors-walls${+front}`; return m;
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

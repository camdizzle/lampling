/** What Dear Night is built from: shapes gathered into one mesh, and one material that draws rock, planks, paper, moss and metal by itself, so that a whole stretch of land is one draw call. Worked out from the kit of the sheet of twelve (preview/sheet/kit.ts). */
import * as THREE from 'three';
import { U, noise } from '../art';

/** What a surface is made of. PAPER: `glow` below zero leaves the writing off. */
export const PLAIN = 0, ROCK = 1, PLANK = 2, PAPER = 3, MOSS = 4, METAL = 5, CLOTH = 6;
export type P3 = [number, number, number]; export type Tint = number | ((x: number, y: number, z: number, out: THREE.Color) => void);
const c = new THREE.Color(), a = new THREE.Vector3(), b = new THREE.Vector3(), n = new THREE.Vector3(), TAU = Math.PI * 2;
export const mixed = (p: number, q: number, k: number) => new THREE.Color(p).lerp(new THREE.Color(q), k).getHex();

export class Build {
  p: number[] = []; n: number[] = []; c: number[] = []; k: number[] = []; m = new THREE.Matrix4(); private s: THREE.Matrix4[] = [];
  /** How far whatever is made next moves in the wind. */ sway = 0; private e: number[] = [];
  push(x = 0, y = 0, z = 0, ry = 0, s: number | P3 = 1, rx = 0, rz = 0) { this.s.push(this.m.clone()); const v = typeof s === 'number' ? [s, s, s] : s; this.m.multiply(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), new THREE.Vector3(v[0], v[1], v[2]))); return this; }
  pop() { this.m = this.s.pop()!; return this; }
  private vert(v: THREE.Vector3, m: THREE.Vector3, col: Tint, kind: number, glow: number, u: number, w: number, dark = 1) { if (typeof col === 'function') col(v.x, v.y, v.z, c); else c.set(col); this.p.push(v.x, v.y, v.z); this.n.push(m.x, m.y, m.z); this.c.push(c.r * dark, c.g * dark, c.b * dark); this.k.push(kind, glow, u, w); this.e.push(this.sway); }
  /** Four corners against the clock, seen from outside. The pattern runs from the first to the second, and from the first to the fourth. */
  quad(q: ArrayLike<number>[], col: Tint, kind = 0, glow = 0, dark = 1, off = [0, 0]) {
    const v = q.map(e => new THREE.Vector3(e[0], e[1], e[2]).applyMatrix4(this.m)); n.crossVectors(a.subVectors(v[1], v[0]), b.subVectors(v[2], v[0])); if (n.lengthSq() < 1e-9) n.crossVectors(a.subVectors(v[2], v[0]), b.subVectors(v[3], v[0])); n.normalize(); if (this.m.determinant() < 0) n.negate(); const m = n.clone(), w = v[0].distanceTo(v[1]), h = v[0].distanceTo(v[3]), uv = [[0, 0], [w, 0], [w, h], [0, h]];
    for (const i of [0, 1, 2, 0, 2, 3]) this.vert(v[i], m, col, kind, glow, uv[i][0] + off[0], uv[i][1] + off[1], dark);
  }
  /** One blade of grass; its tip leans by dx, dz, and moves. */
  blade(x: number, y: number, z: number, h: number, w: number, dx: number, dz: number, col: number, tip = col) {
    const v = [new THREE.Vector3(x - w, y, z), new THREE.Vector3(x + w, y, z), new THREE.Vector3(x + dx, y + h, z + dz)]; n.set(0, 0.8, 0.6).transformDirection(this.m); const m = n.clone(), keep = this.sway; v.forEach((q, i) => { q.applyMatrix4(this.m); this.sway = i === 2 ? 0.05 + Math.abs(h) * 0.12 : 0; this.vert(q, m, i === 2 ? tip : col, 0, i === 2 ? 0.1 : 0, 0, 0, i === 2 ? 1 : 0.7); }); this.sway = keep;
  }
  /** x, y, z: middle of the foot. `top`: how much smaller above. Nobody ever sees a back. */
  box(col: Tint, w: number, h: number, d: number, x: number, y: number, z: number, kind = 0, glow = 0, top = 1) {
    const X = w / 2, Z = d / 2, x1 = X * top, z1 = Z * top, B = [[x - X, y, z + Z], [x + X, y, z + Z], [x + X, y, z - Z], [x - X, y, z - Z]], T = [[x - x1, y + h, z + z1], [x + x1, y + h, z + z1], [x + x1, y + h, z - z1], [x - x1, y + h, z - z1]];
    for (const i of [0, 1, 3]) { const j = (i + 1) % 4; this.quad([B[i], B[j], T[j], T[i]], col, kind, glow); } this.quad(T, col, kind, glow); this.quad([B[3], B[2], B[1], B[0]], col, kind, glow);
  }
  /** A skin given by a function of 0..1, 0..1, with round shading. The pattern runs in units, or as `uv` says. `wrap`: its left and right edge are one. */
  skin(f: (u: number, v: number) => ArrayLike<number>, nu: number, nv: number, col: Tint | ((u: number, v: number) => number), kind = 0, glow = 0, wrap = false, uv?: (u: number, v: number) => [number, number], byUV = false) {
    const P: THREE.Vector3[] = [], N: THREE.Vector3[] = [], W = nu + 1; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const q = f(i / nu, j / nv); P.push(new THREE.Vector3(q[0], q[1], q[2]).applyMatrix4(this.m)); N.push(new THREE.Vector3()); }
    const flip = this.m.determinant() < 0; for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const o = j * W + i; for (const [p, q, r] of [[o, o + 1, o + W + 1], [o, o + W + 1, o + W]]) { n.crossVectors(a.subVectors(P[q], P[p]), b.subVectors(P[r], P[p])); if (flip) n.negate(); N[p].add(n); N[q].add(n); N[r].add(n); } }
    if (wrap) for (let j = 0; j <= nv; j++) { const p = N[j * W], q = N[j * W + nu]; p.add(q); q.copy(p); } for (const m of N) if (m.lengthSq() < 1e-12) m.set(0, 1, 0); else m.normalize();
    const at = (o: number) => { const i = (o % W) / nu, j = Math.floor(o / W) / nv, t = uv ? uv(i, j) : [P[o].x + P[o].z * 0.7, P[o].y]; this.vert(P[o], N[o], byUV ? (col as (u: number, v: number) => number)(i, j) : (col as Tint), kind, glow, t[0], t[1]); }; for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const o = j * W + i, tri = [o, o + 1, o + W + 1, o, o + W + 1, o + W]; if (flip) tri.reverse(); tri.forEach(at); }
  }
  /** Turned shape: radius and height pairs from below. */
  turn(col: Tint, prof: number[][], x = 0, y = 0, z = 0, seg = 14, kind = 0, glow = 0, sz = 1) { const L = prof.length - 1; this.skin((u, v) => { const j = Math.min(L - 1, Math.floor(v * L + 1e-6)), t = v * L - j, r = prof[j][0] + (prof[j + 1][0] - prof[j][0]) * t, h = prof[j][1] + (prof[j + 1][1] - prof[j][1]) * t, A = u * TAU; return [x + Math.sin(A) * r, y + h, z + Math.cos(A) * r * sz]; }, seg, L, col, kind, glow, true); }
  ball(col: Tint, r: number, x: number, y: number, z: number, kind = 0, glow = 0, sy = 1, seg = 10, bumpy = 0) { const N = Math.max(4, Math.round(seg * 0.6)); this.skin((u, v) => { const t = (v - 0.5) * Math.PI, A = u * TAU, X = Math.sin(A) * Math.cos(t), Y = Math.sin(t), Z = Math.cos(A) * Math.cos(t), q = r * (1 + bumpy * (noise(X * 1.7 + x, Y * 1.7 + y, Z * 1.7) - 0.5)); return [x + X * q, y + Y * q * sy, z + Z * q]; }, seg, N, col, kind, glow, true); }
  /** A stick from one point to another. */
  beam(col: Tint, p: number[], q: number[], r0: number, r1 = r0, seg = 6, kind = 0, glow = 0) { this.rope(col, [p, q], t => r0 + (r1 - r0) * t, 1, seg, kind, glow); }
  /** A tube through points; its radius is a function of how far along. */
  rope(col: Tint, pts: number[][], r: number | ((t: number) => number), N = 12, seg = 6, kind = 0, glow = 0) {
    const cv = pts.length > 2 ? new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(p[0], p[1], p[2]))) : new THREE.LineCurve3(new THREE.Vector3(...(pts[0] as P3)), new THREE.Vector3(...(pts[1] as P3))), up = new THREE.Vector3(), t = new THREE.Vector3(), rows = Array.from({ length: N + 1 }, (_, i) => { const u = i / N, o = cv.getPoint(u), e = new THREE.Vector3(); cv.getTangent(u, t); up.set(0.13, 0, 1).cross(t).normalize(); if (up.lengthSq() < 0.5) up.set(1, 0, 0); e.crossVectors(t, up); return { o, x: up.clone(), e, R: typeof r === 'number' ? r : r(u) }; });
    this.skin((u, v) => { const q = rows[Math.round(v * N)], A = -u * TAU, X = Math.cos(A) * q.R, E = Math.sin(A) * q.R; return [q.o.x + q.x.x * X + q.e.x * E, q.o.y + q.x.y * X + q.e.y * E, q.o.z + q.x.z * X + q.e.z * E]; }, seg, N, col, kind, glow, true);
  }
  /** A flat outline in the plane z, with a thickness behind it. Only for outlines without deep bays. */
  cut(col: Tint, pts: number[][], z: number, d = 0.2, kind = 0, glow = 0) { if (pts.reduce((s, p, i) => { const q = pts[(i + 1) % pts.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) < 0) pts = [...pts].reverse(); const mx = pts.reduce((s, p) => s + p[0], 0) / pts.length, my = pts.reduce((s, p) => s + p[1], 0) / pts.length; pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; this.quad([[mx, my, z], [p[0], p[1], z], [q[0], q[1], z], [q[0], q[1], z]], col, kind, glow, 1, [p[0], p[1]]); if (d) this.quad([[p[0], p[1], z], [p[0], p[1], z - d], [q[0], q[1], z - d], [q[0], q[1], z]], col, kind, glow, 0.8); }); }
  geometry() { const g = new THREE.BufferGeometry(); for (const [k, v, s] of [['position', this.p, 3], ['normal', this.n, 3], ['color', this.c, 3], ['aK', this.k, 4], ['aE', this.e, 1]] as const) g.setAttribute(k, new THREE.Float32BufferAttribute(v, s)); this.p = this.n = this.c = this.k = this.e = []; g.computeBoundingSphere(); return g; }
  /** Cut across x into pieces about as wide as this: what is out of the picture, or out of the light, is not drawn. */
  pieces(mat: THREE.Material, wide: number, cast = true) {
    const at = new Map<number, number[]>(), group = new THREE.Group(), many = this.p.length / 9; for (let i = 0; i < many; i++) { const j = Math.floor((this.p[i * 9] + this.p[i * 9 + 3] + this.p[i * 9 + 6]) / 3 / wide), l = at.get(j); if (l) l.push(i); else at.set(j, [i]); }
    const all = [['p', 3], ['n', 3], ['c', 3], ['k', 4], ['e', 1]] as const; for (const l of at.values()) { const o = new Build(); for (const [k, w] of all) { const from = this[k], to = o[k]; for (const i of l) for (let j = i * w * 3; j < (i + 1) * w * 3; j++) to.push(from[j]); } const m = o.mesh(mat, cast); m.matrixAutoUpdate = false; group.add(m); }
    this.p = this.n = this.c = this.k = this.e = []; return group;
  }
  mesh(mat: THREE.Material, cast = true, receive = true) { const m = new THREE.Mesh(this.geometry(), mat); m.castShadow = cast; m.receiveShadow = receive; return m; }
}

/** The one material of the land. Works with instances too. */
export function landMat(o: THREE.MeshStandardMaterialParameters = {}) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, ...o });
  m.onBeforeCompile = sh => {
    sh.uniforms.uTime = U.uTime;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aK; attribute float aE; varying vec4 vK; varying vec3 vWq; varying vec3 vNw; uniform float uTime;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
      vK = aK; { vec4 q = vec4(position, 1.0); vec3 nw = normal;
      #ifdef USE_INSTANCING
        q = instanceMatrix * q; nw = mat3(instanceMatrix) * nw;
      #endif
      vWq = (modelMatrix * q).xyz; vNw = normalize(nw); if (aE > 0.0) transformed += aE * vec3(sin(uTime * 1.4 + vWq.x * 0.6 + vWq.z * 0.5) + 0.4 * sin(uTime * 3.3 + vWq.x * 1.7), 0.15 * sin(uTime * 1.9 + vWq.x), 0.35 * cos(uTime * 1.1 + vWq.z)); }`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      varying vec4 vK; varying vec3 vWq; varying vec3 vNw; float hh(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float vv(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(hh(i), hh(i+vec2(1,0)), f.x), mix(hh(i+vec2(0,1)), hh(i+vec2(1,1)), f.x), f.y); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      float kd = floor(vK.x + 0.5); vec2 q = vK.zw; float away = smoothstep(30.0, 90.0, vFogDepth), shiny = 0.0, metal = 0.0, add = 0.0;
      if (kd == 1.0) {
        // Rock, laid down in sheets like old paper; moss where it is flat.
        vec2 g = vec2(vWq.x + vWq.z * 0.85, vWq.y); float w = g.y + 1.5 * vv(g * vec2(0.13, 0.10)) + 0.42 * vv(g * vec2(0.45, 0.6)) + 0.10 * vv(g * 2.1), s = mix(2.3, 1.0, away), lay = floor(w * s), f = fract(w * s), id = hh(vec2(lay, 5.0)), up = vNw.y;
        vec3 d = diffuseColor.rgb; d *= 0.70 + 0.55 * id; d = mix(d, vec3(0.36, 0.40, 0.66), step(0.86, id) * 0.55); d *= mix(0.52, 1.0, smoothstep(0.0, 0.16, f)) * (0.84 + 0.34 * vv(g * vec2(1.3, 5.0) + lay)); d += vec3(0.10, 0.16, 0.22) * smoothstep(0.80, 0.97, f) * (0.35 + 0.65 * vv(vec2(g.x * 0.8, lay)));
        float cr = vv(vec2(g.x * 0.55 + lay * 3.7 + 0.15 * f, lay * 1.3)); d *= mix(0.74, 1.0, max(step(0.42, id), smoothstep(0.0, 0.03, abs(cr - 0.5))));
        vec2 t = vWq.xz * vec2(1.0, 1.3); float ms = vv(t * 0.7 + 3.0) * 0.6 + vv(t * 2.6) * 0.28 + vv(t * 8.0) * 0.12; vec3 stone = diffuseColor.rgb * (1.15 + 0.5 * vv(t * 1.9)) ; vec3 moss = mix(vec3(0.045, 0.21, 0.22), vec3(0.13, 0.46, 0.40), smoothstep(0.3, 0.8, vv(t * 5.0) * 0.5 + ms * 0.5)); 
        float flat1 = smoothstep(0.55, 0.85, up); d = mix(d, mix(stone, moss, smoothstep(0.36, 0.52, ms)), flat1); diffuseColor.rgb = mix(d, diffuseColor.rgb, away * 0.45); }
      else if (kd == 2.0) { float w = 0.36, r = q.y / w, row = floor(r), f = fract(r); diffuseColor.rgb *= mix((0.78 + 0.38 * hh(vec2(row, 3.0))) * (0.90 + 0.18 * vv(q * vec2(1.4, 18.0))) * mix(0.5, 1.0, smoothstep(0.0, 0.10, min(f, 1.0 - f))), 1.0, away * 0.8); }
      else if (kd == 3.0) { diffuseColor.rgb *= 0.9 + 0.14 * vv(q * 9.0); if (vK.y >= 0.0) { float r = q.y * 6.0, row = floor(r), f = fract(r) - 0.5 + 0.22 * sin(q.x * 31.0 + row * 9.0) * vv(vec2(q.x * 9.0, row)); float word = smoothstep(0.30, 0.36, vv(vec2(q.x * 5.0, row * 7.0))); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.05, 0.08, 0.24), smoothstep(0.16, 0.06, abs(f)) * word * 0.65); } }
      else if (kd == 4.0) { vec2 g = vWq.xz + vWq.y * vec2(0.3, 0.6); float s = vv(g * 1.6) * 0.5 + vv(g * 6.0) * 0.5; diffuseColor.rgb *= 0.62 + 0.8 * s; }
      else if (kd == 5.0) { metal = 0.6; shiny = 0.6; }
      else if (kd == 6.0) { diffuseColor.rgb *= 0.84 + 0.26 * vv(q * vec2(20.0, 5.0)); }`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, 0.28, shiny);').replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor = max(metalnessFactor, metal);')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += vColor.rgb * max(0.0, vK.y);');
  };
  m.customProgramCacheKey = () => 'letters-land'; return m;
}
/** Whether something at x, z, about r wide, can be in this camera's picture. */
export const seenBy = (cam: THREE.PerspectiveCamera) => (x: number, z: number, r: number) => Math.abs(x - cam.position.x) < (cam.position.z - z) * Math.tan((cam.fov * Math.PI) / 360) * cam.aspect * 1.04 + r;

/** Soft light in the air, laid over the picture, all in one call; each may be moved and changed every frame. */
export class Glows {
  mesh: THREE.Mesh; private p: THREE.InstancedBufferAttribute; private k: THREE.InstancedBufferAttribute; private g = new THREE.InstancedBufferGeometry(); private n = 0;
  constructor(max: number) {
    const P = new THREE.PlaneGeometry(2, 2); this.g.index = P.index; this.g.setAttribute('position', P.attributes.position); this.p = new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4); this.k = new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4); this.p.setUsage(THREE.DynamicDrawUsage); this.k.setUsage(THREE.DynamicDrawUsage); this.g.setAttribute('aP', this.p); this.g.setAttribute('aC', this.k); this.g.instanceCount = 0;
    this.mesh = new THREE.Mesh(this.g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: true, blending: THREE.AdditiveBlending, uniforms: { ...THREE.UniformsLib.fog },
      vertexShader: `attribute vec4 aP, aC; varying vec2 vQ; varying vec4 vC;\n#include <fog_pars_vertex>\nvoid main(){ vQ = position.xy; vC = aC; vec4 mvPosition = modelViewMatrix * vec4(aP.xyz, 1.0); mvPosition.xy += position.xy * aP.w; gl_Position = projectionMatrix * mvPosition;\n#include <fog_vertex>\n}`,
      fragmentShader: `varying vec2 vQ; varying vec4 vC;\n#include <fog_pars_fragment>\nvoid main(){ float a = max(0.0, 1.0 - length(vQ)); gl_FragColor = vec4(vC.rgb * a * a * vC.a, 1.0);\n#include <fog_fragment>\n}` })); this.mesh.frustumCulled = false; this.mesh.renderOrder = 6;
  }
  start() { this.n = 0; }
  add(x: number, y: number, z: number, s: number, col: THREE.Color, k: number) { if (this.n * 4 >= this.p.array.length) return; this.p.setXYZW(this.n, x, y, z, s); this.k.setXYZW(this.n++, col.r, col.g, col.b, k); }
  end() { this.g.instanceCount = this.n; this.p.needsUpdate = this.k.needsUpdate = true; this.mesh.visible = this.n > 0; }
}

/** Building blocks of the Drowned Glasshouse: water-aware materials, dressed stone, ironwork, fronds. */
import * as THREE from 'three';
import { U, LIFE_GLSL, noise } from '../art';
import { level } from '../level';
import { C, Chunks, Glows, HAZE, Mesher, V, clamp, h1, lerp, sceneMat, type ColFn, type SceneMatOpts } from '../scenery-kit';

export interface Bags { stone: Chunks; iron: Chunks; flora: Chunks; leaf: Chunks; glow: Chunks; glows: Glows; glass: Pane[]; }
export interface Pane { x: number; y: number; z: number; w: number; h: number; tint: number; seed: number }

/** Every pool as (x, y, w, h); unused slots are empty. */
export const POOLS = { value: Array.from({ length: 8 }, () => new THREE.Vector4()) };
export function readPools() { POOLS.value.forEach((v, i) => { const w = level.waters[i]; if (w) v.set(w.x, w.y, w.w, w.h); else v.set(0, -999, 0, 0); }); }

export const NOISE = /* glsl */ `
float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(h21(i), h21(i+vec2(1,0)), f.x), mix(h21(i+vec2(0,1)), h21(i+vec2(1,1)), f.x), f.y); }
float fbm(vec2 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 4; i++) { s += a * vn(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p + 3.1; a *= 0.5; } return s; }`;
/** A net of light, 0..1. */
export const CAUSTIC = /* glsl */ `
float caustic(vec2 uv, float t){ vec2 p = mod(uv * 6.2831853, 6.2831853) - 250.0, i = p; float c = 1.0;
  for (int n = 0; n < 3; n++) { float q = t * (1.0 - 3.5 / float(n + 1)); i = p + vec2(cos(q - i.x) + sin(q + i.y), sin(q - i.y) + cos(q + i.x)); c += 1.0 / length(vec2(p.x / (sin(i.x + q) / 0.005), p.y / (cos(i.y + q) / 0.005))); }
  c = 1.17 - pow(c / 3.0, 1.4); return clamp(pow(abs(c), 8.0), 0.0, 1.0); }`;
export const TAIL = `\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n`;
export const base = () => ({ uTime: U.uTime, uDawn: U.uDawn, uLife: U.uLife, uHor: HAZE, uHero: U.uHero });
export { LIFE_GLSL };

export interface GlassMatOpts extends SceneMatOpts { /** Hazy distance: 0 near, 1 far. */ deep?: number }
/** The orchard's living material, plus: it darkens and catches light nets under water, and it fades into green-gold air. */
export function mat(p: THREE.MeshStandardMaterialParameters, o: GlassMatOpts = {}) {
  const { deep = 0, ...rest } = o, m = sceneMat(p, rest), prev = m.onBeforeCompile;
  m.onBeforeCompile = (sh, r) => {
    prev.call(m, sh, r); sh.uniforms.uPools = POOLS; sh.uniforms.uHaze2 = HAZE; sh.uniforms.uTime = U.uTime;
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nuniform vec4 uPools[8]; uniform vec3 uHaze2; uniform float uTime; ${CAUSTIC}`)
      .replace('#include <opaque_fragment>', /* glsl */ `
        ${deep ? '' : `for (int i = 0; i < 8; i++) { vec4 w = uPools[i]; float d = w.y + w.w - vWP.y;
          if (d > -0.05 && vWP.z < 1.75 && vWP.y > w.y - 0.12 && vWP.x > w.x - 0.03 && vWP.x < w.x + w.z + 0.03) {
            vec3 wn = inverseTransformDirection(normal, viewMatrix); float up = clamp(wn.y * 0.7 + 0.45, 0.1, 1.0), k = exp(-max(d, 0.0) * 0.085);
            vec3 tint = mix(vec3(0.42, 0.62, 0.95), vec3(0.42, 1.02, 0.86), gLife) * (0.5 + 0.5 * k);
            outgoingLight = outgoingLight * tint + diffuseColor.rgb * mix(vec3(0.02, 0.035, 0.07), vec3(0.02, 0.11, 0.10), gLife);
            vec2 q = abs(wn.y) > 0.6 ? vWP.xz * vec2(1.0, 1.3) : vec2(vWP.x + vWP.z * 0.6, vWP.y * 0.7);
            outgoingLight += (0.35 + diffuseColor.rgb) * caustic(q * 0.17, uTime * 0.55 + 3.0) * up * k * mix(vec3(0.10, 0.17, 0.30), vec3(0.55, 0.85, 0.50), gLife);
            break; } }`}
        outgoingLight = mix(outgoingLight, outgoingLight * vec3(0.42, 0.62, 0.68) + mix(vec3(0.004, 0.020, 0.032), vec3(0.10, 0.11, 0.05), uDawn), smoothstep(-3.6, -9.0, vWP.z) * mix(0.85, 0.45, uDawn));
        #include <opaque_fragment>
        ${deep ? `gl_FragColor.rgb = mix(gl_FragColor.rgb, mix(vec3(0.035, 0.125, 0.135), vec3(0.34, 0.42, 0.32), uDawn), ${deep.toFixed(2)} * smoothstep(24.0, 105.0, vViewPosition.z) + ${(deep * 0.32).toFixed(2)});` : ''}`);
  };
  const key = 'glasshouse' + JSON.stringify(o); m.customProgramCacheKey = () => key; return m;
}

// ---------------------------------------------------------------- geometry
const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = V(1, 1, 1), E = new THREE.Euler();
export const at = (x: number, y: number, z: number, sx = 1, sy = sx, sz = sx, rx = 0, ry = 0, rz = 0) => M4.compose(V(x, y, z), Q.setFromEuler(E.set(rx, ry, rz, 'YXZ')), S.set(sx, sy, sz)).clone();
const q0 = new THREE.Color();
/** Flat four-sided face, corners anticlockwise seen from its front. */
export function quad(m: Mesher, a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3, d: THREE.Vector3, col: THREE.Color, col2 = col, sway = 0) {
  const n = V(0, 0, 0).crossVectors(V(0, 0, 0).subVectors(b, a), V(0, 0, 0).subVectors(d, a)).normalize();
  for (const [p, k] of [[a, col], [b, col], [c, col2], [a, col], [c, col2], [d, col2]] as const) m.vert(p.x, p.y, p.z, n.x, n.y, n.z, k, sway);
}
/** Block with softened front edges; its back is left open because nothing sees it. */
export function brick(m: Mesher, x0: number, x1: number, y0: number, y1: number, zB: number, zF: number, e: number, col: THREE.Color, lit = 1.16, dim = 0.72) {
  const p = (x: number, y: number, z: number) => V(x, y, z), hi = q0.copy(col).multiplyScalar(lit).clone(), lo = q0.copy(col).multiplyScalar(dim).clone();
  quad(m, p(x0 + e, y0 + e, zF), p(x1 - e, y0 + e, zF), p(x1 - e, y1 - e, zF), p(x0 + e, y1 - e, zF), col);
  quad(m, p(x0 + e, y1 - e, zF), p(x1 - e, y1 - e, zF), p(x1, y1, zF - e), p(x0, y1, zF - e), hi); quad(m, p(x0, y0, zF - e), p(x1, y0, zF - e), p(x1 - e, y0 + e, zF), p(x0 + e, y0 + e, zF), lo);
  quad(m, p(x1 - e, y0 + e, zF), p(x1, y0, zF - e), p(x1, y1, zF - e), p(x1 - e, y1 - e, zF), col); quad(m, p(x0, y0, zF - e), p(x0 + e, y0 + e, zF), p(x0 + e, y1 - e, zF), p(x0, y1, zF - e), col);
  quad(m, p(x0, y1, zF - e), p(x1, y1, zF - e), p(x1, y1, zB), p(x0, y1, zB), hi); quad(m, p(x0, y0, zB), p(x1, y0, zB), p(x1, y0, zF - e), p(x0, y0, zF - e), lo);
  quad(m, p(x1, y0, zF - e), p(x1, y0, zB), p(x1, y1, zB), p(x1, y1, zF - e), col); quad(m, p(x0, y0, zB), p(x0, y0, zF - e), p(x0, y1, zF - e), p(x0, y1, zB), col);
}
/** Square bar between two points (cheap iron). */
export function bar(m: Mesher, a: THREE.Vector3, b: THREE.Vector3, r: number, col: THREE.ColorRepresentation | ColFn, sides = 4) {
  const d = V(0, 0, 0).subVectors(b, a), l = d.length(), g = new THREE.CylinderGeometry(r, r, l, sides, 1, true); if (sides === 4) g.rotateY(Math.PI / 4);
  Q.setFromUnitVectors(V(0, 1, 0), d.normalize()); g.applyMatrix4(M4.compose(V((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2), Q, S.set(1, 1, 1))); m.add(g, col);
}
export function pipe(m: Mesher, pts: THREE.Vector3[], r: number, col: THREE.ColorRepresentation | ColFn, seg = pts.length * 6, sides = 8, closed = false) { m.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, closed, 'catmullrom', 0.3), seg, r, sides, closed), col); }
export const ring = (m: Mesher, x: number, y: number, z: number, R: number, r: number, col: THREE.ColorRepresentation | ColFn, seg = 16, arc = Math.PI * 2, rz = 0) => m.add(new THREE.TorusGeometry(R, r, R < 0.35 ? 3 : 4, Math.min(seg, 18), arc), col, at(x, y, z, 1, 1, 1, 0, 0, rz));

// ---------------------------------------------------------------- colours
export const IRON = C(0x2f6f66), IRON_D = C(0x1c4a4a), BRASS = C(0xc9974a), BRASS_D = C(0x8a5f2c), MOSS = C(0x3f8f45), MOSSL = C(0x8fce4e), DEEP = C(0x16363f);
const STONES = [0xbfae8a, 0xb3a486, 0xcbb890, 0xa7a288, 0xb99c7c, 0x9c9c86].map(C), TILE = [0xe9dcb6, 0x4f9c8c, 0xdccda4, 0x3f8580, 0xd98a68].map(C);
export const ironCol: ColFn = (x, y, z, o) => { const n = noise(x * 2.1, y * 2.1, z * 2.1); o.copy(IRON_D).lerp(IRON, 0.3 + n * 0.9); if (n > 0.66) o.lerp(C(0x7ab59a), (n - 0.66) * 1.6); };
export const brassCol: ColFn = (x, y, z, o) => { const n = noise(x * 3.1, y * 3.1, z * 3.1); o.copy(BRASS_D).lerp(BRASS, 0.25 + n); if (n < 0.33) o.lerp(C(0x4f9c86), (0.33 - n) * 2.2); };

// ---------------------------------------------------------------- the ground: dressed stone or iron staging, tops exactly level
export const FRONT = 2, BACK = -3.5;
export interface Face { x0: number; x1: number; y0: number; y1: number }
const mossAt = (x: number, z: number) => noise(x * 0.42, 3, z * 0.7) * 0.65 + noise(x * 1.7, 8, z * 1.9) * 0.4;
/** The walked-on surface: small floor tiles, some lost under moss. */
export function tiles(m: Mesher, x0: number, x1: number, top: number, green = 1, zF = FRONT, zB = BACK) {
  const n = Math.max(1, Math.round((x1 - x0) / 0.5)), w = (x1 - x0) / n, nz = Math.round((zF - zB) / 0.55), d = (zF - zB) / nz, c = new THREE.Color(), up: [number, number][] = [[0, 1], [1, 1], [1, 0], [0, 1], [1, 0], [0, 0]];
  for (let i = 0; i < n; i++) for (let j = 0; j < nz; j++) {
    const id = h1(i * 3.3 + j * 17.7 + x0), k = (i + j) % 2 ? 1 : 0, X = x0 + i * w, Z = zB + j * d, g = 0.022;
    for (const [a, b] of up) { const x = X + (a ? w - g : g), z = Z + (b ? d - g : g), mo = clamp((mossAt(x, z) - 0.42) * 4.5 * green, 0, 1); c.copy(TILE[(k ? 1 : 0) + (id > 0.62 ? 2 : 0)]); if (id > 0.955) c.copy(TILE[4]); c.multiplyScalar(0.82 + 0.25 * h1(id * 91)); c.lerp(q0.copy(MOSS).lerp(MOSSL, noise(x * 2.3, z * 2.3)), mo * 0.95); m.vert(x, top, z, 0, 1, 0, c); }
  }
  // Grout, a hair below.
  c.copy(MOSS).multiplyScalar(0.45); quad(m, V(x0, top - 0.015, zF), V(x1, top - 0.015, zF), V(x1, top - 0.015, zB), V(x0, top - 0.015, zB), c);
}
/** Niches cut in a face; returned so that others can furnish them. */
export function niches(f: Face, seed: number): { x: number; y: number; w: number; h: number; lit: boolean }[] {
  const w = f.x1 - f.x0, h = f.y1 - f.y0; if (w < 4.6 || h < 3.4) return []; const n = Math.floor(w / 4.4), out = [];
  // Tall faces carry a second, lower arcade between the first.
  for (let r = 0; r < (h > 6.6 ? 2 : 1); r++) for (let i = 0; i < n + (r && n > 1 ? 1 : 0); i++) { const H = r ? 1.9 : Math.min(2.7, h - 1.3), x = f.x0 + ((i + (r && n > 1 ? 0 : 0.5)) / n) * w; if (r && n > 1 && (i === 0 || i === n)) continue; out.push({ x, y: f.y1 - 0.75 - H - r * 3.35, w: r ? 1.5 : 1.9, h: H, lit: h1(i * 3.7 + seed + r * 5.3) > (r ? 0.55 : 0.4) }); }
  return out;
}
export function stoneBlock(b: Bags, f: Face, seed: number, wetTop: boolean) {
  const { x0, x1, y0, y1 } = f, m = b.stone.at((x0 + x1) / 2), ns = niches({ ...f, y1: y1 - 0.3 }, seed), c = new THREE.Color(), body = y1 - 0.34;
  tiles(m, x0, x1, y1, wetTop ? 0.75 : 1.05);
  // Coping: long stones with a rounded nose. The top edge stays at the walking height.
  for (let x = x0, i = 0; x < x1 - 0.01; i++) { let e = Math.min(x1, x + 1.3 + h1(i * 5.1 + seed) * 0.9); if (x1 - e < 0.6) e = x1; c.copy(STONES[Math.floor(h1(i + seed) * 6)]).lerp(C(0xe6d8b2), 0.35).multiplyScalar(0.92 + 0.16 * h1(i * 9 + seed)); const mo = clamp((mossAt((x + e) / 2, 2) - 0.45) * 3, 0, 0.8); c.lerp(MOSS, mo);
    brick(m, x + 0.012, e - 0.012, body, y1 - 0.004, FRONT - 0.4, FRONT + 0.1, 0.075, c, 1.2); x = e; }
  const hole = (a: number, e: number, p: number, q: number) => ns.some(n => e > n.x - n.w / 2 && a < n.x + n.w / 2 && q > n.y && p < n.y + n.h);
  // Courses of ashlar.
  let y = body, row = 0;
  while (y > y0 + 0.02) { let t = 0.4 + h1(row * 4.9 + seed) * 0.22; if (y - t < y0 + 0.24) t = y - y0; const off = (row % 2) * 0.6 + h1(row + seed) * 0.4;
    for (let x = x0 - off, i = 0; x < x1; i++) { const L = 0.62 + h1(i * 7.1 + row * 3.3 + seed) * 0.62; let a = Math.max(x0, x), e = Math.min(x1, x + L); x += L; if (x1 - e < 0.35) { e = x1; x = x1; } if (e - a < 0.05) continue;
      if (hole(a, e, y - t, y)) { for (const n of ns) { const l = n.x - n.w / 2, r = n.x + n.w / 2; if (a < l && e > l && y > n.y && y - t < n.y + n.h) e = l; else if (e > r && a < r && y > n.y && y - t < n.y + n.h) a = r; } if (e - a < 0.12 || hole(a + 0.01, e - 0.01, y - t, y)) continue; }
      const id = h1(i * 13.1 + row * 7.7 + seed), dn = (y1 - y) / 9; c.copy(STONES[Math.floor(id * 6)]).multiplyScalar(0.8 + 0.3 * h1(id * 77)).lerp(C(0xc98f62), h1(id * 53) > 0.86 ? 0.35 : 0); c.lerp(MOSS, clamp((noise(a * 0.5 + seed, y * 0.6, 4) - 0.55) * 1.6 + 0.12 * (1 - Math.min(1, dn * 4)), 0, 0.42)); c.lerp(DEEP, clamp(dn, 0, 1) * 0.72);
      const out = (h1(id * 31) - 0.5) * 0.1; brick(m, a + 0.012, e - 0.012, y - t + 0.012, y - 0.012, FRONT - 0.5, FRONT - 0.04 + out, 0.06, c, 1.08, 0.86); }
    y -= t; row++; }
  // Mortar behind the stones, and plain ends.
  for (const x of [x0 + 0.04, x1 - 0.04]) quad(m, V(x, y0, BACK), V(x, y0, FRONT - 0.3), V(x, body, FRONT - 0.3), V(x, body, BACK), c.copy(DEEP).multiplyScalar(0.7));
  c.copy(DEEP).multiplyScalar(0.7); if (!ns.length) quad(m, V(x0, y0, FRONT - 0.16), V(x1, y0, FRONT - 0.16), V(x1, body, FRONT - 0.16), V(x0, body, FRONT - 0.16), c);
  for (const s of [0, 1]) { const x = s ? x1 : x0; for (let yy = body, r = 0; yy > y0 + 0.02; r++) { const t = Math.min(0.62, yy - y0); for (let z = BACK, k = 0; z < FRONT - 0.42; k++) { const e = Math.min(FRONT - 0.4, z + 1 + h1(k + r * 3) * 0.5), id = h1(k * 3.1 + r * 5.3 + seed); c.copy(STONES[Math.floor(id * 6)]).multiplyScalar(0.72 + 0.25 * id).lerp(MOSS, clamp((noise(yy, z, seed) - 0.4) * 1.6, 0, 0.6)).lerp(DEEP, clamp((y1 - yy) / 10, 0, 0.7)); const dx = s ? -0.0 : 0.0, A = V(x + dx, yy - t + 0.02, z + 0.02), B = V(x + dx, yy - t + 0.02, e - 0.02), D = V(x + dx, yy - 0.02, e - 0.02), F = V(x + dx, yy - 0.02, z + 0.02); if (s) quad(m, B, A, F, D, c); else quad(m, A, B, D, F, c); z = e; } yy -= t; }
    quad(m, ...(s ? [V(x, body, FRONT - 0.3), V(x, body, BACK), V(x, y1 - 0.005, BACK), V(x, y1 - 0.005, FRONT - 0.3)] : [V(x, body, BACK), V(x, body, FRONT - 0.3), V(x, y1 - 0.005, FRONT - 0.3), V(x, y1 - 0.005, BACK)]) as [THREE.Vector3, THREE.Vector3, THREE.Vector3, THREE.Vector3], c.copy(STONES[2]).multiplyScalar(0.85)); }
  c.copy(DEEP).multiplyScalar(0.8); quad(m, V(x0, y0, BACK), V(x1, y0, BACK), V(x1, y0, FRONT - 0.1), V(x0, y0, FRONT - 0.1), c);
  for (const n of ns) niche(b, m, n, seed);
}
function niche(b: Bags, m: Mesher, n: { x: number; y: number; w: number; h: number; lit: boolean }, seed: number) {
  const r = n.w / 2, cy = n.y + n.h - r, c = new THREE.Color(), zB = FRONT - 0.62, N = 14, pt = (i: number, R: number, z: number) => { const a = Math.PI - (i / N) * Math.PI; return V(n.x + Math.cos(a) * R, cy + Math.sin(a) * R, z); };
  // Corners above the arch, voussoirs round it, and a sill.
  const top = n.y + n.h; for (let i = 0; i < N; i++) { const p = pt(i, r, FRONT - 0.15), q = pt(i + 1, r, FRONT - 0.15); quad(m, p, q, V(q.x, top + 0.64, q.z), V(p.x, top + 0.64, p.z), c.copy(STONES[3]).multiplyScalar(0.55)); }
  quad(m, V(n.x - r, n.y - 0.64, FRONT - 0.15), V(n.x + r, n.y - 0.64, FRONT - 0.15), V(n.x + r, n.y, FRONT - 0.15), V(n.x - r, n.y, FRONT - 0.15), c);
  for (let i = 0; i < 9; i++) { const a = Math.PI - (i / 9) * Math.PI, e = Math.PI - ((i + 1) / 9) * Math.PI + 0.03, P = (t: number, R: number, z: number) => V(n.x + Math.cos(t) * R, cy + Math.sin(t) * R, z), key = i === 4, R1 = r + (key ? 0.34 : 0.25), z = FRONT + (key ? 0.1 : 0.03); c.copy(STONES[(i * 5) % 6]).lerp(C(0xe6d8b2), 0.4); quad(m, P(a, r, z), P(a, R1, z), P(e, R1, z), P(e, r, z), c); quad(m, P(a, r, zB), P(a, r, z), P(e, r, z), P(e, r, zB), c.clone().multiplyScalar(0.6)); }
  for (const s of [-1, 1]) { const x = n.x + s * r, A = V(x, n.y, zB), B = V(x, n.y, FRONT - 0.05), D = V(x, cy, FRONT - 0.05), F = V(x, cy, zB); c.copy(STONES[1]).multiplyScalar(0.62); if (s < 0) quad(m, A, B, D, F, c); else quad(m, B, A, F, D, c); }
  c.copy(STONES[2]).lerp(C(0xe6d8b2), 0.4); brick(m, n.x - r - 0.18, n.x + r + 0.18, n.y - 0.16, n.y + 0.03, zB, FRONT + 0.16, 0.05, c);
  // Back of the niche: leaded glass that lights up when the land wakes, or dark with something growing in it.
  const PAL = [0xffc65a, 0xff8a5a, 0x5fd8a4, 0xffe2a0, 0x3fb5a8].map(C), z = zB + 0.02;
  if (n.lit) { const R0 = r * 0.96, g = b.glow.at(n.x), W = (x: number, y: number) => V(x, y, z), rows = Math.max(2, Math.round((cy - n.y) / 0.5));
    for (let i = 0; i < 4; i++) for (let j = 0; j < rows; j++) { const xa = n.x - R0 + (i / 4) * 2 * R0 + 0.03, xb = n.x - R0 + ((i + 1) / 4) * 2 * R0 - 0.03, ya = n.y + (j / rows) * (cy - n.y) + 0.03, yb = n.y + ((j + 1) / rows) * (cy - n.y) - 0.03, mx = (xa + xb) / 2, my = (ya + yb) / 2, k = (i * 2 + j * 3 + Math.floor(seed)) % 5; if (h1(i * 7 + j * 3 + n.x) > 0.9) continue; c.copy(PAL[k]).multiplyScalar(0.42); const lo = c.clone().multiplyScalar(0.8);
      const p = [W(mx, ya), W(xb, my), W(mx, yb), W(xa, my)]; quad(g, p[0], p[1], p[2], p[3], c); const q = C(0x2f8f86).multiplyScalar(0.33); for (const [u, v, w] of [[W(xa, ya), p[0], p[3]], [W(xb, ya), p[1], p[0]], [W(xb, yb), p[2], p[1]], [W(xa, yb), p[3], p[2]]]) for (const t of [u, v, w]) g.vert(t.x, t.y, t.z, 0, 0, 1, (i + j) % 2 ? q : lo); }
    for (let i = 0; i < 6; i++) { const a = Math.PI - (i / 6) * Math.PI - 0.03, e = Math.PI - ((i + 1) / 6) * Math.PI + 0.03; c.copy(PAL[(i % 2) * 3]).multiplyScalar(0.5); for (const [t, R] of [[a, 0.16], [e, R0], [a, R0], [a, 0.16], [e, 0.16], [e, R0]] as const) g.vert(n.x + Math.cos(t) * R, cy + 0.03 + Math.sin(t) * R, z, 0, 0, 1, c); }
    b.glows.add(n.x, cy - 0.3, FRONT + 0.05, 2.1, 0xffb060, 0.4); }
  c.copy(DEEP).multiplyScalar(0.55); quad(m, V(n.x - r, n.y, zB), V(n.x + r, n.y, zB), V(n.x + r, cy, zB), V(n.x - r, cy, zB), c); for (let i = 0; i < N; i++) { const p = pt(i, r, zB), q = pt(i + 1, r, zB); for (const t of [V(n.x, cy, zB), q, p]) m.vert(t.x, t.y, t.z, 0, 0, 1, c); }
  if (!n.lit) { const f = b.flora.at(n.x); for (let i = 0; i < 9; i++) frond(f, V(n.x + (h1(i) - 0.5) * 0.7, n.y + 0.1, zB + 0.25), (i / 8 - 0.5) * 2.6, 0.55, 0.9 + h1(i * 3) * 0.7, 0.2, i + n.x, 9); }
}
/** Thin floors and walls are iron staging: a riveted frame, a brass lip, scrollwork brackets. */
export function ironBlock(b: Bags, f: Face, seed: number, wet: boolean) {
  const { x0, x1, y0, y1 } = f, m = b.iron.at((x0 + x1) / 2), w = x1 - x0, h = y1 - y0, c = new THREE.Color(), wall = h > w * 1.6;
  tiles(b.stone.at((x0 + x1) / 2), x0, x1, y1, wet ? 0.6 : 0.8);
  const face = (a: number, e: number, p: number, q: number, z: number, k: THREE.Color, ed = 0.05) => brick(m, a, e, p, q, BACK, z, ed, k, 1.25);
  c.copy(IRON_D).multiplyScalar(0.75); face(x0, x1, y0, y1 - 0.006, FRONT - 0.14, c, 0.02);
  c.copy(BRASS); face(x0 - 0.02, x1 + 0.02, y1 - 0.13, y1 - 0.004, FRONT + 0.06, c, 0.05); c.copy(IRON); face(x0, x1, y0, y0 + 0.14, FRONT, c);
  if (wall) { for (const s of [x0, x1 - 0.17]) face(s, s + 0.17, y0, y1 - 0.13, FRONT, c); const n = Math.max(1, Math.round(h / 1.4)); for (let i = 0; i < n; i++) { const a = y0 + (i / n) * h, e = y0 + ((i + 1) / n) * h; if (i) face(x0, x1, a - 0.07, a + 0.07, FRONT + 0.01, c); ring(m, (x0 + x1) / 2, (a + e) / 2, FRONT - 0.1, Math.min(w * 0.3, 0.28), 0.035, brassCol, 14); bar(m, V((x0 + x1) / 2, a, FRONT - 0.1), V((x0 + x1) / 2, e, FRONT - 0.1), 0.03, IRON); } }
  else { const n = Math.max(1, Math.round(w / 1.1)); for (let i = 0; i <= n; i++) { const x = lerp(x0, x1 - 0.12, i / n); face(x, x + 0.12, y0 + 0.1, y1 - 0.12, FRONT, c); if (i < n && h > 0.7) { const mx = x + w / n / 2 + 0.06; ring(m, mx, y0 + h * 0.5, FRONT - 0.07, h * 0.22, 0.035, brassCol, 14); for (const s of [-1, 1]) bar(m, V(mx + s * h * 0.22, y0 + h * 0.5, FRONT - 0.07), V(mx + s * (w / n / 2 - 0.05), y0 + h * 0.5, FRONT - 0.07), 0.028, IRON); } }
    for (let i = 0; i <= n * 2; i++) m.add(new THREE.SphereGeometry(0.045, 6, 4), brassCol, at(lerp(x0 + 0.08, x1 - 0.08, i / (n * 2)), y0 + 0.07, FRONT + 0.01));
    // Drop finials along the lower edge.
    for (let i = 0; i <= n; i++) { const x = lerp(x0 + 0.12, x1 - 0.12, i / n); m.add(new THREE.ConeGeometry(0.07, 0.3, 6), brassCol, at(x, y0 - 0.15, FRONT - 0.1, 1, 1, 1, Math.PI)); m.add(new THREE.SphereGeometry(0.06, 7, 5), brassCol, at(x, y0 - 0.02, FRONT - 0.1)); } }
}

// ---------------------------------------------------------------- plants
const F0 = C(0x1f6a48), F1 = C(0x9edb5c), F2 = C(0xd8ec7a);
/** One arching fern frond. `lean` is its sideways reach (-1..1 and beyond), `out` towards the camera. */
export function frond(m: Mesher, p: THREE.Vector3, lean: number, out: number, L: number, width: number, seed: number, n = 14, droop = 1, cols: [THREE.Color, THREE.Color, THREE.Color] = [F0, F1, F2]) {
  const dx = Math.sin(lean), up = Math.cos(lean * 0.75), q = new THREE.Color(), P = (k: number) => V(p.x + dx * L * k * (0.7 + 0.3 * k), p.y + L * (up * 1.15 * k - droop * 0.78 * k * k * k), p.z + out * L * k * 0.55);
  const flex = Math.min(0.16, 0.028 * L), rad = 0.02 + L * 0.008;
  for (let i = 0; i < n; i++) {
    const k = (i + 0.4) / n, k2 = (i + 1.4) / n, a = P(k), b = P(Math.min(1, k2)), t = V(0, 0, 0).subVectors(b, a).normalize(), side = V(-t.y, t.x, 0.0), w = L * width * Math.pow(Math.sin(Math.PI * Math.pow(Math.min(1, k * 0.93 + 0.05), 0.62)), 0.85) + 0.02;
    for (const s of [-1, 1]) { const tip = a.clone().addScaledVector(side, s * w).addScaledVector(t, w * 0.55), mid = a.clone().addScaledVector(side, s * w * 0.45).addScaledVector(t, w * 0.55 + L / n * 0.35), z = s * 0.12 * w; tip.z += z; tip.y -= w * 0.18; q.copy(cols[0]).lerp(cols[1], clamp(k * 0.8 + 0.35 * h1(seed + i), 0, 1)); if (k > 0.72) q.lerp(cols[2], (k - 0.72) * 1.6);
      const root = q.clone().multiplyScalar(0.62), nx = s * side.x * 0.3 + dx * 0.2, ny = 0.75, nz = 0.6; for (const [v, cc, sw] of s > 0 ? [[a, root, k], [mid, q, k2], [tip, q, k2]] as const : [[a, root, k], [tip, q, k2], [mid, q, k2]] as const) m.vert(v.x, v.y, v.z, nx, ny, nz, cc, sw * sw * flex); }
    const c0 = q.copy(cols[0]).multiplyScalar(0.8).clone(); for (const [v, s, kk] of [[a, -1, k], [a, 1, k], [b, 1, k2], [a, -1, k], [b, 1, k2], [b, -1, k2]] as const) m.vert(v.x + side.x * s * rad * (1.2 - kk), v.y + side.y * s * rad * (1.2 - kk), v.z + 0.01, 0, 0.6, 0.8, c0, kk * kk * flex);
  }
}
/** A whole fern: a rosette of fronds. */
export function fern(m: Mesher, x: number, y: number, z: number, s: number, seed: number, n = 9, detail = 13) {
  for (let i = 0; i < n; i++) { const k = i / (n - 1), a = (k - 0.5) * 2.5 + (h1(seed + i) - 0.5) * 0.3; frond(m, V(x + (h1(i + seed * 3) - 0.5) * 0.12 * s, y, z), a, (h1(i * 3.1 + seed) - 0.35) * 0.9, s * (0.8 + 0.35 * h1(i * 7 + seed) - Math.abs(k - 0.5) * 0.2), 0.17, seed + i * 5, detail, 0.8 + Math.abs(a) * 0.35); }
}

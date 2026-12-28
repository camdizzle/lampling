/** Building blocks of the Dusk Hauler: the ship's own colours, its timber and brass, and the few numbers every part of the picture shares. */
import * as THREE from 'three';
import { U, enliven, noise } from '../art';
import { C, HAZE, V, h1, clamp } from '../scenery-kit';
import { Bag, Soup, at, type Col, type Put } from './nest-kit';

export { Bag, Soup, at, C, V, h1, clamp, noise };
export type V3 = [number, number, number];
export const NOISE = /* glsl */ `
float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(h21(i), h21(i+vec2(1,0)), f.x), mix(h21(i+vec2(0,1)), h21(i+vec2(1,1)), f.x), f.y); }
float fbm(vec2 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 5; i++) { s += a * vn(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p + 3.1; a *= 0.5; } return s; }`;
export const TAIL = `\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n`;

/** What the extras tell the scenery. `up`: how far each sail is rolled up, 0..1. `flame`: Captain Tallow's own light (x, y, z, strength). `lift`: the last of the dusk rolls away, 0..1. `eve`: the hush before that, when only the captain is bright. */
export const SHIP = { up: [{ value: 0 }, { value: 0 }, { value: 0 }], flame: { value: new THREE.Vector4(0, 0, 0, 0) }, lift: { value: 0 }, gust: { value: 0 }, trav: { value: 0 }, eve: { value: 0 } };
/** Each great sail: from x0 to x1, with its mast. */
export const SAILS = [{ x0: 1.5, x1: 37, mast: 15.5 }, { x0: 52, x1: 95, mast: 73 }, { x0: 124, x1: 167, mast: 146 }];
export const SAIL = { z: -8.2, top: 17.6, foot: -3.2 };
/** The ship's own daybreak waits for the end of the story: `uDawn` here is how far the last of the dusk has rolled away. */
export const base = () => ({ uTime: U.uTime, uDawn: SHIP.lift, uLife: U.uLife, uHor: HAZE, uUpA: SHIP.up[0], uUpB: SHIP.up[1], uUpC: SHIP.up[2], uLift: SHIP.lift, uEve: SHIP.eve });

/** Front and back edge of the deck. */
export const ZF = 1.95, ZB = -5;
export const DK = {
  hull: [0x54398a, 0x432d74, 0x634699, 0x4b3480].map(C), hullDeep: C(0x1f1748), deck: [0xb08a9c, 0x9a7690, 0xc09aa0, 0xa67f98].map(C), seam: C(0x3a2650), cabin: [0x6d489c, 0x7a54a8, 0x603e8c].map(C),
  mast: C(0x7a5478), mastLight: C(0xa87a8e), spar: C(0xc08a72), tread: C(0xf0c894), gold: C(0xe2a742), goldDeep: C(0xb47a2c), rope: C(0xdcbd94), tar: C(0x2a1c40), wax: C(0xf7e2c0), waxShade: C(0xd9a98a), warm: C(0xffb858), cloth: C(0x7a5cc4), clothDark: C(0x3a2a78), coral: C(0xf0725c), rose: C(0xe86a92), saffron: C(0xf6b03c), teal: C(0x35b0a0), ink: C(0x181034),
};
export const pick = (a: THREE.Color[], n: number) => a[Math.floor(h1(n) * a.length) % a.length];
export const GOLD = -1;
/** Painted timber, grain along `along`. */
export const grain = (c: THREE.Color, along: 'x' | 'y' | 'z' = 'x', seed = 0, amt = 0.34): Col => (x, y, z, o) => { const n = along === 'x' ? noise(x * 0.9 + seed, y * 9, z * 9) : along === 'y' ? noise(x * 9 + seed, y * 0.9, z * 9) : noise(x * 9 + seed, y * 9, z * 0.9); o.copy(c).multiplyScalar(1 - amt / 2 + amt * n); };

export interface ShipMat { /** sways with aK.x */ rim?: number; /** glow kept while the ship is asleep */ min?: number; /** behind the ship: air between, 0..1 */ haze?: number; side?: THREE.Side; glow?: number; /** never more asleep than this, 0..1 */ wake?: number; /** wax: the captain's flame shines through it */ wax?: boolean }
/** One material for timber, brass, wax and lamplight. `aK` = (sway, below 0 metal or above 0 glow), as in the nest. The captain's own flame lights it and wakes its colours. */
export function shipMat(o: ShipMat = {}, p: THREE.MeshStandardMaterialParameters = {}) {
  const m = enliven(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, side: o.side ?? THREE.FrontSide, ...p }), { rim: o.rim ?? 0.3 }), prev = m.onBeforeCompile;
  m.onBeforeCompile = (sh, r) => {
    prev.call(m, sh, r); sh.uniforms.uHaze = HAZE; sh.uniforms.uFlame = SHIP.flame; sh.uniforms.uGust = SHIP.gust;
    sh.vertexShader = sh.vertexShader.replace('void main() {', 'attribute vec2 aK; varying float vK; uniform float uGust;\nvoid main() {')
      .replace('#include <begin_vertex>', `#include <begin_vertex>\nvK = aK.y; { float ph = position.x * 0.6 + position.z * 0.5; transformed += aK.x * vec3(sin(uTime * 1.4 + ph) + 0.4 * sin(uTime * 3.1 + ph * 2.3) + uGust * (1.6 + 0.5 * sin(uTime * 9.0 + ph)), 0.2 * sin(uTime * 1.7 + ph) + 0.4 * uGust, 0.4 * cos(uTime * 1.1 + ph)); }`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vK; uniform vec3 uHaze; uniform vec4 uFlame;')
      .replace('gLife = lifeAt(vWP.xy);', `vec3 toF = uFlame.xyz - vWP; float dF = length(toF); gLife = max(max(lifeAt(vWP.xy), ${(o.wake ?? 0).toFixed(3)}), min(1.0, uFlame.w * 1.2) * smoothstep(9.5, 2.0, dF));`)
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\n{ float mt = clamp(-vK, 0.0, 1.0); metalnessFactor = mix(metalnessFactor, 0.8, mt); roughnessFactor = mix(roughnessFactor, 0.4, mt); }')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\n{ totalEmissiveRadiance += vColor.rgb * max(vK, 0.0) * mix(${(o.min ?? 0.1).toFixed(3)}, 1.0, gLife) * ${(o.glow ?? 1).toFixed(2)} + diffuseColor.rgb * vec3(1.0, 0.7, 0.35) * 0.16 * clamp(-vK, 0.0, 1.0) * gLife;
        vec3 nw = inverseTransformDirection(normalize(normal), viewMatrix); totalEmissiveRadiance += diffuseColor.rgb * vec3(1.0, 0.56, 0.24) * ${o.wax ? 'min(uFlame.w, 0.7)' : 'uFlame.w'} * (0.30 + 0.70 * max(0.0, dot(nw, toF / max(0.01, dF)))) * ${o.wax ? '0.42' : '1.05'} / (1.0 + 0.09 * dF * dF); ${o.wax ? 'totalEmissiveRadiance += diffuseColor.rgb * vec3(1.0, 0.46, 0.14) * min(uFlame.w, 0.7) * exp(-dF * 0.95) * 0.75;' : ''} }`);
    if (o.haze) sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', `#include <opaque_fragment>\ngl_FragColor.rgb = mix(gl_FragColor.rgb, mix(vec3(0.09, 0.055, 0.19), uHaze * vec3(0.72, 0.52, 0.70), 0.35 + 0.4 * uDawn), ${o.haze.toFixed(3)} * (1.0 - 0.8 * clamp(vK, 0.0, 1.0)));`);
  };
  const key = 'hauler' + JSON.stringify([o, p.transparent]); m.customProgramCacheKey = () => key; return m;
}

// ---------------------------------------------------------------- shapes
export const box = (s: Soup, c: Col, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, k = 0) => s.add(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), c, at((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), { k });
const UP = V(0, 1, 0), Q = new THREE.Quaternion(), M = new THREE.Matrix4(), ONE = V(1, 1, 1);
/** A round bar from a to b. */
export const rod = (s: Soup, c: Col, a: V3, b: V3, r: number, r2 = r, n = 6, k = 0, sway = 0) => { const A = V(...a), D = V(...b).sub(A), l = D.length(); M.compose(A.clone().addScaledVector(D, 0.5), Q.setFromUnitVectors(UP, D.divideScalar(l)), ONE); s.add(new THREE.CylinderGeometry(r2, r, l, n, 1, Math.max(r, r2) < 0.08), c, M.clone(), { k, sway }); };
export const ball = (s: Soup, c: Col, x: number, y: number, z: number, r: number, k = 0, sy = 1, n = 10, sway = 0) => s.add(new THREE.SphereGeometry(r, n, Math.max(5, Math.round(n * 0.7))), c, at(x, y, z, [1, sy, 1]), { k, sway });
export const turned = (s: Soup, c: Col, pts: [number, number][], x: number, y: number, z: number, n = 14, k = 0, sc = 1, rx = 0, rz = 0) => s.add(new THREE.LatheGeometry(pts.map(([a, b]) => new THREE.Vector2(a, b)), n), c, at(x, y, z, sc, rx, 0, rz), { k });
/** A line that hangs from a to b. */
export const line = (s: Soup, c: Col, a: V3, b: V3, sag: number, r = 0.022, seg = 10, k = 0, sway = 0) => { const p: THREE.Vector3[] = []; for (let i = 0; i <= 4; i++) { const u = i / 4; p.push(V(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - sag * 4 * u * (1 - u), a[2] + (b[2] - a[2]) * u)); } s.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p), seg, r, 4), c, null, { k, sway }); };
export const ring = (s: Soup, c: Col, x: number, y: number, z: number, R: number, r: number, k = 0, rx = 0, ry = 0, n = 20, m = 6) => s.add(new THREE.TorusGeometry(R, r, m, n), c, at(x, y, z, 1, rx, ry), { k });
/** One flat face with its own normal, corners against the clock seen from outside. */
export const quad = (s: Soup, a: V3, b: V3, c: V3, d: V3, q: THREE.Color, k = 0) => { const n = V(...b).sub(V(...a)).cross(V(...d).sub(V(...a))).normalize(); for (const p of [a, b, c, a, c, d]) s.vert(p[0], p[1], p[2], n.x, n.y, n.z, q.r, q.g, q.b, k); };

export const waxCol = (y0: number, y1: number): Col => (x, y, z, o) => { const u = clamp((y - y0) / Math.max(0.01, y1 - y0), 0, 1); o.copy(DK.waxShade).lerp(DK.wax, 0.25 + 0.75 * u).multiplyScalar(0.94 + 0.1 * noise(x * 2, y * 1.5, z * 2)); };
/** Wax that ran over an edge: a pool on top with tongues of different length hanging down in front. */
export function waxRun(s: Soup, x0: number, x1: number, y: number, z: number, long: number, seed: number, thick = 0.13) {
  const n = Math.max(2, Math.round((x1 - x0) / 0.19)), w = (x1 - x0) / n, lip = new THREE.CapsuleGeometry(0.10, Math.max(0.01, x1 - x0 - 0.2), 3, 7); lip.rotateZ(Math.PI / 2); s.add(lip, DK.wax, at((x0 + x1) / 2, y - 0.08, z - 0.02, [1, 1, thick / 0.10]));
  for (let i = 0; i < n; i++) { const x = x0 + (i + 0.5) * w, e = Math.sin(((i + 0.5) / n) * Math.PI), l = (0.10 + long * Math.pow(h1(i * 3.7 + seed), 2.6)) * (0.35 + 0.65 * e), r = w * (0.36 + 0.26 * h1(i + seed)); const g = new THREE.CylinderGeometry(r * 1.25, r * 0.62, l, 7, 3, true), P = g.attributes.position; for (let k = 0; k < P.count; k++) { const u = 0.5 - P.getY(k) / l, q = 1 - 0.22 * Math.sin(u * Math.PI); P.setX(k, P.getX(k) * q); P.setZ(k, P.getZ(k) * q); } g.computeVertexNormals();
    s.add(g, waxCol(y - l - r, y), at(x, y - 0.08 - l / 2, z, [1, 1, thick / 0.13])); s.add(new THREE.SphereGeometry(r * (l > long * 0.3 ? 0.98 : 0.72), 8, 6), waxCol(y - l - r * 2, y), at(x, y - 0.08 - l, z, [1, l > long * 0.3 ? 1.55 : 1.1, 1]));
    if (i % 2 === 0) s.add(new THREE.SphereGeometry(w * 1.5, 9, 5), DK.wax, at(x, y + 0.012, z - 0.24 - 0.3 * h1(i * 5 + seed), [1, 0.12, 1.5])); }
}
/** A hanging ship's lantern, its hook at (x, y, z). */
export function lantern(s: Soup, x: number, y: number, z: number, sc = 1, drop = 0.35, sway = 0.02) {
  const g = { k: GOLD, sway }, Y = y - drop * sc, a = (gg: THREE.BufferGeometry, c: Col, dy: number, o: Put = g) => s.add(gg, c, at(x, Y + dy * sc, z, sc), o);
  s.add(new THREE.CylinderGeometry(0.012 * sc, 0.012 * sc, drop * sc, 4), DK.tar, at(x, y - drop * sc * 0.5, z), { sway }); a(new THREE.ConeGeometry(0.2, 0.15, 8), DK.gold, -0.02); a(new THREE.CylinderGeometry(0.2, 0.21, 0.035, 8), DK.goldDeep, -0.1);
  a(new THREE.CylinderGeometry(0.135, 0.115, 0.27, 8), DK.warm, -0.25, { k: 1.9, sway }); for (let i = 0; i < 4; i++) { const t = i * 1.571 + 0.785; s.add(new THREE.CylinderGeometry(0.014 * sc, 0.014 * sc, 0.28 * sc, 4), DK.goldDeep, at(x + Math.cos(t) * 0.15 * sc, Y - 0.25 * sc, z + Math.sin(t) * 0.15 * sc), g); } a(new THREE.CylinderGeometry(0.15, 0.09, 0.06, 8), DK.gold, -0.42);
}
/** A window with warm glass, facing the camera. */
export function pane(s: Soup, x: number, y: number, z: number, w: number, h: number, arch = true, k = 1.25) {
  const S = new THREE.Shape(), q = w / 2; S.moveTo(-q, 0); S.lineTo(q, 0); S.lineTo(q, h - (arch ? q : 0)); if (arch) S.absarc(0, h - q, q, 0, Math.PI, false); else S.lineTo(-q, h); S.lineTo(-q, 0);
  const f = S.getPoints(8).map(p => V(p.x, p.y, 0)); s.add(new THREE.ShapeGeometry(S, 8), (X, Y, Z, o) => o.set(0xffa848).lerp(C(0xffdc90), clamp((Y - y) / h, 0, 1)), at(x, y, z), { k });
  s.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(f, true, 'catmullrom', 0.05), 26, 0.045, 5), DK.gold, at(x, y, z + 0.02), { k: GOLD }); rod(s, DK.goldDeep, [x, y, z + 0.02], [x, y + h, z + 0.02], 0.02, 0.02, 4, GOLD); rod(s, DK.goldDeep, [x - q, y + h * 0.48, z + 0.02], [x + q, y + h * 0.48, z + 0.02], 0.02, 0.02, 4, GOLD); box(s, DK.gold, x - q - 0.08, x + q + 0.08, y - 0.1, y - 0.03, z - 0.04, z + 0.12, GOLD);
}

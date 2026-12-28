/** The Shadow House: its one material for wood, paper and brass, its light, and the shapes that everything in the attic is cut from. */
import * as THREE from 'three';
import { U, noise } from '../art';
import { C, V, h1, lerp } from '../scenery-kit';
import { SCREEN } from '../sim-house';
import { Bag, at, box, cyl, lathe, rope, type Soup } from './nest-kit';
import { GX, GY, GZ, NX, NZ, TAU, XX, YY, ZZ, board, slab, woodMat } from './sorting-kit';

export { Bag, C, GX, GY, GZ, NX, NZ, TAU, U, V, XX, YY, ZZ, at, board, box, cyl, h1, lathe, lerp, noise, rope, slab, type Soup };
export const OAK = [0xa8683c, 0x96592f, 0xb87646, 0x86502e].map(C), DARK = [0x54304a, 0x613850, 0x472a44, 0x6b4054].map(C), WALL = [0x4a3f78, 0x54467f, 0x40386c, 0x5a4a80].map(C), GILT = [0xe0a548, 0xc98a34, 0xf0c066].map(C);
/** Coloured papers: coral, teal, corn, violet, cream, rose, leaf, sky. */
export const PAPERS = [0xf0604c, 0x2f9c94, 0xf2b23c, 0x7d5cc0, 0xf8e4bc, 0xf08a9c, 0x8cb85a, 0x6cb4d8].map(C);

/** Light that all of the house shares. uFlame: his light. uGlow: how bright the screen is. */
export const LIT = { uFlame: { value: new THREE.Vector3(2, 0.55, 0) }, uGlow: { value: 1 }, uCheer: { value: 0 } };
/** Wood, paper and brass in one: grey and blue in the dark, full of colour near his flame, and everywhere once the house has given its gift. The big screen lights whatever looks towards it. */
export function atticMat(o: THREE.MeshStandardMaterialParameters = {}) {
  const m = woodMat({ rim: 0.2 }, o), prev = m.onBeforeCompile;
  m.onBeforeCompile = (sh, r) => {
    prev.call(m, sh, r); Object.assign(sh.uniforms, LIT);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uFlame; uniform float uGlow, uCheer;')
      .replace('gLife = lifeAt(vWP.xy);', '{ vec3 q = vWP - uFlame; gLife = max(lifeAt(vWP.xy), 0.34 + 0.62 * exp(-dot(q, q) * 0.022)); }')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        { vec3 to = vec3(clamp(vWP.x, 2.2, 11.8), 4.6, ${SCREEN.z.toFixed(1)}) - vWP; float d2 = dot(to, to); vec3 wn = inverseTransformDirection(normal, viewMatrix); totalEmissiveRadiance += diffuseColor.rgb * vec3(1.0, 0.56, 0.27) * uGlow * max(0.0, dot(wn, to / sqrt(d2)) * 0.85 + 0.15) * 15.0 / (16.0 + d2); }`);
  };
  m.customProgramCacheKey = () => 'attic'; return m;
}

/** A flat figure with some thickness, cut from an outline in x and y; its middle lies at z = 0. */
export function cutout(rings: [number, number][][], holes: [number, number][][] = [], thick = 0.05) {
  const g = new THREE.ExtrudeGeometry(shapes(rings, holes), { depth: thick, bevelEnabled: false, curveSegments: 1 }); g.translate(0, 0, -thick / 2); return g;
}
const inside = (r: [number, number][], [x, y]: [number, number]) => { let w = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if (r[i][1] > y !== r[j][1] > y && x < ((r[j][0] - r[i][0]) * (y - r[i][1])) / (r[j][1] - r[i][1]) + r[i][0]) w = !w; return w; };
const mid = (r: [number, number][]): [number, number] => [r.reduce((a, p) => a + p[0], 0) / r.length, r.reduce((a, p) => a + p[1], 0) / r.length];
/** Outlines with the holes that lie in them. */
export function shapes(rings: [number, number][][], holes: [number, number][][]) {
  const pts = (r: [number, number][]) => r.map(([x, y]) => new THREE.Vector2(x, y)), out = rings.map(r => new THREE.Shape(pts(r)));
  for (const h of holes) { const i = rings.findIndex(r => inside(r, h[0]) && inside(r, h[h.length >> 1]) || inside(r, mid(h))); if (i >= 0) out[i].holes.push(new THREE.Path(pts(h))); }
  return out;
}
export const star = (r: number, n = 5, inner = 0.45, turn = Math.PI / 2): [number, number][] => Array.from({ length: n * 2 }, (_, i) => { const a = turn + (i / n) * Math.PI, q = i % 2 ? r * inner : r; return [Math.cos(a) * q, Math.sin(a) * q]; });
/** Crescent with its horns to the right. */
export const crescent = (r: number, bite = 0.42, n = 20): [number, number][] => { const a0 = 0.62, out: [number, number][] = []; for (let i = 0; i <= n; i++) { const a = a0 + ((TAU - 2 * a0) * i) / n; out.push([Math.cos(a) * r, Math.sin(a) * r]); } const x = Math.cos(a0) * r, y = Math.sin(a0) * r, cx = r * bite + x * 0.4, q = Math.hypot(x - cx, y), b0 = Math.atan2(y, x - cx); for (let i = 1; i < n; i++) { const b = -b0 - ((TAU - 2 * b0) * i) / n; out.push([cx + Math.cos(b) * q, Math.sin(b) * q]); } return out; };
/** A leaf from its foot at the origin along `turn`. */
export const sprig = (len: number, wide: number, turn = 0, n = 10): [number, number][] => { const f = (k: number, s: number): [number, number] => { const u = k * len, v = s * wide * Math.sin(Math.PI * Math.pow(k, 0.75)); return [u * Math.cos(turn) - v * Math.sin(turn), u * Math.sin(turn) + v * Math.cos(turn)]; }; return [...Array.from({ length: n + 1 }, (_, i) => f(i / n, 1)), ...Array.from({ length: n - 1 }, (_, i) => f(1 - (i + 1) / n, -1))]; };
/** A post between two points. */
export function strut(s: Soup, a: THREE.Vector3, b: THREE.Vector3, w: number, d: number, c: THREE.Color, k = 0) {
  const u = b.clone().sub(a), l = u.length(), m = new THREE.Matrix4().compose(a.clone().add(b).multiplyScalar(0.5), new THREE.Quaternion().setFromUnitVectors(XX, u.normalize()), V(1, 1, 1)); s.add(box(l, w, d), c, m, { k, sway: Math.abs(u.x) > 0.7 ? GX : Math.abs(u.y) > 0.6 ? GY : GZ });
}

/** Nettles: sour lime, saw-edged, and lit from inside, so that nobody ever has to ask. Tufts grow up from wood, curtains hang; all of them sway together, and a curtain lets glass through as if it were a sleeve. */
import * as THREE from 'three';
import { U, rng } from '../art';
import { level } from '../level';
import { Build } from './pears-kit';
import { C } from './pears-look';

/** What pushes them aside: x, y, how wide, how far it is there (0 to 1). The first is his glass or himself, the second the pear in the bay behind. */
export const PUSH = { at: { value: [new THREE.Vector4(0, -99, 0, 1), new THREE.Vector4(0, -99, 0, -4)] } };
interface Strand { x: number; y: number; z: number; L: number; up: 1 | -1; w: number }
/** One strand, its foot at the origin; y runs from 0 to 1 along it, what stands off from it is in real units. */
function strand(pairs: number) {
  const P: number[] = [], O: number[] = [], K: number[] = [], N: number[] = [], tri = (l: [number, number, number, number, number][], n: number[]) => { for (const q of l) { P.push(q[0], q[1], q[2]); O.push(q[3]); K.push(q[4]); N.push(...n); } };
  for (const e of [0, 1, 2]) { const a = (e / 3) * 6.283, b = ((e + 1) / 3) * 6.283, r = 0.045, A = [Math.sin(a) * r, Math.cos(a) * r], B = [Math.sin(b) * r, Math.cos(b) * r]; for (let i = 0; i < 4; i++) { const u = i / 4, v = (i + 1) / 4; tri([[A[0], 0, A[1], u, 0], [B[0], 0, B[1], u, 0], [B[0], 0, B[1], v, 0], [A[0], 0, A[1], u, 0], [B[0], 0, B[1], v, 0], [A[0], 0, A[1], v, 0]], [Math.sin((a + b) / 2), 0, Math.cos((a + b) / 2)]); } }
  for (let i = 0; i < pairs; i++) for (const e of [-1, 1]) { const t = (i + 0.6 + (e > 0 ? 0.25 : 0)) / (pairs + 0.3), w = 0.6 * (1 - 0.42 * t) * (0.55 + 0.45 * Math.min(1, (i + 1) / 2)), h = 0.19 * (1 - 0.3 * t), z = i % 2 ? 0.1 : -0.06; const M: [number, number, number] = [e * w * 0.42, 0.13, z + 0.1]; const tip: [number, number, number] = [e * w, -0.1, z];
    const q = (p: [number, number, number], k: number): [number, number, number, number, number] => [p[0], p[1], p[2], t, k]; const A = q([0, 0, z * 0.3], 0.3), T = q(tip, 1), U1 = q([M[0], M[1] + h, M[2] - 0.09], 0.72), D = q([M[0] * 1.1, M[1] - h, M[2] - 0.09], 0.72), R = q(M, 0.45); const n1 = [e * 0.1, 0.55, 0.83], n2 = [e * 0.1, -0.4, 0.9]; if (e > 0) { tri([A, R, U1, R, T, U1], n1); tri([A, D, R, D, T, R], n2); } else { tri([A, U1, R, R, U1, T], n1); tri([A, R, D, D, R, T], n2); } }
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('aT', new THREE.Float32BufferAttribute(O, 1)); g.setAttribute('aL', new THREE.Float32BufferAttribute(K, 1)); return g;
}
let kept: THREE.MeshStandardMaterial | null = null;
function leafy() {
  if (kept) return kept; const m = (kept = new THREE.MeshStandardMaterial({ roughness: 0.55, side: THREE.DoubleSide })), on = { uTime: U.uTime, uPush: PUSH.at, uA: { value: new THREE.Color(C.nettleDark) }, uB: { value: new THREE.Color(C.nettle) }, uC: { value: new THREE.Color(0x7cf010) } };
  m.onBeforeCompile = sh => { Object.assign(sh.uniforms, on);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\nattribute float aT, aL; attribute vec4 aP, aS; uniform float uTime; uniform vec4 uPush[2]; varying float vL; varying float vT;`).replace('#include <begin_vertex>', `
      float up = sign(aS.y), wide = aS.w; vec3 foot = aP.xyz; vec3 transformed = foot + vec3(position.x * wide, up * aT * aS.x + position.y * up * wide, position.z * wide); vL = aL; vT = aT;
      float bend = aT * aT * min(1.0, aS.x * 0.4); transformed.x += bend * (0.16 * sin(uTime * 0.9 + aS.z + aT * 2.0 + foot.x * 0.3) + 0.05 * sin(uTime * 2.3 + aS.z * 2.0)); transformed.z += bend * 0.1 * cos(uTime * 0.7 + aS.z);
      for (int i = 0; i < 2; i++) { vec4 p = uPush[i]; if (abs(foot.z - p.w) > 2.6) continue; vec2 d = transformed.xy - p.xy; float near = 1.0 - smoothstep(p.z * 0.5, p.z * 1.9, length(d * vec2(1.0, 0.8))); float e = foot.x + 0.13 * sin(aS.z * 5.0) > p.x ? 1.0 : -1.0; transformed.x += e * near * p.z * 0.95 * min(1.0, aT * 3.5); transformed.z += near * 0.55 * (foot.z - p.w > 0.0 ? 1.0 : -1.0) * min(1.0, aT * 3.0); transformed.y += near * 0.35; }`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vL; varying float vT; uniform vec3 uA, uB, uC;').replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb = mix(uA * 0.8, uB, smoothstep(0.1, 0.95, vL));').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += mix(uA * 0.10, uC * 0.95, smoothstep(0.25, 1.0, vL)) * (0.8 + 0.35 * vT);'); };
  m.customProgramCacheKey = () => 'pears-nettle'; return m;
}
/** Strands put together by places about `wide` across, so that only the near ones are drawn. */
function many(l: Strand[], pairs: number, wide: number) {
  const group = new THREE.Group(), base = strand(pairs), sets = new Map<number, Strand[]>(); for (const s of l) { const j = Math.floor(s.x / wide), q = sets.get(j); if (q) q.push(s); else sets.set(j, [s]); }
  for (const [j, q] of sets) { const g = new THREE.InstancedBufferGeometry(); for (const k of ['position', 'normal', 'aT', 'aL']) g.setAttribute(k, base.getAttribute(k)); const p = new Float32Array(q.length * 4), e = new Float32Array(q.length * 4); q.forEach((s, i) => { p.set([s.x, s.y, s.z, 0], i * 4); e.set([s.L, s.up, (s.x * 7.3 + s.z * 3.1) % 6.283, s.w], i * 4); }); g.setAttribute('aP', new THREE.InstancedBufferAttribute(p, 4)); g.setAttribute('aS', new THREE.InstancedBufferAttribute(e, 4)); g.instanceCount = q.length; g.boundingSphere = new THREE.Sphere(new THREE.Vector3((j + 0.5) * wide, 2, 0), wide * 0.62 + 14); const m = new THREE.Mesh(g, leafy()); m.castShadow = false; m.matrixAutoUpdate = false; group.add(m); }
  return group;
}
/** All that sting, and what they hang on or grow from. `more`: others, for nobody to touch. */
export function nettles(k: Build, more: Strand[] = []) {
  const r = rng(5), long: Strand[] = [], short: Strand[] = [], add = (s: Strand) => (s.L > 1.7 ? long : short).push(s);
  for (const h of level.thorns) {
    const under = level.solids.some(o => o.kind === 'ground' && Math.abs(o.y + o.h - h.y) < 0.12 && o.x < h.x + h.w - 0.2 && o.x + o.w > h.x + 0.2), over = level.solids.some(o => o.kind === 'ground' && Math.abs(o.y - h.y - h.h) < 0.12 && o.x < h.x + h.w - 0.2 && o.x + o.w > h.x + 0.2), up = h.soft ? -1 : under || !over ? 1 : -1, n = Math.max(2, Math.round(h.w / (h.soft ? 0.5 : 0.56)));
    for (const z of h.soft ? [-0.55, 0.05, 0.6] : [-0.5, 0.25]) for (let i = 0; i < n; i++) { const L = h.h * (0.78 + 0.26 * r()) + (h.soft ? 0.12 : 0.05); add({ x: h.x + ((i + 0.5 + (z > 0 ? 0.2 : z < -0.2 ? -0.2 : 0)) / n) * h.w, y: up > 0 ? h.y - 0.1 : h.y + h.h + 0.08, z: z + (r() - 0.5) * 0.2, L, up: up as 1 | -1, w: Math.min(1.15, 0.78 + 0.22 * L) }); }
    // A curtain hangs from a thin branch, a tuft on a wall from a burl.
    if (h.soft && h.w > 1) for (const z of [-0.5, 0.55]) k.rope(C.barkLight, [[h.x - 0.3, h.y + h.h + 0.02, z], [h.x + h.w * 0.35, h.y + h.h + 0.16, z], [h.x + h.w * 0.7, h.y + h.h + 0.06, z], [h.x + h.w + 0.3, h.y + h.h + 0.1, z]], 0.07, 8, 5, 1); else if (h.soft && h.h > 2) k.rope(C.barkLight, [[h.x + h.w / 2, h.y + h.h - 0.05, -0.7], [h.x + h.w / 2, h.y + h.h + 0.1, 0], [h.x + h.w / 2, h.y + h.h - 0.05, 0.75]], 0.07, 4, 5, 1);
    if (!h.soft && !under && !over) { const e = level.solids.some(o => o.kind === 'ground' && Math.abs(o.x + o.w - h.x) < 0.35 && o.y < h.y && o.y + o.h > h.y) ? h.x : h.x + h.w; k.ball(C.barkLight, 0.62, e + (e === h.x ? 0.45 : -0.45), h.y - 0.25, 0, 1, 0, 0.6, 9); }
  }
  for (const s of more) add(s); const g = new THREE.Group(); g.add(many(long, 8, 46), many(short, 4, 46)); return g;
}

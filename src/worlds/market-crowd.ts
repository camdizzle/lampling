/** The Rattling Market: the china that only walks about, on counters, balconies and roofs, the umbrellas from roof to roof, and what happens to both. Real creatures are drawn elsewhere; these are small, further back, and hurt nobody. */
import * as THREE from 'three';
import { U } from '../art';
import { HANG_AT, UMBRELLAS } from '../levels/market';
import { ANSWER, FLAME, Ware, uThump } from './market-kit';
import type { Walker } from './market-near';

/** The market's material, but standing where each instance stands. `more`: attributes, `move`: what is done to `transformed` and to the normal. */
function herd(name: string, more: string, move: string, uniforms: Record<string, THREE.IUniform>, colour = '') {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5 }); m.customProgramCacheKey = () => `market ${name}`;
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, uniforms, { uTime: U.uTime }); sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\nattribute vec4 aK; varying float vGl; varying vec3 vTint; uniform float uTime; ${more}\nmat2 rot(float a){ float s = sin(a), c = cos(a); return mat2(c, s, -s, c); }`).replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>\nvec3 P = position; vGl = aK.x == ${FLAME}.0 ? aK.y : 0.0; vTint = vec3(1.0); ${move}`).replace('#include <begin_vertex>', 'vec3 transformed = P;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vGl; varying vec3 vTint;').replace('#include <color_fragment>', `#include <color_fragment>\ndiffuseColor.rgb *= vTint; ${colour}`).replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * vGl;');
  };
  return m;
}

/** A small cup upside down on two shoes, its handle behind it (-x). Its ink is black in the colours and gets its own from each. Its feet are at 0; it is 1 high. */
function little() {
  const k = new Ware(), ink = 0x000001, white = 0xf2f6ff; for (const e of [-0.2, 0.2]) { k.ball(0xee3a24, 0.15, 0.03, 0.08, e, 0, 0, 0.7, 7, 0.8); k.beam(0x2a2050, [0, 0.1, e], [0, 0.34, e * 0.8], 0.05, 0.05, 4); }
  k.turn((i, j) => (j === 0 || j === 5 ? ink : j === 2 && i % 3 === 1 ? ink : white), [[0.62, 0.24], [0.63, 0.32], [0.58, 0.48], [0.5, 0.66], [0.36, 0.83], [0.26, 0.9], [0.3, 0.99], [0.24, 1], [0.001, 0.94]], 0, 0, 0, 15); k.turn(0x0c1030, [[0.001, 0.3], [0.6, 0.26]].reverse(), 0, 0, 0, 12); k.rope(white, [[-0.5, 0.4, 0], [-0.86, 0.42, 0], [-0.86, 0.72, 0], [-0.44, 0.74, 0]], 0.065, 7, 5); for (const e of [-0.15, 0.15]) k.ball(0xffd070, 0.075, 0.5, 0.2, e, FLAME, 1.5, 1.1, 6);
  return k.geometry();
}
export function createCrowd(list: Walker[]) {
  const group = new THREE.Group(), geo = little(), mat = herd('crowd', `attribute vec4 aAt, aHow; ${ANSWER}`, /* glsl */ `
    { float s = aHow.w, L = aHow.x, sp = 0.34 + 0.16 * fract(s * 7.0), per = 4.0 * L / sp, t = mod(uTime + s * 90.0, per) / per * 4.0, x = t < 2.0 ? t - 1.0 : 3.0 - t, dir = t < 2.0 ? 1.0 : -1.0, turn = 1.0 - smoothstep(0.0, 0.16, min(abs(t - 2.0), min(t, 4.0 - t)) * L); float step_ = uTime * 7.0 + s * 20.0, X = aAt.x + x * L, h = hopAt(X, fract(s * 3.0));
      float ink = step(vColor.r + vColor.g + vColor.b, 0.01); vTint = vec3(0.56, 0.62, 0.90); vColor.rgb = mix(vColor.rgb, mix(vec3(0.020, 0.075, 0.66), vec3(0.72, 0.05, 0.03), aHow.z), ink);
      float body = smoothstep(0.12, 0.24, P.y), a = 0.07 * sin(step_) + 0.35 * h * sin(s * 50.0); if (P.y < 0.19) P.y += max(0.0, sin(step_ + (P.z > 0.0 ? 0.0 : 3.14))) * 0.12; P.y += body * (0.03 * abs(sin(step_)) + h * 0.12);
      mat2 r = rot(a); P.xy = r * P.xy; objectNormal.xy = r * objectNormal.xy; mat2 y = rot((dir > 0.0 ? 0.0 : 3.1416) + turn * 1.2 - 0.55 * dir); P.xz = y * P.xz; objectNormal.xz = y * objectNormal.xz; P = P * aAt.w + vec3(X, aAt.y + h * (0.55 + 0.35 * fract(s * 5.0)), aAt.z); }`, { uThump });
  // One mesh for each stretch, so that only those in the picture are drawn.
  const by = new Map<number, Walker[]>(); for (const w of list) { const i = Math.floor(w.x / 40); by.set(i, [...(by.get(i) ?? []), w]); }
  for (const [i, ws] of by) { const g = new THREE.InstancedBufferGeometry(); for (const n of ['position', 'normal', 'color', 'aK']) g.setAttribute(n, geo.getAttribute(n)); g.setAttribute('aAt', new THREE.InstancedBufferAttribute(new Float32Array(ws.flatMap(w => [w.x, w.y, w.z, w.s])), 4)); g.setAttribute('aHow', new THREE.InstancedBufferAttribute(new Float32Array(ws.flatMap((w, j) => [w.range, 0, w.ink, (j * 0.37 + i * 0.13 + w.x * 0.071) % 1])), 4)); g.instanceCount = ws.length; g.boundingSphere = new THREE.Sphere(new THREE.Vector3(i * 40 + 20, 5, -9), 28); const m = new THREE.Mesh(g, mat); m.receiveShadow = true; group.add(m); }
  return group;
}

/** An open umbrella, 3.3 across, flat enough to stand on. White panels get the second colour, black ones the first. */
function canopy() {
  const k = new Ware(), n = 8, N = 4, R = 1.66, y = (v: number) => 0.04 - 0.05 * v - 0.42 * Math.pow(v, 3.2), pt = (A: number, v: number, u: number, dy = 0) => { const sag = 1 - 0.10 * Math.pow(v, 3) * (1 - (2 * u - 1) ** 2); return [Math.sin(A) * R * v * sag, y(v) + dy, Math.cos(A) * R * v * sag]; };
  for (let i = 0; i < n; i++) { const a0 = (i / n) * 6.2832 + 0.2, f = (d: number, flip: boolean) => Array.from({ length: N + 1 }, (_, j) => Array.from({ length: 5 }, (_, q) => { const u = (flip ? 4 - q : q) / 4; return pt(a0 + (u / n) * 6.2832, Math.max(0.02, j / N), u, d); })); k.grid(f(0, true).reverse(), i & 1 ? 0xffffff : 0x000001); k.grid(f(-0.03, false).reverse(), i & 1 ? 0xc8c0c0 : 0x000001, 0); k.beam(0x503020, pt(a0, 0.1, 0, -0.05), pt(a0, 0.98, 0, -0.05), 0.018, 0.012, 4); }
  k.beam(0x503020, [0, 0.42, 0], [0, 0, 0], 0.03, 0.045, 6); k.beam(0x503020, [0, 0, 0], [0, -1.75, 0], 0.035, 0.035, 6); k.rope(0xe0a040, [[0, -1.7, 0], [0.02, -1.95, 0], [0.2, -2.06, 0], [0.34, -1.9, 0]], 0.05, 8, 6); return k.geometry();
}
interface Shade { x: number; y: number; z: number; s: number; a: number; b: number; /** the one on the road with this number */ road: number }
export function createUmbrellas(cols: number[]) {
  const all: Shade[] = [], gold = 0xffe8bc; UMBRELLAS.forEach(([x, y], i) => all.push({ x, y, z: -0.1, s: 1, a: [0xee3a22, 0xffb020, 0xf0509a, 0xee3a22][i % 4], b: gold, road: i }));
  // The others only hang there, smaller, darker and further back.
  for (let x = -12, i = 0; x < 206; x += 5.3, i++) { const near = UMBRELLAS.some(u => Math.abs(u[0] - x) < 3.2); if (x > 92 && x < 110) continue; all.push({ x: x + Math.sin(i * 5) * 0.9, y: (near ? 10.6 : 8.3) + Math.sin(i * 2.3) * 0.7, z: -4.6 - (i % 3) * 0.6, s: 0.86, a: cols[i % cols.length], b: 0xa8a4d8, road: -1 }); }
  // One mesh for each stretch, so that only those in the picture are drawn.
  all.sort((p, q) => p.x - q.x); const base = canopy(), mat = herd('umbrellas', 'attribute vec3 aA, aB;', /* glsl */ 'vec3 own = vColor.rgb; float s_ = own.r + own.g + own.b; if (s_ < 0.01) vColor.rgb = aA; else if (own.r > 0.5 && abs(own.r - own.g) < 0.07) vColor.rgb = own * aB; vGl = 0.07;', {}), c = new THREE.Color(), group = new THREE.Group(), where: [m: THREE.InstancedMesh, i: number][] = [];
  for (let from = 0; from < all.length; ) { const lane = Math.floor(all[from].x / 26); let to = from; while (to < all.length && Math.floor(all[to].x / 26) === lane) to++; const part = all.slice(from, to), geo = new THREE.BufferGeometry(); for (const n of ['position', 'normal', 'color', 'aK']) geo.setAttribute(n, base.getAttribute(n)); for (const [n, w] of [['aA', 'a'], ['aB', 'b']] as const) geo.setAttribute(n, new THREE.InstancedBufferAttribute(new Float32Array(part.flatMap(u => c.set(u[w]).toArray())), 3)); const m = new THREE.InstancedMesh(geo, mat, part.length); m.castShadow = m.receiveShadow = true; m.boundingSphere = new THREE.Sphere(new THREE.Vector3(lane * 26 + 13, 8, -2.5), 16.5); part.forEach((_, i) => where.push([m, i])); group.add(m); from = to; }
  const S = all.map(() => ({ tip: 0, v: 0, dip: 0, dv: 0 })), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), Z = new THREE.Vector3(), E = new THREE.Euler();
  return {
    mesh: group, all,
    /** `on`: the road's number of the one he stands on, or -1; `hx` where. A landing pushes it down. */
    update(time: number, dt: number, on: number, hx: number) {
      dt = Math.min(dt, 0.04); all.forEach((u, i) => { if (Math.abs(u.x - hx) > 40) return; const o = S[i], mine = u.road >= 0 && u.road === on, to = mine ? Math.max(-0.2, Math.min(0.2, (u.x - hx) * 0.15)) : 0; o.v += ((to - o.tip) * 60 - o.v * 5.5) * dt; o.tip += o.v * dt; o.dv += ((mine ? -0.09 : 0) - o.dip) * 120 * dt - o.dv * 7 * dt; o.dip += o.dv * dt; const sw = u.road >= 0 ? 0.018 : 0.06; M.compose(P.set(u.x, u.y + o.dip, u.z), Q.setFromEuler(E.set(0.05 * Math.sin(time * 0.7 + i * 2), i * 0.7, o.tip + sw * Math.sin(time * 0.9 + i * 1.7), 'XZY')), Z.setScalar(u.s)); where[i][0].setMatrixAt(where[i][1], M); }); for (const m of group.children as THREE.InstancedMesh[]) m.instanceMatrix.needsUpdate = true;
    },
    push(road: number, hard: number) { const i = all.findIndex(u => u.road === road); if (i >= 0) S[i].dv -= hard; }, still() { S.forEach(o => { o.tip = o.v = o.dip = o.dv = 0; }); },
  };
}

/** When the bell has rung: one after the other they hop along behind him, in at the shop, up, over, and on to a hook. */
export function parade(hooks: { x: number; y: number; z: number }[]) {
  const n = hooks.length, m = new THREE.InstancedMesh(little(), herd('parade', 'attribute float aI;', /* glsl */ 'float ink = step(vColor.r + vColor.g + vColor.b, 0.01); vColor.rgb = mix(vColor.rgb, mix(vec3(0.020, 0.075, 0.66), vec3(0.72, 0.05, 0.03), aI), ink);', {}), n), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), S = new THREE.Vector3(), E = new THREE.Euler(), order = hooks.map((_, i) => i).sort((a, b) => ((a * 7) % n) - ((b * 7) % n)); m.geometry.setAttribute('aI', new THREE.InstancedBufferAttribute(new Float32Array(hooks.map((_, i) => i % 3 === 1 ? 1 : 0)), 1)); m.visible = false; m.frustumCulled = false; m.castShadow = true;
  let from = 0, t0 = -1;
  return {
    mesh: m, go(x: number) { from = x; t0 = U.uTime.value; m.visible = true; }, stop() { t0 = -1; m.visible = false; },
    update(time: number) {
      if (t0 < 0) return; const t = time - t0; order.forEach((h, i) => {
        const H = hooks[h], up = HANG_AT(i) - 0.62, side = i % 2 ? 1 : -1, x0 = i % 5 === 4 ? H.x : Math.min(H.x, from - 9.5 - (i % 4) * 0.7), z0 = -1.7 - (i % 3) * 0.55, size = 0.78; let x: number, y: number, z: number, roll = 0, s = 1;
        // Along the street in small hops, then one great one.
        if (t < up) { const u = Math.max(0, t) / up, k = u * Math.max(2, Math.round(up * 3)); x = x0 + (H.x - side * 0.5 - x0) * u; y = Math.abs(Math.sin(k * Math.PI)) * 0.55; z = z0; s = Math.min(1, t * 6); }
        else { const u = Math.min(1, (t - up) / 0.62), e = u * u * (3 - 2 * u); x = H.x - side * 0.5 * (1 - e); y = (H.y - 0.2) * e + Math.sin(u * Math.PI) * 1.5; z = z0 + (H.z - z0) * e; roll = Math.PI * e; if (u >= 1) { const v = t - up - 0.62; roll += 0.5 * Math.exp(-v * 2.2) * Math.sin(v * 11); } }
        // It hangs by its handle: upright again, its handle at the hook.
        E.set(0, -0.5 * Math.cos(roll), roll, 'XYZ'); Q.setFromEuler(E); P.set(x, y, z); if (roll > 0) { const w = Math.min(1, roll / Math.PI); P.x += -0.62 * size * w * 0.55; P.y += 0.35 * size * w; } m.setMatrixAt(i, M.compose(P, Q, S.setScalar(size * Math.max(0.001, s))));
      }); m.instanceMatrix.needsUpdate = true;
    },
  };
}

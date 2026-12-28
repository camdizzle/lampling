/** What one plays with in The Old Sorting House: letter bales that burst, racks to stand on, the attic hatch, and the Stampers. */
import * as THREE from 'three';
import { U } from '../art';
import type { Extras } from '../contracts';
import { level, type Solid } from '../level';
import { isGone } from '../sim';
import { LETTER_FRAG, fixed, inst, quad } from './sorting-air';
import { beam } from './sorting-house';
import { CU, CV, Bag, C, GOLD, GX, GY, GZ, GREEN, Mesher, NZ, OAK, PAPER, TAU, V, WAX, XX, at, board, box, cyl, h1, lathe, letterMap, paperBox, paperMat, pick, standing, woodMat, type Soup } from './sorting-kit';
import { createStampers } from './sorting-stamper';

const RED = C(0xd8383f);
/** One bale: layer upon layer of letters, tied with red string and sealed. Middle at x 0, foot at y 0, exactly 1 wide and h high. */
function baleGeo(h: number, id: number) {
  const m = new Mesher(true), n = Math.round(h / 0.098), t = h / n;
  for (let i = 0; i < n; i++) { const r = (k: number) => h1(id * 31 + i * 7.3 + k), w = i === 0 || i === n - 1 ? 0.985 : 0.95 + 0.035 * r(1), z = 1.2 + 0.1 * r(2), c = r(3) < 0.62 ? pick([PAPER[0], PAPER[4], PAPER[1]], r(4)) : pick(PAPER, r(5)); paperBox(m, at((r(6) - 0.5) * (0.985 - w), (i + 0.5) * t, (r(7) - 0.5) * 0.07, 1, 0, 0), w, t * 0.985, z, 13, c.clone().multiplyScalar(0.86 + 0.18 * r(8))); }
  // Letters showing their faces, tucked under the string.
  for (let i = 0, k = Math.max(2, Math.round(h * 1.5)); i < k; i++) { const y = ((i + 0.55) / k) * h; standing(m, (h1(id * 5 + i) - 0.5) * 0.26, Math.min(h - 0.27, Math.max(0.27, y)), 0.665 + (i % 2) * 0.012, 0.98, (h1(id * 9 + i) - 0.5) * 0.5, 0, [0, 4, 3, 5, 1, 7, 2][(id * 3 + i) % 7], 0.012); }
  const band = (x: number, y: number, z: number, w: number, hh: number, d: number) => paperBox(m, at(x, y, z), w, hh, d, 12, RED); band(0, h / 2 + 0.003, 0.02, 0.05, h, 1.4); const rows = h > 2 ? [0.3, 0.72] : [0.5]; for (const u of rows) band(0, h * u, 0.02, 0.992, 0.05, 1.4);
  const ky = h * rows[rows.length - 1]; m.add(lathe([[0.001, 0.05], [0.09, 0.047], [0.14, 0.03], [0.155, 0]], 14), WAX, at(0, ky, 0.72, 1, Math.PI / 2)); for (const s of [-1, 1]) { m.add(new THREE.TorusGeometry(0.105, 0.024, 5, 12), RED, at(s * 0.15, ky + 0.055, 0.735, [1.25, 0.72, 1], 0, 0, s * 0.35)); m.add(cyl(0.02, 0.028, 0.26, 5), RED, at(s * 0.09, ky - 0.16, 0.735, 1, 0, 0, s * 0.4)); }
  return m.build();
}
/** A luggage rack of slats: air and light come through, and so does the hero, from below. */
function rack(s: Soup, o: Solid, hang: number, lift: number) {
  const top = o.y + o.h, zF = 0.95, zB = -0.95, n = Math.round(o.w / 0.36), p = o.w / n; for (let i = 0; i < n; i++) board(s, V(o.x + (i + 0.5) * p, top, 0), XX, NZ, p / 2 - 0.045, 1.02, 0.03, 0.2, OAK[2].clone().multiplyScalar(1.05 + 0.2 * h1(i * 3 + o.x)), GZ);
  for (const z of [zF, zB]) { s.add(cyl(0.075, 0.075, o.w + 0.12, 10), GOLD[2], at(o.x + o.w / 2, top - 0.27, z, 1, 0, 0, Math.PI / 2), { k: -0.9 }); for (const x of [o.x - 0.06, o.x + o.w + 0.06]) s.add(new THREE.SphereGeometry(0.115, 10, 8), GOLD[0], at(x, top - 0.27, z), { k: -0.9 }); }
  for (let i = 0; i <= Math.round(o.w / 1.7); i++) { const x = o.x + 0.12 + (i * (o.w - 0.24)) / Math.round(o.w / 1.7); beam(s, V(x, top - 0.25, zF), V(x, top - 0.25, zB), 0.07, 0.07, GOLD[1], 0, -0.85); }
  for (const x of [o.x + 0.4, o.x + o.w - 0.4]) { if (hang) { s.add(cyl(0.03, 0.03, hang, 5), 0xe8d3a4, at(x, top + hang / 2 - 0.05, zB)); s.add(cyl(0.03, 0.03, Math.hypot(0.9, 1.4), 5), 0xe8d3a4, at(x, top + 0.62, zB + 0.95 - 0.45, 1, -Math.atan2(0.9, 1.4))); } if (lift) { beam(s, V(x, top - 0.12, zF - 0.1), V(x, top - lift, zB), 0.1, 0.1, GOLD[1], 0, -0.8); beam(s, V(x, top - 0.1, zB), V(x, top - lift - 0.1, zB), 0.12, 0.1, GOLD[1], 0, -0.8); } }
  s.add(box(o.w - 0.1, 0.03, 0.03), 0xffc878, at(o.x + o.w / 2, top - 0.36, zF - 0.02), { k: 0.9 });
}
/** The way up to the attic: a frame with loose slats, its two doors thrown back, light pouring through. */
function hatch(s: Soup, o: Solid) {
  const top = o.y + o.h, zF = 1.55, zB = -1.35, n = 9, p = o.w / n; for (const [z, d] of [[zF - 0.13, 0.26], [zB + 0.13, 0.26]]) board(s, V(o.x + o.w / 2, top, z), XX, NZ, o.w / 2, d / 2, 0.04, 0.22, OAK[2].clone().multiplyScalar(1.25), GX); for (let i = 0; i < n; i++) board(s, V(o.x + (i + 0.5) * p, top - 0.004, 0.1), XX, NZ, p / 2 - 0.13, 1.3, 0.03, 0.1, OAK[4].clone().multiplyScalar(1.12), GZ);
  s.add(box(o.w, 0.05, 0.05), GOLD[2], at(o.x + o.w / 2, top - 0.1, zF + 0.01), { k: -0.9 }); s.add(box(o.w - 0.1, 0.035, 0.03), 0xffc878, at(o.x + o.w / 2, top - 0.19, zF - 0.02), { k: 1.2 });
  for (const k of [-1, 1]) { const x = o.x + o.w / 2 + k * o.w * 0.25, lean = -0.28; const M = at(x, top + 0.02, zB - 0.02, 1, lean); s.add(box(o.w * 0.5 - 0.08, 1.35, 0.09), GREEN[1].clone().multiplyScalar(1.25), M.clone().multiply(at(0, 0.7, 0)), { sway: GY }); for (const y of [0.22, 1.18]) s.add(box(o.w * 0.5 - 0.06, 0.14, 0.14), OAK[2], M.clone().multiply(at(0, y, 0)), { sway: GX }); s.add(new THREE.TorusGeometry(0.13, 0.03, 6, 16), GOLD[2], M.clone().multiply(at(0, 0.72, 0.1)), { k: -0.9 }); }
}
const POOL = 264, EACH = 58;
/** Every bale comes apart into envelopes that fly, turn over and settle. The card does the flying; nothing is counted per frame. */
function flutter() {
  const g = quad(), P = inst(g, 'aP', new Float32Array(POOL * 4).fill(-99), 4), W = inst(g, 'aV', new Float32Array(POOL * 4), 4), F = inst(g, 'aF', new Float32Array(POOL * 2), 2);
  const m = fixed(g, new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { uTime: U.uTime, uLife: U.uLife, uDawn: U.uDawn, uMap: { value: letterMap() } },
    vertexShader: `attribute vec4 aP, aV; attribute vec2 aF; varying vec2 vT; varying vec3 vL; varying float vF; uniform float uTime; void main(){ float t = uTime - aP.w, sd = aV.w; if (t < 0.0 || t > 3.6 + sd) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
        float g = 2.6 + sd * 1.6, y = aP.y + aV.y * (1.0 - exp(-2.4 * t)) / 2.4 - g * (t - (1.0 - exp(-2.2 * t)) / 2.2), fl = aF.x + 0.03 + sd * 0.05, air = smoothstep(0.0, 0.5, y - fl); vec3 p = vec3(aP.x + aV.x * (1.0 - exp(-2.4 * t)) / 2.4, max(y, fl), aP.z + aV.z * (1.0 - exp(-2.4 * t)) / 2.4); p.x += sin(t * 3.1 + sd * 40.0) * 0.22 * air * min(1.0, t * 2.0);
        float a = sd * 40.0 + t * (4.0 + sd * 5.0) * (sd > 0.5 ? 1.0 : -1.0) * air, k = (1.45 - 1.45 * air) + air * (t * (5.0 + sd * 6.0) + sd * 9.0); vec3 A = vec3(cos(a), sin(a) * air, sin(a) * (1.0 - air)), B = vec3(-sin(a) * cos(k), cos(a) * cos(k), -sin(k)); B = normalize(B - A * dot(A, B));
        float s = (0.85 + sd * 0.4) * smoothstep(0.0, 0.05, t) * smoothstep(3.6 + sd, 3.0 + sd, t); p += A * position.x * 0.36 * s + B * position.y * 0.25 * s; vF = 0.72 + 0.36 * abs(cos(k)); vL = p; vT = vec2(mod(aF.y, 4.0) * 0.25 + 0.004, 1.0 - (floor(aF.y / 4.0) + 1.0) * 0.25 + 0.005) + (position.xy * 0.5 + 0.5) * vec2(${CU.toFixed(4)}, ${CV.toFixed(4)}); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0); }`, fragmentShader: LETTER_FRAG }), 0);
  m.visible = false; let n = 0, last = -99;
  return { mesh: m, tick() { m.visible = U.uTime.value - last < 5; }, clear() { (P.array as Float32Array).fill(-99); P.needsUpdate = true; last = -99; },
    burst(o: Solid, dir: number) { last = U.uTime.value; for (let i = 0; i < EACH; i++) { const a = Math.random() * TAU, v = 2 + Math.random() * 7; P.setXYZW(n, o.x + Math.random() * o.w, o.y + Math.random() * o.h, Math.random() * 1.1 - 0.7, last + Math.random() * 0.05); W.setXYZW(n, Math.cos(a) * v + dir * (3 + Math.random() * 6), Math.abs(Math.sin(a)) * v * 1.1 + 1.5, (Math.random() - 0.76) * 5, Math.random()); F.setXY(n, o.y, Math.floor(Math.random() * 10)); n = (n + 1) % POOL; } P.needsUpdate = W.needsUpdate = F.needsUpdate = true; } };
}

export function createExtras(): Extras {
  const group = new THREE.Group(), paper = paperMat(0.34), O = new THREE.Object3D(), kinds = new Map<string, { h: number; ids: number[] }>(), bag = new Bag(60); group.name = 'sorting-extras';
  level.solids.forEach((o, i) => {
    if (o.kind === 'bramble') { const k = `${o.h.toFixed(2)}|${o.h === 2.5 ? i % 3 : 0}`; if (!kinds.has(k)) kinds.set(k, { h: o.h, ids: [] }); kinds.get(k)!.ids.push(i); }
    if (o.kind === 'leaf' && !o.skin) { const s = bag.at(o.x); if (o.y + o.h === 6.7) hatch(s, o); else rack(s, o, o.w > 4 ? 6 : 0, o.w > 4 ? 0 : 0.9); }
  });
  bag.build(woodMat({ keep: 0.34, rim: 0.4 }), group, true);
  const bales = [...kinds.values()].map(({ h, ids }, k) => { const m = new THREE.InstancedMesh(baleGeo(h, k + 1), paper, ids.length); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); group.add(m); return { m, ids }; });
  const gone = new Uint8Array(level.solids.length), fly = flutter(), men = createStampers(); group.add(fly.mesh, men.group); let first = true, dir = 1;
  return {
    group,
    update(s, f) {
      if (s.dashT > 0) dir = s.dashDir; let far = true;
      for (const b of bales) { let moved = first; far = true; for (let j = 0; j < b.ids.length; j++) { const id = b.ids[j], o = level.solids[id], g = isGone(s, id) ? 1 : 0; if (Math.abs(o.x - f.hx) < 24 && !g) far = false; if (g !== gone[id] || first) { gone[id] = g; O.position.set(o.x + o.w / 2, o.y, 0); O.scale.setScalar(g ? 0 : 1); O.updateMatrix(); b.m.setMatrixAt(j, O.matrix); moved = true; } } if (moved) b.m.instanceMatrix.needsUpdate = true; b.m.visible = !far; }
      first = false; fly.tick(); men.update(s, f);
    },
    onEvent(e) { if (e.type === 'burst') fly.burst(level.solids[e.i!], dir); else men.onEvent(e); },
    reset() { first = true; fly.clear(); men.reset(); },
  };
}

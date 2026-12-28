/** T of World 3, The Sail Loft: a boathouse whose roof is a boat turned over, and on its whole floor a bed sheet without a mark on it. He runs through three trays of colour, the sheet creeps away under him and climbs, and in the end it hangs there, as large as the loft, full of wind. The room is in house-sail-room.ts, the sheet in house-sail-cloth.ts and sail.ts, the sea in house-sail-outside.ts. */
import * as THREE from 'three';
import type { Look, Scenery } from '../contracts';
import { SAILS } from '../sim-sail';
import { TINTS } from '../sail';
import { extras } from './house-kit';
import { cloth, path, windIn } from './house-sail-cloth';
import { SEA, door, gear, lamps, loftMat, prints, room, trays } from './house-sail-room';
import { isles, nightSea, type Isle } from './house-sail-outside';
import { C, CLOTH, PLAIN, Stuff, clamp01, ease, rbox } from './house-two-kit';

const LOOK: Partial<Look> = { key: [0xffd2a0, 0xffdcb0], keyPower: [1.0, 1.05], back: [0xff8a80, 0xffa890], backPower: [0.5, 0.8], sky: [0x6fb8a8, 0x9fd0c0], ground: [0x7a3040, 0x9a5048], hemiPower: [0.55, 0.7], fog: [60, 260], bloom: 0.5, bloomAt: 1.0, corners: 0.62, exposure: 1.05 };
const HAZE = new THREE.Color(0x3a1230);
const ISLES: Isle[] = [{ x: 2.6, z: -27, r: 5.2, h: 3.0, homes: 3, seed: 3 }, { x: 15.4, z: -33, r: 6.4, h: 3.8, homes: 4, seed: 8 }, { x: 8.6, z: -52, r: 7.5, h: 3.4, homes: 4, seed: 15 }, { x: -9, z: -14, r: 5, h: 2.6, homes: 2, seed: 21 }, { x: 26, z: -10, r: 5.4, h: 2.8, homes: 2, seed: 27 }, { x: -6, z: 9, r: 4, h: 1.4, homes: 0, seed: 33 }, { x: 23, z: 11, r: 4.4, h: 1.6, homes: 0, seed: 41 }];
export function createScenery(): Scenery {
  const group = new THREE.Group(); group.add(nightSea(SEA, ISLES, { near: 1.15, haze: HAZE, far: [45, 210], size: 700, swirl: [8, -60] })); return { group, horizon: HAZE, look: LOOK, update() {}, setQuality() {} };
}
/** His bed, moored under the great door: brass, a patchwork quilt, and a mast with nothing on it. */
function bed(mat: THREE.Material) {
  const s = new Stuff(), brass = 0xffb040, rod = (x: number, y: number, z: number, h: number, r = 0.06) => s.add(new THREE.CylinderGeometry(r, r, h, 8).translate(x, y + h / 2, z), brass, PLAIN, -0.5); s.add(rbox(0, -0.2, 0, 2.7, 0.35, 1.5, 0.05), 0x8a4a30); s.add(rbox(0, 0.15, 0, 2.6, 0.34, 1.42, 0.12, 2), 0xfff2de, CLOTH, 0.04); s.add(rbox(-1.0, 0.46, 0, 0.6, 0.24, 1.0, 0.1, 2), 0xffffff, CLOTH, 0.05);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) s.add(rbox(-0.42 + i * 0.46, 0.40, -0.48 + j * 0.48, 0.47, 0.16, 0.49, 0.03), (i + j) % 2 ? 0xf04a2a : 0xffe0a0, CLOTH, 0.05); for (const x of [-1.38, 1.38]) { const h = x < 0 ? 1.45 : 1.0; for (const z of [-0.74, 0.74]) { rod(x, -0.2, z, h); s.add(new THREE.SphereGeometry(0.12, 10, 8).translate(x, h - 0.15, z), brass, PLAIN, -0.5); } for (const z of [-0.37, 0, 0.37]) rod(x, 0, z, h - 0.4, 0.035); s.add(new THREE.CylinderGeometry(0.055, 0.055, 1.5, 8).rotateX(Math.PI / 2).translate(x, h - 0.36, 0), brass, PLAIN, -0.5); }
  rod(0.1, 0.2, 0, 2.6, 0.07); s.add(new THREE.SphereGeometry(0.13, 10, 8).translate(0.1, 2.85, 0), brass, PLAIN, -0.5); s.add(new THREE.SphereGeometry(0.17, 10, 8).translate(1.38, 1.1, 0.74), 0xffc060, PLAIN, 1.8); const m = s.mesh(mat, false); return m;
}
const DROPS = 44;
/** Drops of colour that fly from his boots. */
function drops() {
  const g = new THREE.SphereGeometry(0.075, 7, 5), m = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ roughness: 0.3, emissive: 0x2a1408 }), DROPS), P = Array.from({ length: DROPS }, () => ({ x: 0, y: -9, z: 0, vx: 0, vy: 0, vz: 0, s: 0 })), M = new THREE.Matrix4(), tone = TINTS.map(C); m.frustumCulled = false; let next = 0, live = 0; for (let i = 0; i < DROPS; i++) { m.setColorAt(i, tone[0]); m.setMatrixAt(i, M.makeScale(0, 0, 0)); }
  return { m, reset() { P.forEach(p => { p.s = 0; }); live = 1; }, splash(x: number, n: number, tint: number, hard: number, way = 0) { if (tint < 0) return; for (let i = 0; i < n; i++) { const p = P[next], a = Math.random() * 6.28, v = (0.7 + Math.random()) * hard; Object.assign(p, { x: x + Math.cos(a) * 0.15, y: 0.12, z: Math.sin(a) * 0.15, vx: Math.cos(a) * v * 1.5 + way * 2, vy: 1.8 + v * (1.2 + Math.random()), vz: Math.sin(a) * v, s: 0.5 + Math.random() * 0.8 }); m.setColorAt(next, tone[tint]); next = (next + 1) % DROPS; } m.instanceColor!.needsUpdate = true; live = 1.6; },
    update(dt: number) { m.visible = live > 0; if (live <= 0) return; live -= dt; P.forEach((p, i) => { if (p.s > 0) { p.vy -= 20 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (p.y < 0.02) p.s = 0; } m.setMatrixAt(i, M.makeScale(p.s, p.s, p.s).setPosition(p.x, p.y, p.z)); }); m.instanceMatrix.needsUpdate = true; } };
}
export function createExtras() {
  const group = new THREE.Group(), mat = loftMat(), s = new Stuff(); room(s); const all = s.mesh(mat), far = new Stuff(); isles(far, ISLES, SEA); const land = far.mesh(mat, false, false), way = door(mat), dishes = trays(mat), rig = gear(mat), linen = cloth(lamps), boat = bed(mat), spray = drops(), hit = { x: 0, k: 0 };
  group.add(all, land, way.group, dishes.group, rig.group, linen.mesh, boat, spray.m, prints()); const warm = C(0xffb060), rose = C(0xff8a78); let tint = -1;
  return extras(group, (st, f) => {
    const h = st.house!, q = h.sail!, dt = Math.min(f.dt, 0.05); tint = q.tint; hit.k = Math.max(0, hit.k - dt * 1.6); const up = ease(q.up / SAILS.lift), wind = windIn(q);
    linen.update(q, f.time, hit); rig.update(q, dt, path); dishes.update(dt); spray.update(dt); way.update(h.gift > 0 ? clamp01(h.gift * 1.4) : 0, h.push); boat.scale.setScalar(1.25); boat.position.set(9.0 + 0.1 * Math.sin(f.time * 0.4), SEA + 0.12 + 0.10 * Math.sin(f.time * 0.9), -15.5); boat.rotation.set(0.04 * Math.sin(f.time * 0.8), 0.42 + 0.05 * Math.sin(f.time * 0.3), 0.04 * Math.cos(f.time * 0.95));
    const flick = 1 + 0.05 * Math.sin(f.time * 11) * Math.sin(f.time * 3.1); lamps.set(0, 1.05, 3.4, -0.5, 1.5 * flick, warm); lamps.set(1, 14.4, 5.4, -4.0, 2.2 * flick, warm); lamps.set(2, 1.6, 5.4, -4.0, 2.2 * flick, warm); lamps.set(3, 8, 2.6, -7.2, 2.2, rose); lamps.set(4, 8, 6.2, -2.0, 1.6 * up + 0.8 * wind, warm); lamps.set(5, 8, 3.2, 3.2, 1.1, warm);
  }, { reset() { hit.k = 0; spray.reset(); }, onEvent(e) {
    if (e.type === 'dip') { dishes.stir(e.n!, e.x); spray.splash(e.x, 9, e.n!, 1.1); } else if (e.type === 'print') { if (e.i === 1) { spray.splash(e.x, 12, tint, 1.25); hit.x = e.x; hit.k = 1; } else if (e.i === 2) spray.splash(e.x, 10, tint, 0.9, 1); else if (Math.random() < 0.5) spray.splash(e.x, 1, tint, 0.5); } else if (e.type === 'ring') rig.ring();
  } });
}

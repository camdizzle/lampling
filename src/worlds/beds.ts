/** The Fleet of Beds: a wide still river under the stars, and on it everybody's beds, one behind the other to the horizon. Its shores are made of what one meets on the way to bed: slippers, chests of drawers, a four-poster, a mountain of mattresses, a towel, a night light. */
import * as THREE from 'three';
import type { Scenery } from '../contracts';
import { rng } from '../art';
import { level } from '../level';
import { BEDS_AT as A } from '../levels/beds';
import { nightAir, seaTop, skyOf } from '../sea';
import { createFloats } from '../floats';
import { dens } from './ferry-dens';
import { Build, glows, seenBy, type Glow } from './ferry-kit';
import { clump, linen } from './beds-kit';
import { Fleet, glints, heaven, hills } from './beds-fleet';
import { bank, bottom, chest, fourPoster, lampPost, plankBridge, rushBridge, slippers, tick } from './beds-land';
import { ashore, bath, nightLight, page, PAGES, stands, towels, washing } from './beds-shore';
import { C, LIGHT, SEA } from './beds-look';

/** The bed that has come ashore by the bell. */
export const BEDSIDE = { x: 232.4, y: A.SHORE, z: -2.4 };

export function createScenery(): Scenery {
  const group = new THREE.Group(), air = nightAir(SEA), k = new Build(), g: Glow[] = [], r = rng(19), Q = C.quilts, mat = linen(); group.add(skyOf(SEA));
  // 1. The landing stage. Everybody has left his slippers here.
  bank(k, r, -26, -3, A.SHORE, 6); for (let i = 0; i < 34; i++) { const x = -3 + i * 0.4415; k.box([0xd08a5a, 0xbc7850, 0xdc9c68][i % 3], 0.4, 0.14, 4.9, x + 0.22, A.SHORE - 0.14, -1.15, 0, 0.02); } for (const z of [1.2, -3.3]) { k.box(0x6a4048, 15, 0.24, 0.2, 4.5, A.SHORE - 0.4, z); for (let x = -2.5; x < 12.2; x += 3.55) { k.beam(0x6a4a48, [x, -8, z], [x, A.SHORE - 0.12, z], 0.16, 0.15, 9, 12); if (z < 0) k.ball(0x6a4a48, 0.17, x, A.SHORE + 0.02, z, 12, 0, 0.5, 8); } }
  for (let i = 0; i < 12; i++) slippers(k, -8.6 + i * 1.52 + r() * 0.2, A.SHORE, -1.5 - (i % 2) * 0.5, Q[[0, 1, 5, 2, 4, 3, 1, 0, 2, 5][i % 10]], (i % 3 ? 0.25 : Math.PI - 0.3) + (r() - 0.5) * 0.4, 1.35 + r() * 0.75); lampPost(k, g, 10.6, A.SHORE, -2.5, 3.3);
  // 2. Chests of drawers, and the four-poster behind them.
  bank(k, r, 39, 41.6, A.SHORE, 6); chest(k, 45.4, 3, -3.4, 2.4, 4, 0x2f8f86, 0.95, 3); k.behind = true; k.box(0x58b0a0, 1.7, 0.1, 1.7, 44.75, 0.42, 0, 6, 0.02); for (const z of [0.84, -0.84]) k.box(0x4aa294, 1.7, 0.68, 0.1, 44.75, 0.5, z, 6, 0.03); k.box(0x4aa294, 0.12, 0.7, 1.8, 43.98, 0.5, 0, 6, 0.03); k.behind = false; for (let i = 0; i < 5; i++) k.ball(Q[i], 0.42, 44.25 + i * 0.26, 0.9, -0.3 + (i % 2) * 0.4, 11, 0.1, 0.62, 9); fourPoster(k, g, 48.4, 55, 3.6, 2.5);
  // 3. to 5. Rushes, a mountain of mattresses, the arches.
  const [foot, w1, w2, a1, a2] = A.low.map(i => level.solids[i]); plankBridge(k, foot.x, foot.x + foot.w, 1.5, -9); for (const o of [w1, w2, a1]) rushBridge(k, r, o.x, o.x + o.w, 1.5, -5.2); plankBridge(k, a2.x, a2.x + a2.w, 3, -6); lampPost(k, g, 24, 1.5, -2.2, 3.4, 1.4);
  bank(k, r, 97.4, 113, A.SHORE, 6); for (const [x0, x1, y, h, c] of [[101.4, 113, 1.2, 0.72, 0x4a7ac0], [101.4, 113, 1.92, 0.68, 0xe0607a], [105, 113, 2.6, 0.64, 0x2f9a88], [105, 113, 3.24, 0.66, 0xe89038], [108.8, 113, 3.9, 0.66, 0x7a60c0], [108.8, 113, 4.56, 0.64, 0x4a7ac0]] as const) tick(k, x0, x1, y, h, c);
  // 6. and 7. A towel, a night light; and home.
  bank(k, r, 161, 181, A.SHORE, 6); bath(k, 168.4, A.SHORE, -2.9); nightLight(k, g, 174.4, A.SHORE, -1.7, 1.15); towels(k, 175.6, 181, A.SHORE, 2.4, [0x2f9ac0, 0xff8a70, 0xf0c050]); bank(k, r, 215, 262, A.SHORE, 6); ashore(k, g, BEDSIDE.x, BEDSIDE.y, BEDSIDE.z); nightLight(k, g, 218, A.SHORE, -3.2, 0.7);
  // Linen on the line, music in the reeds, and small lit rooms in the banks.
  washing(k, 3, 57.2, 66.2, -7.4, 3.5); washing(k, 8, 76, 83.6, -11, 3.8); washing(k, 5, 188, 196, -12, 3.6); stands(k, 124, -6.6, 2); stands(k, 139.4, -8.6, 7); stands(k, 152.6, -6.2, 9);
  dens(k, g, ([[-8.4, 2.9, 'bed'], [-12.6, 2.4, 'jars'], [99.8, 2.6, 'nest'], [104.4, 3.0, 'kettle'], [109, 2.7, 'jars'], [163.6, 2.6, 'jars'], [167.8, 3.0, 'bed'], [172.6, 2.6, 'nest'], [177.4, 3.0, 'kettle'], [217.8, 2.7, 'nest'], [222.6, 3.0, 'bed'], [227.6, 2.6, 'jars'], [232.4, 3.0, 'kettle']] as const).map(([x, w, kind], i) => ({ x, y: -2.72 - (i % 3) * 0.14, z: 1.93, w, h: w * 0.7, kind, rock: true })));
  bottom(k, -30, 262, A.DEEP); const far = new Build(); hills(far); group.add(k.pieces(mat, 34), far.mesh(mat, false, false), glows(g));
  const rushes = [clump(13, 3, 2.3, 4.2), clump(9, 8, 1.5, 3)].map(b => b.geometry()), where: { x: number; z: number; s: number }[] = []; for (let i = 0; i < 90; i++) where.push({ x: -40 + r() * 320, z: -14 - 75 * r() ** 1.4, s: 0.9 + r() * 0.7 }); for (const x of [-9, 12.9, 40.4, 98.5, 112, 160, 182, 214]) where.push({ x, z: -6.4 - r() * 2, s: 0.8 + r() * 0.4 });
  const reeds = rushes.map(q => { const m = new THREE.InstancedMesh(q, mat, where.length); m.frustumCulled = false; group.add(m); return m; }), M = new THREE.Matrix4(), T = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0);
  const fleet = new Fleet(A.WATERS_LAST, 232), stars = heaven(), balls = createFloats(12), small = createFloats(20, true); for (let i = 0; i < 60; i++) (i % 3 ? small : balls).put({ x: -15 + i * 4.4 + r() * 3, z: i % 3 ? -9 - r() * 24 : -4 - r() * 3, r: 0.24 + r() * 0.22, bed: -5.8 }); const sheets = new Build(); page(sheets); const pages = new THREE.InstancedMesh(sheets.geometry(), linen(), 26), lost = [...PAGES(4, 116, 160, 22), ...PAGES(6, 100, 114, 4)]; pages.frustumCulled = false; group.add(fleet.group, stars, pages, glints(-30, 250), balls.group, small.group);
  return { group, horizon: air.color, sea: SEA, look: LIGHT, setQuality() {}, update(f, camera) {
    air.update(f.dawn); const seen = seenBy(camera); reeds.forEach((m, j) => { let n = 0; where.forEach((q, i) => { if (i % 2 !== j || !seen(q.x, q.z, 4)) return; m.setMatrixAt(n++, M.compose(new THREE.Vector3(q.x, 0, q.z), T.setFromAxisAngle(up, i * 1.7), new THREE.Vector3(q.s, q.s * (1 + 0.02 * Math.sin(f.time * 0.8 + q.x)), q.s))); }); m.count = n; m.instanceMatrix.needsUpdate = true; });
    pages.visible = f.hx > 85 && f.hx < 192; if (pages.visible) { lost.forEach((q, i) => pages.setMatrixAt(i, M.compose(new THREE.Vector3(q.x + 0.5 * Math.sin(f.time * 0.12 + i), seaTop(q.x, q.z) + 0.04, q.z), T.setFromEuler(new THREE.Euler(0.05 * Math.sin(f.time + i), q.a + f.time * 0.03 * (i % 2 ? 1 : -1), 0.05 * Math.cos(f.time * 0.8 + i))), new THREE.Vector3().setScalar(q.s)))); pages.instanceMatrix.needsUpdate = true; }
    fleet.update(Math.min(f.dt, 0.05), f.time, f.hx, 1 - f.dawn); stars.position.x = (camera?.position.x ?? f.hx) * 0.96; (stars.material as THREE.ShaderMaterial).uniforms.uLit.value = 1 - f.dawn; balls.update(f); small.update(f);
  } };
}

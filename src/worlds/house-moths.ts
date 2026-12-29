/** B, The Moth Nursery: a hollow gall hung high in the tree, where Mother Hush's five children wait for her in the cold. Every child in bed lights its paper star and warms the room a little; when all of them sleep, the stove wakes and the frost leaves the window. Room, night and things are in the other files that begin with house-moths. */
import * as THREE from 'three';
import { mothling } from '../crumb';
import { damp } from '../actors-kit';
import type { Look, Scenery } from '../contracts';
import { BEDS } from '../levels/houses';
import { CRUMB, type Child } from '../sim-house';
import { extras } from './house-kit';
import { pose } from './house-moths-child';
import { N, nookMat } from './house-moths-kit';
import { SIZE, outside } from './house-moths-outside';
import { BEDSIZE, MATTRESS, QUILTS, SEATS, bedAt, room } from './house-moths-room';
import { airs, chair, door, mobile, quilt, signs } from './house-moths-things';

const LOOK: Partial<Look> = { key: [0xaab4ff, 0xffe0b4], keyPower: [0.8, 1.0], back: [0x7a86e0, 0xffa860], backPower: [0.5, 0.8], sky: [0x6a78c8, 0xffd8b0], ground: [0x3a2850, 0x7a4a48], hemiPower: [0.58, 0.62], fog: [90, 260], bloom: 0.5, bloomAt: 0.92, corners: 0.6, exposure: 1.08, /* on a tall window from nearer by, or the children are too small */ away: 0.8 };
export function createScenery(): Scenery {
  const group = new THREE.Group(); group.add(outside(), room());
  return { group, horizon: new THREE.Color(0x1a1740), look: LOOK, update(_f, camera) { SIZE.value = innerHeight * Math.min(devicePixelRatio, 1.75) / (2 * Math.tan((camera.fov * Math.PI) / 360)); }, setQuality() {} };
}

/** How big each child is, how fast its wings go, and how it flies: `sway` to and fro, `dip` up and down, each with its own pace. The eldest goes straight, the tall one zigzags, the round one works hard for every inch, the sleepy one drifts and nods, and Crumb hops. */
const KIDS = [{ size: 1.42, beat: 4, sway: [0.03, 1.1], dip: [0.05, 2.2] }, { size: 1.3, beat: 5.6, sway: [0.2, 3.1], dip: [0.04, 6.2] }, { size: 1.32, beat: 8.5, sway: [0.03, 2], dip: [0.13, 4.2] }, { size: 1.24, beat: 3, sway: [0.17, 0.9], dip: [0.16, 0.8] }, { size: 0.98, beat: 10.5, sway: [0.07, 5.3], dip: [0.12, 7.4] }];
export function createExtras() {
  const group = new THREE.Group(), mat = nookMat(), way = door(mat), stars = mobile(mat), seat = chair(mat), air = airs(), tell = signs(), covers = BEDS.map((_, i) => quilt(i, mat)); for (const q of covers) group.add(q.mesh);
  group.add(way.group, stars.group, stars.sparks, seat.group, air.group, tell.group);
  const kids = BEDS.map((_, i) => { const m = mothling(KIDS[i].size, QUILTS[i], i, false); group.add(m.group); return { m, p: pose(), z: SEATS[i].z, dx: 0, dy: 0, up: 0, yawn: 9, turn: 1, ox: 0, oy: 0 }; }); let cosy = 0, heat = 0, bed = 0, live: Child[] | null = null; const spots = BEDS.map((_, i) => bedAt(i)), lit = (i: number) => !!live && (live[i].mode === 'asleep' || live[i].mode === 'yours');
  const reset = () => { cosy = 0; heat = 0; bed = 0; stars.reset(); way.reset(); tell.reset(); kids.forEach((k, i) => { Object.assign(k, { z: SEATS[i].z, dx: 0, dy: 0, up: 0, yawn: 9, turn: 1, ox: 0, oy: 0 }); Object.assign(k.p, pose(), { cold: 1, wrap: 1 }); }); }; reset();
  return extras(group, (s, f) => {
    const h = s.house!, all = h.moths!, dt = Math.min(f.dt, 0.05), T = f.time, gift = h.gift > 0; live = all; bed = 0; for (let i = 0; i < 5; i++) if (lit(i)) bed++;
    cosy = damp(cosy, gift ? 1 : 0.16 + 0.12 * bed, gift ? 1.1 : 1.5, dt); heat = damp(heat, gift ? 1 : 0.14 + 0.11 * bed, gift ? 1.4 : 1.2, dt); N.uCosy.value = cosy; N.uMoon.value = 1 - 0.55 * cosy;
    way.update(gift, h.push, dt); air.update(T, heat); seat.rock(0.05 * Math.sin(T * 1.25) * (0.35 + 0.65 * cosy)); N.uStars.value = stars.update(T, dt, lit) / 5;
    // In a crowd they make room for each other, so that every face can be seen.
    for (let i = 0; i < 5; i++) { const a = all[i], k = kids[i]; let px = 0, py = 0; if (a.mode === 'follow') for (let j = 0; j < 5; j++) { const b = all[j]; if (j === i || b.mode !== 'follow') continue; const ex = a.x + k.ox - b.x - kids[j].ox, ey = (a.y + k.oy - b.y - kids[j].oy) * 1.1, d = Math.hypot(ex, ey), push = Math.max(0, 1.05 - d); px += push * (d > 0.02 ? ex / d : i > j ? 1 : -1); py += push * (d > 0.02 ? ey / d : 0.3); } k.ox = damp(k.ox, Math.max(-0.65, Math.min(0.65, k.ox + px * 0.9)) * (a.mode === 'follow' ? 0.97 : 0), 5, dt); k.oy = damp(k.oy, Math.max(-0.25, Math.min(0.75, k.oy + py * 0.9)) * (a.mode === 'follow' ? 0.97 : 0), 5, dt); }
    for (let i = 0; i < 5; i++) {
      const c = all[i], k = kids[i], K = KIDS[i], p = k.p, st = SEATS[i], lies = c.mode === 'asleep', going = c.mode === 'bed', waits = c.mode === 'wait', sits = waits && Math.abs(c.x - st.x) < 0.25 && Math.abs(c.vx) < 0.3, at = spots[i], S = BEDSIZE[i];
      // In bed its head comes to rest on the pillow; on its seat it sits; else it flies in its own way.
      const tx = lies ? at[0] + 0.14 * S - c.x : sits ? st.x - c.x : K.sway[0] * Math.sin(T * K.sway[1] + i), ty = lies ? at[1] + (MATTRESS + 0.05) * S + 0.13 * K.size - c.y : sits ? st.y + 0.21 * K.size - c.y : (K.dip[0] * (i === 2 || i === 4 ? Math.abs(Math.sin(T * K.dip[1])) * 2 - 1 : Math.sin(T * K.dip[1] + i))); k.dx = damp(k.dx, tx, lies ? 5 : 7, dt); k.dy = damp(k.dy, ty, lies ? 5 : 7, dt);
      k.z = damp(k.z, lies || going ? at[2] + 0.02 : waits ? (sits ? st.z : -0.75) : c.mode === 'yours' ? -0.36 : -0.45 - 0.09 * i, lies ? 6 : 4, dt); k.m.group.position.set(c.x + k.dx + k.ox, c.y + k.dy + k.oy, k.z);
      if (Math.abs(c.vx) > 0.4 && !lies) k.turn = damp(k.turn, Math.sign(c.vx), 7, dt); else if (waits) k.turn = damp(k.turn, Math.max(-1, Math.min(1, (f.hx - c.x) * 0.5)), 3, dt); k.yawn += dt; const y = k.yawn, wide = y < 1.5 && !lies ? Math.sin((y / 1.5) * Math.PI) : 0;
      p.cold = damp(p.cold, waits ? 1 - 0.7 * c.heat : 0, 5, dt); p.wrap = damp(p.wrap, waits ? 1 - 0.35 * c.heat : 0, 6, dt); p.asleep = damp(p.asleep, lies ? 1 : 0, 6, dt); p.flap = damp(p.flap, lies ? 0 : waits ? (sits ? 0 : 0.45) : going ? 0.6 : 1, 8, dt); p.beat = K.beat * (going ? 0.7 : 1); p.turn = k.turn; p.vx = damp(p.vx, lies || waits ? 0 : c.vx * 0.55, 6, dt); p.vy = damp(p.vy, lies || waits ? 0 : c.vy * 0.4, 6, dt);
      p.yawn = Math.max(wide, going ? 0.5 * Math.min(1, c.t * 2) : 0); p.smile = damp(p.smile, (c.mode === 'follow' && c.t < 1.3) || (c.mode === 'yours' && c.t < 3.5) ? 1 : 0, 9, dt); const dx = f.hx - c.x, dy = f.hy + 0.6 - c.y, l = Math.hypot(dx, dy) || 1; p.lx = damp(p.lx, dx / l, 5, dt); p.ly = damp(p.ly, (dy / l) * 0.8, 5, dt); p.glow = lies ? 1.25 : 1;
      tell.update(i, c.mode, c.heat, c.x + k.dx + k.ox, c.y + k.dy + k.oy, k.z, T, dt); k.m.pose(T, p); k.up = damp(k.up, lies ? 1 : 0, lies ? 4 : 5, dt); covers[i].set(k.up, Math.sin(T * 1.9 + i));
    }
  }, { reset, onEvent(e) { if (e.type === 'join') tell.join(e.i ?? 0); if (e.type === 'lost') tell.lose(e.i ?? 0); if (e.type !== 'tucked') return; const i = e.i ?? CRUMB; stars.send(i, e.x, e.y); /* A yawn goes round. */ for (let j = 0; j < 5; j++) if (j !== i) kids[j].yawn = -0.25 - 0.22 * ((j + i) % 5); } });
}

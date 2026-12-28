/** The Late Ferry: she herself, the hills that carry him, the boat, the buoy and the gate, and whatever else moves there. */
import * as THREE from 'three';
import type { Extras } from '../contracts';
import { createFerry } from '../ferry-body';
import { level } from '../level';
import { FERRY_AT } from '../levels/ferry';
import { FERRY } from '../sim-ferry';
import { Hills, type Loose } from './ferry-hills';
import { Drifters, Foam, boat, buoy, gate } from './ferry-things';

export function createExtras(): Extras {
  const group = new THREE.Group(), her = createFerry(), all = level.solids.map((o, i) => ({ o, i })), ships = all.filter(q => q.o.bow), foam = new Foam(), drift = new Drifters(-20, 262); group.add(her.group, foam.mesh, drift.group);
  const mine = all.filter(q => q.o.kind === 'float' && q.o.h > 2), hills = new Hills(mine.map(({ o }, j): Loose => ({ x: o.x + o.w / 2, z: 0, s: 1, wide: o.w / 4.6, c: 2, side: j % 2 ? 0.62 : -0.62, tree: 1, rest: 0 }))); group.add(hills.group);
  const floats = all.filter(q => q.o.kind === 'float' && q.o.h < 2).map(q => ({ ...q, m: q.i === FERRY_AT.boat ? boat() : buoy() })), door = gate(), sill = level.solids[FERRY_AT.gate]; for (const q of floats) { q.m.position.set(q.o.x + q.o.w / 2, 0, 0); group.add(q.m); } door.position.set(sill.x + sill.w / 2, 0, 0); group.add(door); let up = 0;
  return { group, reset() { up = 0; }, onEvent(e) { if (e.type === 'horn') her.toot(); }, update(s, f) {
    const n = s.noon!; let best = ships[0], d = 1e9; for (const q of ships) { const x = q.o.x + n.x[q.i] + q.o.w / 2, e = Math.abs(x - s.x); if (e < d) { d = e; best = q; } }
    const { o, i } = best, v = n.adrift!.v[i], swims = n.y[i] > 0.02, way = n.adrift!.way[i], mid = o.x + n.x[i] + o.w / 2, k = Math.min(1, (n.tide!.h - (o.draught ?? FERRY.draught) - o.y) / 0.6); her.group.position.set(mid, o.y + n.y[i], 0);
    her.update({ time: f.time, dt: f.dt, v, face: way, steam: swims ? 0.4 + Math.abs(v) / 8 : 0.12, awake: swims ? (way ? 1 : 0.55) : 0, lean: swims ? 0.012 * Math.sin(f.time * 0.9) + 0.075 * Math.max(0, 1 - k) : 0.075 }); foam.update(f.dt, mid + (Math.sign(v) * o.w) / 2, mid, v, swims);
    hills.update(0, j => ({ y: mine[j].o.y + n.y[mine[j].i], afloat: 0 })); for (const q of floats) { q.m.position.y = q.o.y + n.y[q.i]; q.m.rotation.z = n.y[q.i] > 0 ? 0.02 * Math.sin(f.time * 1.1 + q.i) : 0; }
    up += ((n.sill![FERRY_AT.gate] ? 1 : 0) - up) * (1 - Math.exp(-4 * f.dt)); door.position.y = 3.05 * up; drift.update(f.time, f.hx);
  } };
}

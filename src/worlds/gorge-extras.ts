/** The Deep End: she herself, first far back in her slit and seen from the front, then broadside in his way; the moss, the two boats, the gate, the buoy, and three who want to go home. */
import * as THREE from 'three';
import type { Extras } from '../contracts';
import { BOW, createFerry } from '../ferry-body';
import { level } from '../level';
import { GORGE_AT } from '../levels/gorge';
import { FERRY, isBack } from '../sim-ferry';
import { seaTop } from '../sea';
import { Foam, boat, buoy } from './ferry-things';
import { stuff } from './ferry-kit';
import { SLITS } from './gorge-rock';
import { guests, harbourGate, moss } from './gorge-things';

const SEATS = [[-2.4, 0], [2.5, 0], [-9.4, 0]], M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), A = new THREE.Vector3(), B = new THREE.Vector3();
export function createExtras(): Extras {
  const group = new THREE.Group(), her = createFerry(), foam = new Foam(), O = level.solids, me = O[GORGE_AT.ship], floats = [boat(), boat(), buoy()], at = [GORGE_AT.boat, GORGE_AT.house, GORGE_AT.buoy], sill = O[GORGE_AT.gate], door = harbourGate(sill.mark ?? 4); group.add(her.group, foam.mesh, door, ...floats);
  const pads = level.solids.map((o, i) => ({ o, i })).filter(q => q.o.kind === 'float' && !at.includes(q.i)), mat = stuff(), soft = new THREE.InstancedMesh(moss(), mat, pads.length); soft.frustumCulled = false; soft.receiveShadow = true; group.add(soft); door.position.set(sill.x + sill.w / 2, 0, 0); floats.forEach((m, i) => m.position.set(O[at[i]].x + O[at[i]].w / 2, 0, 0));
  const who = guests([[0x3a8ac0, 0xee4030], [0xf0a030, 0x2a8a7a], [0x8a5ac0, 0xffd060]]), hop = [0, 0, 0]; group.add(...who); let up = 0, out = 0, eyes = 0;
  return { group, reset() { up = 0; out = 0; hop.fill(0); }, onEvent(e) { if (e.type === 'horn') her.toot(); }, update(s, f) {
    const n = s.noon!, i = GORGE_AT.ship, y = me.y + n.y[i], back = isBack(s, i), k = back ? THREE.MathUtils.smootherstep(n.ferry!.come[i] / FERRY.come, 0, 1) : 1, mid = me.x + n.x[i] + me.w / 2, v = n.adrift!.v[i], way = n.adrift!.way[i], j = 1 - k;
    // In her corner she lies bow-on, and nods. Called, she comes out and swings round in one long curve.
    const yaw = BOW * j, cx = SLITS[0].x + (mid - SLITS[0].x) * k ** 1.4, cz = -3.25 - (back ? 24.5 - 3.25 : 0) * j, c = Math.cos(yaw), q = Math.sin(yaw); her.group.rotation.y = yaw; her.group.position.set(cx + 3.25 * q, y + (back ? 0.06 * Math.sin(f.time * 0.7) : 0), cz + 3.25 * c);
    const deep = level.blooms.slice(0, 3).filter((_, b) => s.blooms[b]).length, aboard = n.ferry!.guest.filter(g => g >= 9).length; eyes += ((back && !n.ferry!.come[i] ? 0.12 + 0.16 * deep : way ? 1 : 0.6) - eyes) * (1 - Math.exp(-2 * f.dt)); out = s.won ? out + f.dt : 0;
    her.update({ time: f.time, dt: f.dt, v: back ? 7 * k * j * 4 : v, face: way || (n.ferry!.come[i] ? 1 : 0), awake: eyes, steam: 0.3 + Math.abs(v) / 8 + (back && n.ferry!.come[i] ? 0.6 : 0), lean: 0.012 * Math.sin(f.time * 0.8), lamps: Math.max(0, 0.34 + 0.22 * aboard - out * 0.22) }); if (!back) foam.update(f.dt, mid + (Math.sign(v) * me.w) / 2, mid, v, true); else foam.update(f.dt, 0, 0, 0, false);
    who.forEach((m, g) => { const on = n.ferry!.guest[g] >= 9, home = level.guests![g]; hop[g] = on ? Math.min(1, hop[g] + f.dt / 0.8) : 0; const h = hop[g], t = h * h * (3 - 2 * h), X = mid + SEATS[g][0], Y = y + 5; m.position.set(home.x - 0.3 + (X - home.x + 0.3) * t, home.y + (h ? 0 : 0) + (Y - home.y) * t + 1.5 * 4 * t * (1 - t) + 0.55 * (1 - t), -0.95); m.rotation.z = 0.05 * Math.sin(f.time * 1.3 + g * 2) - 0.4 * Math.sin(t * Math.PI); m.scale.setScalar(1 + 0.018 * Math.sin(f.time * 1.7 + g)); });
    floats.forEach((m, b) => { const o = O[at[b]], w = n.y[at[b]] > 0; m.position.y = o.y + n.y[at[b]]; m.rotation.z = w ? 0.02 * Math.sin(f.time * 1.1 + b) : 0; });
    let m = 0; pads.forEach(({ o, i: p }, b) => { const x = o.x + o.w / 2; if (Math.abs(x - f.hx) > 34) return; const swims = n.y[p] > 0, tilt = swims ? 0.6 * (seaTop(x + 1.5) - seaTop(x - 1.5)) / 3 : 0; soft.setMatrixAt(m++, M.compose(A.set(x, o.y + n.y[p], 0), Q.setFromEuler(E.set(0, b % 2 ? 0 : 0, tilt)), B.set(o.w / 4.1, 1, 1))); }); soft.count = m; soft.instanceMatrix.needsUpdate = true;
    up += ((n.sill![GORGE_AT.gate] ? 1 : 0) - up) * (1 - Math.exp(-2.4 * f.dt)); door.position.y = 9.4 * up;
  } };
}

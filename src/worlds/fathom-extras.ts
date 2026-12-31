/** Nana Fathom, the harbour: what moves. The quays, each where the simulation has it, a little unsteady on the water; the ropes between them; the seat on the hook with its wire and its little wagon up on the crane's arm; the church bell, which only the jerk of the rope rings; the light of the lanterns that go along; foam and drops. */
import * as THREE from 'three';
import { clamp, smooth } from '../actors-kit';
import type { Extras } from '../contracts';
import { F } from '../levels/fathom';
import { level } from '../level';
import { blow, galeMesh } from './airy-extras';
import type { State } from '../sim';
import { noonAt } from '../sim-noon';
import { swingOf, train } from '../sim-tow';
import { FLAME, Kit, METAL, PLANK } from './town-kit';
import { CREAM, DARK } from './town-kit-houses';
import { glows, type Glow } from './town-kit-things';
import { ARM } from './fathom-near';
import { BACK, BELL, QUAYS, bell, buildQuay } from './fathom-quays';
import { createDrops, createFoam, createRopes, type Rope } from './fathom-ropes';
import { C } from './fathom-look';

/** The flames of a mesh, each by its middle: what burns on a quay takes its light along. */
function flames(m: THREE.Mesh): [number, number, number][] {
  const p = m.geometry.attributes.position, k = m.geometry.attributes.aK, out: { x: number; y: number; z: number; n: number }[] = [];
  for (let i = 0; i < p.count; i += 3) { if (k.getX(i) !== FLAME || k.getY(i) < 1.4) continue; const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)], o = out.find(q => Math.hypot(q.x - x, q.y - y, q.z - z) < 0.9); if (o) { o.x += (x - o.x) / ++o.n; o.y += (y - o.y) / o.n; o.z += (z - o.z) / o.n; } else out.push({ x, y, z, n: 1 }); } return out.map(o => [o.x, o.y, o.z]);
}
/** The seat: a board on four ropes, a ring, and the big hook, which holds it. Its board is at 0. */
function seat() {
  const k = new Kit(); k.box(C.roofs[0], 2.4, 0.16, 1.2, 0, -0.2, 0, PLANK); k.box(0xffdcae, 2.4, 0.1, 1.24, 0, -0.06, 0, PLANK); for (const x of [-1.05, 1.05]) k.box(C.roofs[1], 0.12, 0.3, 1.3, x, -0.3, 0, METAL);
  for (const x of [-1, 1]) for (const z of [-0.5, 0.5]) k.beam(C.rope, [x, 0, z], [x * 0.06, 3, z * 0.1], 0.035, 0.035, 5); k.rope(CREAM, Array.from({ length: 9 }, (_, i) => [Math.sin(i * 0.785) * 0.17, 3.12 + Math.cos(i * 0.785) * 0.17, 0]), 0.05, 14, 5, METAL);
  k.rope(0xffb030, [[-0.34, 3.45, 0], [-0.3, 3.16, 0], [0, 3.0, 0], [0.32, 3.2, 0], [0.3, 3.62, 0], [0.02, 3.86, 0], [0, 4.2, 0]], t => 0.07 + 0.07 * Math.sin(Math.PI * Math.min(1, t * 1.2)), 22, 8, METAL, 0.18); k.turn(C.roofs[0], [[0.001, 4.1], [0.3, 4.2], [0.36, 4.5], [0.2, 4.72], [0.001, 4.76]], 0, 0, 0, 12, 0, 0.05); const m = k.build(true, true); m.matrixAutoUpdate = true; return m;
}
function wagon() { const k = new Kit(); k.box(DARK, 1.1, 0.22, 0.5, 0, -0.32, 0, METAL); k.box(C.roofs[0], 0.7, 0.3, 0.42, 0, -0.6, 0, METAL); for (const x of [-0.36, 0.36]) { k.push(x, 0.02, 0.22).tilt(Math.PI / 2, 0); k.turn(0xffb030, [[0.001, 0], [0.24, 0], [0.24, 0.1], [0.001, 0.12]], 0, 0, 0, 12, METAL); k.pop(); } const m = k.build(true, true); m.matrixAutoUpdate = true; return m; }

export function createExtras(): Extras {
  const group = new THREE.Group(), all = QUAYS.map((q, n) => { const m = buildQuay(n), v = { m, q, i: q.i, w: q.end - q.x, tilt: 0, vt: 0, x: 0, k: 0, sag: [1.1, 0.9], hum: 0 }; group.add(m); return v; }), chair = seat(), cart = wagon(), clapper = new Kit(); group.add(chair, cart); bell(clapper);
  const tower = clapper.build(true, true); tower.matrixAutoUpdate = true; tower.position.set(BELL.x, BELL.y, BELL.z); const church = all.find((_, n) => n === 6)!; church.m.add(tower);
  const lights: Glow[] = [], of: number[] = []; all.forEach((a, n) => flames(a.m).forEach(([x, y, z]) => { lights.push({ x, y, z: z + 0.25, s: 1.6, c: 0xff9a3a, a: 0.4 }); of.push(n); })); const glow = glows(lights), at = glow.mesh.geometry.attributes.aP as THREE.InstancedBufferAttribute; group.add(glow.mesh);
  const ropes = createRopes(26), gale = level.sweep ? galeMesh() : null, drops = createDrops(F.sea), foam = createFoam(16, F.sea); if (gale) group.add(gale); group.add(ropes.mesh, drops.points, foam.mesh);
  const hook = level.solids.findIndex(o => o.kind === 'tow' && o.my !== undefined), H = level.solids[hook]; let hum = 0, first = true;
  /** The other end of the rope of each quay: the next one, or behind the pier to the row after it, or up on her tail. */
  const Z = [0.72, BACK + 0.6], line = (a: typeof all[number], k: 0 | 1): Rope => { const n = all.indexOf(a), b = all[n + 1], near = !!b && b.q.x - a.q.end < 7, x0 = a.q.end - 0.5 + a.x, y0 = a.q.top + 0.5 + a.m.position.y; return near ? { a: [x0, y0, Z[k]], b: [b.q.x + 0.5 + b.x, b.q.top + 0.5 + b.m.position.y, Z[k]], sag: a.sag[k], hum: a.hum, r: 0.075 } : b ? { a: [x0, y0, Z[1] - (k ? 0.7 : 0)], b: [b.q.x + 0.5 + b.x, b.q.top + 0.5, Z[1] - (k ? 0.7 : 0) - 0.3], sag: 0.15 + 0.35 * a.sag[k], hum: a.hum * 0.6, r: 0.075 } : { a: [x0, y0, Z[k]], b: [F.foot + 3.6, 2.7, -8.4 + k * -0.8], sag: 0.25 + 0.4 * a.sag[k], hum: a.hum, r: 0.1 }; };
  const spray = (x: number, y: number, z: number, n: number, up: number, wide: number, along = 0) => { for (let i = 0; i < n; i++) drops.add(x + (Math.random() - 0.5) * wide, y, z + (Math.random() - 0.5) * 0.5, along + (Math.random() - 0.5) * 2.6, up * (0.4 + Math.random() * 0.8), (Math.random() - 0.3) * 1.6, 0.05 + Math.random() * 0.09); };
  const pieces = () => train().filter(p => !p.seat);
  return {
    group,
    update(s: State, f) {
      const t = s.noon!.tow!, dt = Math.min(f.dt, 0.05), T = f.time; drops.size(innerHeight * devicePixelRatio / (2 * Math.tan(0.28))); if (first) { for (const a of all) a.x = noonAt(s, a.i)[0]; first = false; }
      const seam: [number, number, number, number][] = [], strings: Rope[] = [];
      all.forEach((a, n) => {
        const [x, y] = noonAt(s, a.i), v = dt > 0 ? (x - a.x) / dt : 0; a.x = x; const here = Math.abs(a.q.x + a.w / 2 + x - f.hx) < 38; a.m.visible = here; a.k += (clamp(Math.abs(v) / 5, 0, 1) - a.k) * (1 - Math.exp(-dt * (Math.abs(v) > 0.5 ? 14 : 2.4)));
        // It leans back when it is pulled, nods when it stops, and gives on the side he stands on. His own floor stays where the rule has it: only a hair of all this.
        const on = s.ride >= 0 && level.solids[s.ride]?.group === level.solids[a.i].group && level.solids[a.i].group !== undefined, j = t.jerk[a.i], lean = (on ? -(f.hx - (a.q.x + x + a.w / 2)) * 0.0011 : 0) + (v > 1 ? 0.007 : 0) - (j > 0 && j < 1.6 ? 0.009 * Math.exp(-j * 2.5) * Math.cos(j * 8) : 0) + 0.0022 * Math.sin(T * 0.9 + n * 1.7); a.vt += ((lean - a.tilt) * 60 - a.vt * 9) * dt; a.tilt += a.vt * dt;
        a.m.position.set(a.q.x + x, y + 0.012 * Math.sin(T * 1.1 + n * 2.1), 0); a.m.rotation.z = a.tilt; const mid = a.w / 2; a.m.position.y -= Math.sin(a.tilt) * mid;
        const pulls = t.due[a.i] > 0 && t.due[a.i] <= 0.26 || (t.ran[a.i] >= 0 && j < 0), next = all[n + 1], near = next && next.q.x - a.q.end < 7, gap = near ? next.q.x + next.x - a.q.end - x : 8, slack = near ? Math.min(1.75, 0.62 * Math.sqrt(Math.max(0, 6.9 - gap) * Math.max(1, gap))) : 1.1, tight = pulls || (near && gap > 6.4);
        a.hum = tight ? Math.min(1, a.hum + dt * 9) : a.hum * Math.exp(-dt * 3.2); for (const k of [0, 1] as const) a.sag[k] += ((tight ? 0.02 : slack * (k ? 0.85 : 1)) - a.sag[k]) * (1 - Math.exp(-dt * (tight ? 22 : 3))); if (here || (next && Math.abs(next.q.x - f.hx) < 38)) strings.push(line(a, 0), line(a, 1));
        if (here) seam.push([a.q.x + x, a.w, a.k, -0.4]); if (n === 6) tower.rotation.z = -swingOf(j < 0 ? (v > 0.5 ? 0.18 : 0) : j) * 0.75 + (v > 0.5 ? 0.2 : 0);
        // While it runs, water comes up at its bow.
        if (here && Math.abs(v) > 3 && Math.random() < dt * 34) spray(a.q.x + x + a.w + 0.1, F.sea + 0.1, 0, 1, 3.4, 0.4, 2.4);
      });
      of.forEach((n, i) => { const a = all[n], g = lights[i], c = Math.cos(a.tilt), q = Math.sin(a.tilt); at.setXYZW(i, a.m.position.x + g.x * c - g.y * q, a.m.position.y + g.y * c + g.x * q, g.z, a.m.visible ? g.s : 0); }); at.needsUpdate = true;
      // The seat, its wire, and the wagon that goes along above it. It swings a little on the way.
      const [hx, hy] = noonAt(s, hook), cx = H.x + H.w / 2 + hx, cy = H.y + H.h + hy, up = clamp(hy / 3, 0, 1), way = clamp(hx / F.lift.over, 0, 1), near = Math.abs(cx - f.hx) < 40; hum += ((t.on[hook] > 0 && t.on[hook] < 1 ? 1 : 0.15 * up) - hum) * (1 - Math.exp(-dt * 5)); chair.visible = cart.visible = near; const sway = 0.035 * up * Math.sin(T * 1.7) + 0.05 * Math.sin(way * Math.PI); chair.position.set(cx, cy, 0); chair.rotation.z = sway; chair.rotation.x = 0.02 * up * Math.sin(T * 1.2);
      cart.position.set(cx, ARM + 0.05, -1.4 + 0.02); if (near) strings.push({ a: [cx - Math.sin(sway) * 4.7, cy + 4.7, 0], b: [cx, ARM - 0.5, -1.4], sag: 0, hum, r: 0.045, wire: true });
      ropes.set(strings); if (gale) blow(gale, s, f); foam.set(seam); drops.update(dt); void smooth;
    },
    onEvent(e) {
      const a = all.find(q => q.i === e.i); if (e.type === 'rope' && a) { a.hum = 1; const n = all.indexOf(a), b = all[n + 1], x0 = a.q.end + a.x, x1 = b ? Math.min(b.q.x + b.x, x0 + 7) : x0 + 5; for (let i = 0; i < 16; i++) drops.add(x0 + ((i + Math.random()) / 16) * (x1 - x0), a.q.top + 0.3 - Math.sin((i / 16) * 3.14) * 0.5, 0.72, (Math.random() - 0.5) * 1.6, 1.5 + Math.random() * 2.8, (Math.random() - 0.3) * 1.4, 0.05 + Math.random() * 0.07); }
      if (e.type === 'lurch' && a) { spray(a.q.x + a.x + a.w, F.sea + 0.1, 0.1, 14, 5, 0.9, 2.2); spray(a.q.x + a.x, F.sea + 0.1, 0.1, 8, 3, 0.6, -0.8); } if (e.type === 'hook') spray(e.x, e.y + 3, 0, 5, 1.5, 0.6);
    },
    reset() { first = true; drops.clear(); for (const a of all) { a.hum = 0; a.k = 0; } void pieces; },
  };
}

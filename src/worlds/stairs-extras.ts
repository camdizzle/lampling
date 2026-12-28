/** The Sea on the Stairs: whatever moves there. The trees that open when the water comes, the lids it lifts off the wells, a boat that has hung dry, a kettle, a hand at a shutter, the frogs; and how far the sea has run up the stairs (`RUN`), which every pane on the hill asks. */
import * as THREE from 'three';
import type { Extras } from '../contracts';
import { level } from '../level';
import { CROWNS, H, LIDS, PIPE } from '../levels/stairs';
import { seaTop } from '../sea';
import { Frogs, Dragonflies } from './stairs-life';
import { RUN, steam, stuff } from './stairs-kit';
import { HOUSE, boat, hand, kettle, lid, shutter, trees } from './stairs-things';

/** How fast the light runs up the hill ahead of the water, how high it goes, and when each crown begins to open before it holds him. */
const FAST = 6.2, TOP = 28, EARLY = 0.75;
const ease = (k: number) => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); };

export function createExtras(): Extras {
  const group = new THREE.Group(), mat = stuff(), wood = trees(), lids = [lid(PIPE.well[1] - PIPE.well[0]), lid(PIPE.last[1] - PIPE.last[0])].map(k => k.mesh(mat, false)), row = boat().mesh(mat), pot = kettle().mesh(mat), doors = [shutter().mesh(mat), shutter().mesh(mat)], arm = hand().mesh(mat), puff = steam(10, 0xffffff, 0xfff0b0, 0.42), frogs = new Frogs(mat), flies = new Dragonflies();
  group.add(wood.mesh, ...lids, row, pot, ...doors, arm, puff, frogs.group, flies.group);
  doors.forEach((d, i) => { d.position.set(HOUSE.x + (i ? 2.85 : 0.95), HOUSE.y + 1.86, 1.52); }); pot.position.set(HOUSE.x - 2.1, HOUSE.y + 0.72, -2.1);
  const wide = CROWNS.map(([, , , y1], i) => (y1 === H.nest ? 0 : 0.9 + i * 0.28)), M = new THREE.Matrix4(), near = RUN.near.value; let open = 0, front = -99, sing = 0;
  return { group,
    reset() { front = RUN.front.value = RUN.gone.value = -99; near.w = 0; open = 0; wood.open.fill(0); frogs.reset(); },
    onEvent(e) { if (e.type === 'bloom' && e.i !== undefined && !level.blooms[e.i].tide) near.set(level.blooms[e.i].x, level.blooms[e.i].y, 9, 1.6); if (e.type === 'tide' || e.type === 'land' || e.type === 'clink') frogs.startle(e.x ?? 0, e.type === 'tide' ? 60 : 3.4); },
    update(s, f) {
      const t = s.noon!.tide!, on = t.by === 0, w = on ? s.woke[0] : 0, dt = f.dt;
      front = on ? Math.min(TOP, Math.max(front, H.asleep) + FAST * dt) : -99; RUN.front.value = front; RUN.gone.value = on ? t.h + 0.1 : -99; near.w = Math.max(0, near.w - dt * 0.45);
      for (let i = 0; i < CROWNS.length; i++) { const want = on ? ease((w - Math.max(0, wide[i] - EARLY)) / EARLY) : 0; wood.open[i] += (want - wood.open[i]) * (1 - Math.exp(-14 * dt)); }
      lids.forEach((m, i) => { const n = LIDS[i], o = level.solids[n], up = s.noon!.y[n], q = up > 0.05 ? 1 : 0; m.position.set(o.x + o.w / 2, o.y + o.h + up + q * 0.05 * Math.sin(f.time * 1.3 + i), 0); m.rotation.z = q * 0.03 * Math.sin(f.time * 0.9 + i * 2); });
      // It hangs in its ropes and swings a little; then it swims, and pulls at them.
      const x = -4.3, z = -2.7, dry = 8.1, sea = seaTop(x, z), wet = ease((sea - dry + 0.6) / 0.6); row.position.set(x + 0.12 * Math.sin(f.time * 0.6) * (1 - wet) + 0.25 * Math.sin(f.time * 0.5) * wet, Math.max(dry, sea), z); row.rotation.set(0.05 * Math.sin(f.time * 0.8 + 1), 0.12 * Math.sin(f.time * 0.33), 0.04 * Math.sin(f.time * (0.7 + 0.5 * wet)));
      // Somebody up here is awake early: the kettle begins to sing as he comes, and a hand opens one shutter.
      const here = s.x > 88 ? 1 : 0; sing += (here - sing) * (1 - Math.exp(-0.9 * dt)); pot.rotation.z = 0.03 * sing * Math.sin(f.time * 31) * (0.5 + 0.5 * Math.sin(f.time * 2.1)); for (let i = 0; i < 10; i++) { const k = (f.time * 0.42 + i / 10) % 1, r = sing * (0.12 + 0.42 * k) * Math.min(1, (1 - k) * 2.6) * Math.min(1, k * 8); M.makeScale(r, r, r).setPosition(pot.position.x - 0.66 - k * 0.5 + 0.12 * Math.sin(k * 8 + i), pot.position.y + 0.5 + k * 1.9, pot.position.z + 0.02 * i); puff.setMatrixAt(i, M); } puff.instanceMatrix.needsUpdate = true; puff.visible = sing > 0.02;
      const want = s.x > 95.5 || on ? 1 : 0; open += (want - open) * (1 - Math.exp(-1.6 * dt)); const a = ease(open) * 2.6; doors[0].rotation.y = -0.02 - a; doors[1].rotation.y = Math.PI + 0.02 + (on ? ease((w - 0.8) / 1.2) * 2.6 : 0); const wave = Math.sin(Math.PI * Math.min(1, open * 1.02)); arm.position.set(HOUSE.x + 0.95 + 0.8 * Math.cos(a) + 0.12, HOUSE.y + 2.6, 1.5 + 0.5 * wave); arm.visible = wave > 0.06 && open < 0.985;
      frogs.update(s, f, on ? t.h : -99); frogs.group.visible = !on || t.h < 9.6; flies.update(s, f, on ? t.h : -99); flies.group.visible = s.y > 1.5;
    } };
}

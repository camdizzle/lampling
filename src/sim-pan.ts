/** Two pans on one rope (`pan`): the heavier goes down, the lighter comes up. He weighs 1, the creature that sits on one (`load`) 2 as long as it is there, and something may lie on one for good (`weigh`).
 * `my`: how far each may go from its place, up and down. With nobody on either, and nothing on them, they hang level. */
import { level } from './level';
import { clamp, every, type Rule } from './sim-base';
import type { State } from './sim';

declare module './sim-base' { interface NoonState { pan?: { /** which way each was last sent: -1, 0, 1 */ way: number[]; /** seconds a pan still stays where it is after he has left it */ rest: number[] } } }
export const PANS = { speed: 3.4, keen: 4, rest: 1.6, creature: 2 };
const weight = (s: State, i: number) => { const o = level.solids[i]; return (s.ride === i ? 1 : 0) + (o.weigh ?? 0) + (o.load !== undefined && s.enemies[o.load].alive ? PANS.creature : 0); };
export const PAN: Rule = {
  start(n) { n.pan = { way: n.x.map(() => 0), rest: n.x.map(() => 0) }; for (const i of every('pan')) { const o = level.solids[i], p = level.solids[o.pair!], a = (o.weigh ?? 0) + (o.load !== undefined ? PANS.creature : 0), b = (p.weigh ?? 0) + (p.load !== undefined ? PANS.creature : 0); n.y[i] = n.py[i] = Math.sign(b - a) * o.my!; n.pan.way[i] = Math.sign(b - a); } },
  step(s, i, dt, emit) {
    const n = s.noon!, p = n.pan!, o = level.solids[i], q = o.pair!, on = s.ride === i || s.ride === q; let to = Math.sign(weight(s, q) - weight(s, i));
    if (on) p.rest[i] = PANS.rest; else if (p.rest[i] > 0) { p.rest[i] -= dt; to = p.way[i]; }
    if (to !== p.way[i]) { p.way[i] = to; if (i < q) emit('pan', o.x + o.w / 2, o.y + o.h + n.y[i], i, to); }
    n.y[i] += clamp((to * o.my! - n.y[i]) * PANS.keen, -PANS.speed, PANS.speed) * dt;
    if (o.load !== undefined && s.enemies[o.load].alive) s.enemies[o.load].y = o.y + o.h + n.y[i];
  },
  back(s) { s.noon!.pan!.rest.fill(0); },
};

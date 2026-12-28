/** The Late Ferry and Nana Fathom between the places (docs/world3/plan.md 4.6). Their ways and their bodies are in guests.ts; here is when they set out, so that neither ever has to go through a sea that is not there, and what goes with them: wakes, steam, a low horn when he comes by. */
import { B, SLOT, V } from './kit';
import { Clock } from './clock';
import type { Land, Part } from './scene';
import { Wake } from './spray';

export function build({ guests, spray, calm }: Land): Part {
  const { ferry, nana } = guests, clock = new Clock(), wake = new Wake(spray, 0.55, 0.8, 2.6), foam = new Wake(spray, 0.7, 1.15, 2.8), P = V(0, 0, 0); let due = 2, greeted = false, burst: number[] = [];
  /** From one of her funnels, `x` along her deck. */
  const steam = (big: number, x = -0.05) => { P.set(x, 1.24, 0).applyMatrix4(ferry.group.matrixWorld); spray.puff(P.x, P.y, P.z, 0.13 * big, 2.4 + big * 0.5, 0.05, 0.26, 0.85); }, sigh = (at: number) => { for (let i = 0; i < 5; i++) burst.push(at + i * 0.17); };
  return {
    rest() { clock.stop(); burst = []; greeted = false; },
    finish(n) {
      const lamps = [...n.p.done].filter(id => /^(\d|D|M|K)$/.test(id)).length, S = B.uS.value, high = S[SLOT.tide] > 0.5, turns = n.sea !== undefined; burst = []; clock.start(20);
      // Things that float set out while there is water: before it leaves, or as soon as it is there.
      let sets = n.rung ? 0.7 : n.last ? 0.3 : 3.4, takes = 2.2; const sail = (long: number) => { if (high || !turns) { if (n.sea === 0) { sets = 1.5 + long; n.turn(sets); } return 1.4; } return sets + takes * 0.75; };
      if (n.lit && n.id === '3') { n.wait(SLOT.ferry, 1.0); sets = 3.5; takes = 2.6; n.turn(sets, takes); n.wait(SLOT.aground, sets + 0.6); n.cue(sets + takes - 0.2, 'sigh'); sigh(sets + takes - 0.2); n.tell('sigh'); n.hold(sets + takes + 1.3); }
      if (n.lit && n.id === '6' && !n.p.done.has('8') && !n.last) { const at = sail(2.4); n.wait(SLOT.offY, at); n.cue(at + 0.3, 'sigh'); sigh(at + 0.3); n.hold(at + 2.6); }
      if (n.lit && n.id === '8' && !n.last) { const at = sail(2.4); n.wait(SLOT.berth, at); for (let i = 0; i < 3; i++) n.wait(SLOT.decks + i, at + 2.7 + i * 0.5); n.cue(at + 2.5, 'sigh'); sigh(at + 2.5); n.tell('sigh'); n.hold(at + 4.4); }
      // She walks on, and the sea goes after her.
      if (n.lit && lamps === 4) n.wait(SLOT.east, 1.6); if (n.lit && lamps === 8 && n.id !== '9' && !n.last) n.wait(SLOT.lagoon, 1.6);
      if (n.sea === 0) for (let i = 0; i < 5; i++) n.wait(SLOT.strand + i, sets + takes); else if (n.sea === 1) { for (let i = 0; i < 2; i++) n.wait(SLOT.stones + i, sets + takes); for (let i = 0; i < 5; i++) n.wait(SLOT.strand + i, sets + 0.4); }
    },
    update({ dt, at, walking, S, hear }) {
      clock.tick(dt); ferry.group.updateMatrixWorld(); const f = ferry.group.position, g = nana.group.position, there = S[SLOT.ferry] > 0.6; if (calm) return;
      if (ferry.going > 0) wake.at(f.x - 0.6 * Math.cos(ferry.group.rotation.y), f.z + 0.6 * Math.sin(ferry.group.rotation.y)); if (nana.going > 0) foam.at(g.x, g.z);
      while (burst.length && clock.t >= burst[0]) { burst.shift(); steam(1.5, burst.length % 2 ? -0.33 : 0.12); }
      if (there && (due -= dt) < 0) { due = S[SLOT.berth] > 0.99 ? 5.5 : 2.6; steam(0.75, due > 3 ? 0.12 : -0.33); }
      // He goes by, and she says good evening.
      const d = Math.hypot(at.x - f.x, at.z - f.z); if (there && walking && d < 1.75 && !greeted && ferry.going === 0) { greeted = true; hear('horn', 0); steam(1.3, 0.12); steam(1.1, -0.33); } if (d > 2.8) greeted = false;
    },
  };
}

/** The Drowsy House: every 3 s of standing still one more thing nods off, seven in all, and the house itself is the seventh. Moving wakes only the last one, and that one is off again after a moment. docs/world2-board.md 5 A. */
import { give, type HouseRule } from './sim-house-kit';

/** What nods off, in this order, and where. */
export const SLEEPERS = [{ id: 'kettle', x: 7, y: 2.6 }, { id: 'cat', x: 2.65, y: 1.9 }, { id: 'clock', x: 12.4, y: 4.4 }, { id: 'portrait', x: 1.75, y: 5.9 }, { id: 'stove', x: 7, y: 1.2 }, { id: 'lamp', x: 3.8, y: 3.4 }, { id: 'house', x: 7, y: 5.5 }] as const;
/** `every`: seconds of quiet until the next one sleeps. `again`: until one that he woke sleeps again. After `late` seconds in the house everybody is so tired that `every` shrinks by `sooner` a second down to `least`, so that somebody who cannot stand still gets there too. `sigh`: from the last nod to the gift. */
export const NAPS = { every: 3, again: 1, late: 21, sooner: 0.1, least: 0.5, sigh: 2.2, slow: 0.4 };
export interface DrowsyState { /** how many things sleep */ asleep: number; /** seconds he has stood still */ still: number; /** the last one is up again */ up: boolean; /** seconds since the house itself nodded off, 0 before that */ sigh: number }
export const DROWSY: HouseRule<DrowsyState> = {
  start: () => ({ asleep: 0, still: 0, up: false, sigh: 0 }), copy: p => ({ ...p }),
  step(s, h, p, dt, emit) {
    if (p.sigh) { p.sigh += dt; if (p.sigh > NAPS.sigh) give(h, emit); return; }
    const tell = (e: 'nod-off' | 'stir-up', n: number) => emit(e, SLEEPERS[n - 1].x, SLEEPERS[n - 1].y, undefined, n);
    if (!s.grounded || Math.abs(s.vx) > NAPS.slow) { p.still = 0; if (p.asleep && !p.up) { tell('stir-up', p.asleep); p.asleep--; p.up = true; } return; }
    p.still += dt; const wait = Math.max(NAPS.least, NAPS.every - Math.max(0, h.t - NAPS.late) * NAPS.sooner); if (p.still < (p.up ? Math.min(NAPS.again, wait) : wait)) return;
    p.still = 0; p.up = false; p.asleep++; tell('nod-off', p.asleep); if (p.asleep === SLEEPERS.length) p.sigh = 1e-3;
  },
};

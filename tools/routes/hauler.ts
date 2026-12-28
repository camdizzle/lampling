import { level } from '../../src/level';
import { TALLOW } from '../../src/sim';
import { at, awake, post, relic, win, type Way } from './ways';

/** Ride yard `i` of the ship to the top. */
const up = (i: number): Way => { const o = level.solids.filter(k => k.kind === 'hoist')[i], x = o.x + o.w / 2, y = o.y + o.h + o.my!; return { name: `sail ${i + 1}`, x, y, steps: 60, done: s => s.grounded && s.woke[i] > 1.75 && Math.abs(s.y - y) < 0.1 }; };
/** Stay clear of the bell, climb it if the wick is high, and dash through the wick. */
const relight = (left: number): Way => ({
  name: `captain to ${left}`, x: 0, y: 0, beam: 260, steps: 300, done: s => s.tallow!.hp <= left && (left > 0 || s.tallow!.mode === 'calm'),
  score: s => {
    const b = s.tallow!, a = level.boss!, mid = (a.x0 + a.x1) / 2, wick = b.y + b.tall;
    if (b.mode === 'sleep') return 400 + Math.abs(s.x - a.x0 - 4);
    if (b.hp <= left) return Math.abs(s.x - mid) * 0.2;
    if (b.mode !== 'tug') return 200 + Math.abs(s.x - mid) * 0.2 - (Math.abs(s.x - b.bx) > TALLOW.hit ? 1 : 0);
    const foot = wick - 0.3, high = s.y > foot - 0.7 && s.y < foot + 0.7;
    return Math.abs(s.x - b.x) + (high ? 0 : 6 + Math.abs(s.y - foot)) - (b.on ? 2 : 0) + (wick - a.y > 4.1 && !b.on && !high ? Math.abs(s.x - b.bx) : 0);
  },
});
export const route = (): Way[] => [
  at('aboard', 11.6, 0), awake(0), up(0), relic(0), at('cabin', 24.4, 4.1, 1), at('first yard', 36.4, 4.4, 1.8), at('past the tangle', 53, 0, 1.4), at('past the pair', 62, 0, 1.6), awake(1), up(1), post(0),
  relic(1), at('out again', 84, 5.2, 0.9), at('yard 1', 92.6, 5.6, 1.4), at('yard 2', 104.8, 5, 1.6), post(1), at('hatches', 112, 0, 2), at('past the three', 126, 0, 1.5), at('past the ticker', 133.8, 0, 0.8), at('past two more', 139.6, 0, 0.8), awake(2), up(2),
  at('yard 3', 156.8, 6.6, 1.2), at('yard 4', 168.6, 6.8, 1.6), at('nest', 168.6, 9.6, 0.8), relic(2), at('yard 5', 177.6, 5.6, 1.6), at('foredeck', 184.4, 2.5, 1.2), post(2), relight(2), relight(1), relight(0), win(),
];

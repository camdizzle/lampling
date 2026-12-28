import { solidOffset, type State } from '../../src/sim';
import { level, type Solid } from '../../src/level';
import { at, bossHit, post, relic, win, type Way } from './ways';

/** Get onto any platform of a kind near a wheel or weight. */
const on = (name: string, x: number, y: number, kind: Solid['kind'], x0: number, x1: number, more: (s: State) => boolean = () => true): Way => ({ name, x, y, done: s => { if (s.ride < 0) return false; const o = level.solids[s.ride]; return o.kind === kind && s.x > x0 && s.x < x1 && more(s); } });
/** Stay on what carries us until it has gone far enough. */
const ride = (name: string, x: number, y: number, until: (s: State) => boolean): Way => ({ name, x, y, steps: 320, done: s => s.ride >= 0 && until(s), score: s => (s.ride >= 0 ? 0 : 50) + Math.hypot(s.x - x, s.y - y) + (s.ride >= 0 ? Math.abs(s.x - mid(s)) * 2 : 0) });
const mid = (s: State) => { const o = level.solids[s.ride]; return o.x + o.w / 2 + solidOffset(o, s.t)[0]; };

export const route = (): Way[] => [
  at('first flower', 7, 0), on('small wheel', 16.4, 0.8, 'gear', 12, 21), at('first ledge', 23, 5, 1.4), post(0),
  on('wheel over the drop', 34, 5, 'gear', 32, 42), relic(0), on('wheel again', 37.2, 2, 'gear', 32, 42), at('far side', 44, 5, 1.4), post(1),
  at('pit flower', 56, 3), at('flap 1', 54, 5.3, 1.2), at('flap 2', 58.3, 6.4, 1.2), post(2),
  at('flap 3', 72, 8, 1.2), at('flap 4', 76.4, 9, 1.2), at('flap 5', 80.8, 10, 1.2), post(3), at('loft flower', 97.6, 9),
  on('great wheel', 104, 10, 'gear', 99, 113), ride('up', 111, 17, s => s.y > 16), ride('over the top', 103, 20, s => s.x < 103.5 && s.y > 18), relic(1), at('nest flower', 95, 20.6),
  on('back on', 102, 18, 'gear', 99, 113), ride('up again', 111.2, 17, s => s.x > 109.5 && s.y > 15 && s.y < 18.5), post(4), at('hall flower', 120.4, 17.6),
  on('weight 1', 124.8, 17, 'ferry', 122, 127), on('weight 2', 129.7, 18, 'ferry', 127.5, 132), ride('weight up', 129.7, 21, s => s.y > 20.6), post(5), at('high flower', 140.8, 24),
  at('stair 1', 145.4, 21.6, 1.3), relic(2), at('low flower', 144.2, 15.4), at('flap 6', 153.5, 17, 1.3), post(6), at('flower', 163.6, 14.5),
  on('last wheel', 170.7, 15, 'gear', 165, 176), ride('last wheel up', 174.6, 19, s => s.x > 172.5 && s.y > 18.5), at('flap 7', 179.1, 20.8, 1.3), at('last flower', 184.6, 22), post(7),
  bossHit(2), bossHit(1), bossHit(0), win(),
];

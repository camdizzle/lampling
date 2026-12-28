import { level } from '../../src/level';
import { GORGE_AT as A } from '../../src/levels/gorge';
import { FERRY, isAboard } from '../../src/sim-ferry';
import { aboard, at, awake, called, post, relic, win, type Way } from './ways';
/** On the moss that swims over x. */
const moss = (x: number): Way => aboard(level.solids.findIndex(o => o.kind === 'float' && x > o.x && x < o.x + o.w), `moss at ${x}`);
/** She is out of her corner, and he on her deck. */
const deck: Way = { ...aboard(A.ship, 'on her deck'), x: 9, y: 7, done: s => s.ride === A.ship && s.noon!.ferry!.come[A.ship] >= FERRY.come };
/** Her middle lies beside guest `g`, and he holds her there. */
const guest = (g: number): Way => { const o = level.solids[A.ship], q = level.guests![g]; return { name: `guest ${g + 1}`, ...q, done: s => isAboard(s, g), score: s => { const n = s.noon!, mid = o.x + n.x[A.ship] + o.w / 2, v = n.adrift!.v[A.ship], stop = mid + (v * Math.abs(v)) / (2 * FERRY.acc); return Math.abs(stop - q.x) * 3 + Math.abs(mid - q.x) + (s.ride === A.ship ? 0 : 30) + Math.abs(s.x - mid) * 0.05; } }; };
export const route = (): Way[] => [
  awake(4), at('landing stage', 5.6, 24.6), called(0), at('first balcony', 19.4, 17.6), awake(5), at('third balcony', 35.4, 17.8), awake(6), at('last balcony', 55.8, 17.6), relic(0), post(0), called(1),
  moss(56), moss(48), moss(39), relic(1), moss(30), moss(22), moss(14), post(1), called(2), deck, guest(0), guest(1), guest(2), post(2), awake(7), called(3), aboard(A.ship, 'on her deck at the rim'), relic(2), at('the far rim', 116, 24, 2), awake(8), win(),
];

/** Nana Fathom: over the harbour that is being pulled along, up on the hook, over the last roofs to her foot, and up her shell with the sea. */
import { F, fathom } from '../../src/levels/fathom';
import { aboard, at, awake, called, near, post, relic, win, type Way } from './ways';

const S = F.shell, [, , P2] = F.piers, [[A1, A2, A3], [B1, B2, B3], [C1, C2, C3, C4, C5]] = F.rows, seat = fathom.solids.findIndex(o => o.kind === 'tow' && o.my), slow = (w: Way): Way => ({ ...w, beam: 500, steps: 700 });
/** Sitting on the hook until it is so high. */
const up = (high: number): Way => ({ name: `up ${high}`, x: P2[1], y: high, beam: 60, steps: 200, done: s => s.ride === seat && s.noon!.y[seat] > high, score: s => (s.ride === seat ? 0 : 30) - s.noon!.y[seat] });
/** Her start and its swells are over, and the sea lies one storey lower. */
const calm = (lit: number): Way => ({ name: `calm ${lit}`, x: S + (lit === 1 ? 22 : 3), y: 0, beam: 300, steps: 300, done: s => s.noon!.shell!.lit === lit && s.noon!.shell!.t <= 0 && Math.abs(s.noon!.tide!.h - s.noon!.tide!.to) < 0.02, score: s => Math.abs(s.x - S - (lit === 1 ? 22 : 3)) - s.noon!.shell!.t * 9 });
export const route = (): Way[] => [
  awake(0), post(0), awake(1), at('edge of the first pier', 22, 0), aboard(A1.i, 'first quay'), aboard(A2.i, 'second quay'), aboard(A3.i, 'third quay'), at('second pier', F.piers[1][0] + 1.4, 0, 1), awake(2), awake(3), post(1),
  aboard(B1.i, 'net loft'), aboard(B2.i, 'low quay'), aboard(B3.i, 'two lamps'), at('third pier', P2[0] + 1.4, 0, 1), awake(4), post(2),
  slow(aboard(seat, 'on the hook')), up(5.8), relic(0), slow(at('back down', P2[1] - 6, 0, 2)), slow(aboard(seat, 'on the hook again')), up(F.lift.up - 0.6),
  slow(relic(1)), slow(aboard(C2.i + 3, 'second roof')), slow(aboard(C3.i + 2, 'third roof')), slow(aboard(C4.i + 2, 'fourth roof')), slow(aboard(C5.i + 1, 'last roof')), slow(at('her foot', F.foot + 1.4, 0, 1.2)), awake(5), post(3),
  slow(at('first step', S + 17.5, 2.4, 1.2)), slow(called(6)), calm(1), slow({ ...called(6), name: 'the sea once more' }), slow(at('window left', S + 4.6, 5.9, 1.2)), slow(at('porch', S + 8, 8.2, 1.2)), slow(called(7)), calm(2), slow({ ...called(7), name: 'the sea again' }), slow(relic(2)),
  slow(near('over', S + 14, 11, 2)), slow(at('washing', S + 23, 11.5, 1.6)), slow(at('last step', S + 18.5, 13.8, 1.2)), slow(called(8)), slow(win()),
];

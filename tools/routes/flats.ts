import { at, awake, cross, on, post, relic, win, type Way } from './ways';

/** Something high up on one side: keep the height that the last crossing gave. */
const high = (side: 0 | 1, w: Way): Way => ({ ...w, score: s => Math.hypot(s.x - w.x, (s.y - w.y) * 0.5) + (s.side === side ? 0 : 6) - Math.min(s.peak, 8) * 0.8 });
/** Go in while skimmer `i` is on the side being left, so that nothing meets the hero on the way up. */
const clear = (i: number, w: Way): Way => ({ ...w, done: s => w.done(s) && (s.enemies[i].side !== s.side || !s.enemies[i].alive) });
/** Take it and be standing. */
const stand = (w: Way): Way => ({ ...w, done: s => w.done(s) && s.grounded });

/** One waypoint per crossing, and one per place to stand between them. The run wakes every flower and takes every Old Flame. */
export const route = (): Way[] => [
  cross(1, -7.5, -2.5), on(1, 'first step', 1.5, 2.4, 1.6), cross(0, -7.5, -2.5, 5), awake(1), awake(0), awake(2), cross(1, 11, 16), on(1, 'under the wall', 22, 0), cross(0, 24, 29), awake(3), post(0),
  awake(4), cross(1, 44, 49, 5), on(1, 'night step', 52, 4.8, 1.4), cross(0, 44, 49, 7.8), high(0, relic(0)), awake(5), on(0, 'day step again', 39, 2.4, 1.6), cross(1, 44, 49, 5), on(1, 'night step again', 52, 4.8, 1.4), cross(0, 58, 63, 7.8), post(1), awake(6),
  on(0, 'down the hole', 81.6, 0), awake(7), cross(1, 72.5, 77.5), on(1, 'past the first wall', 86, 0), cross(0, 87.5, 92.5), awake(8), cross(1, 87.5, 92.5), on(1, 'past the second wall', 97, 0, 1.4), on(1, 'low ledge', 105.8, 2.4, 1), clear(7, cross(0, 97.8, 104, 5.4)), on(0, 'rung', 97.2, 4.8, 0.8), clear(7, cross(1, 97.8, 104, 7.8)), high(1, relic(1)), cross(0, 97.8, 104), post(2),
  awake(9), on(0, 'house step', 127, 2.4, 1.2), awake(10), cross(1, 116.9, 119.8, 5), on(1, 'house ledge', 112.6, 4.8, 1.4), cross(0, 116.9, 123.5, 7.8), on(0, 'house roof', 128, 7.2, 1.6), cross(1, 116.9, 123.5, 7.8), stand(high(1, relic(2))),
  cross(0, 116.9, 123.5, 7.8), on(0, 'house roof again', 128, 7.2, 2), awake(11), cross(1, 137.5, 144.5, 7.8), cross(0, 137.5, 144.5, 7.8), post(3), awake(12),
  cross(1, 153, 160, 7), cross(0, 167, 175.6, 6), cross(1, 181, 188, 6), cross(0, 193, 199, 5), awake(13), win(),
];

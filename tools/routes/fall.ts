import { at, awake, post, relic, win, type Way } from './ways';
/** Standing on a falling leaf of the column round x, at least `y` high. */
const up = (name: string, x: number, y: number): Way => ({ name, x, y: y + 1, done: s => s.ride >= 0 && s.y > y && Math.abs(s.x - x) < 1.7 });
/** On the great leaf, no higher than `y`. */
const ride = (y: number, x: number): Way => ({ name: `down to ${y}`, x, y, steps: 120, done: s => s.ride >= 0 && s.y < y, score: s => Math.abs(s.x - x) + (s.ride >= 0 ? 0 : 4) + (s.y < y - 1 ? 30 : 0) });
export const route = (): Way[] => [awake(0), awake(1), relic(0), awake(2), post(0), relic(1), up('leaf by leaf', 66.4, 21.5), up('higher', 66.4, 24), at('fork', 70.6, 26, 1), awake(3), awake(4), post(2), awake(5), ride(23.6, 158), ride(20, 162), ride(15.6, 158), relic(2), ride(8, 161), ride(4.2, 158.4), awake(7), win()];

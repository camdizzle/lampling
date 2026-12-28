import { level } from '../../src/level';
import { at, post, relic, win, type Way } from './ways';

export const route = (): Way[] => [
  at('first flower', 7, 0), at('step', 18, 1.5), at('dip', 27, 0), at('gap 1', 35, 0), at('leaf 1', 39, 2.6), at('leaf 2', 43.5, 5), relic(0), post(0), at('orchard end', 62, 1),
  at('islet', 69.2, 2.5), { name: 'ferry', x: 71, y: 2.5, done: s => s.ride >= 0 }, { name: 'ferry far side', x: 82, y: 2.5, done: s => s.x > 80.5 && s.ride >= 0 }, post(1), relic(1), at('back up', 88, 3.5),
  at('drum', 94, 8.5), post(2), { name: 'dash', ...level.dash!, done: s => s.hasDash }, at('bramble', 122, 5), post(3),
  at('crumble', 147.8, 7.2), post(4), relic(2), at('below', 162, 6), post(5), post(6), at('climb 1', 187.5, 4.8), at('climb 2', 192.5, 7.4),
  { name: 'lift', x: 195, y: 8, done: s => s.ride >= 0 }, { name: 'lift top', x: 197, y: 14.5, done: s => s.ride >= 0 && s.y > 13.5 }, post(7), at('climb 3', 186.6, 17.6), post(8), at('climb 4', 195.8, 28),
  win(),
];

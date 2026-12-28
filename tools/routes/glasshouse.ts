import { at, near, post, relic, win, type Way } from './ways';

export const route = (): Way[] => [
  at('first flower', 5, 0), at('pool floor', 13, -2.6), at('bank', 22.5, 1.2), post(0), near('dive', 29.8, -2.6), relic(0), at('deep flower', 41, -5.5), near('under the weir', 51.4, -4.2), post(1),
  at('over thorns', 65.4, 1.8), at('tile', 69, 2.7), post(2), near('gap down', 91.8, -2), at('boiler floor', 93, -6), near('through', 98.6, -5), near('up', 102, 2), post(3),
  near('maze', 117, 5), near('deep', 116.6, -3.4), near('deep air', 122, -4.6), near('deep mid', 134.4, -4), near('round', 143, -2.6), near('maze flower', 139.5, -0.6), near('back', 143, -2.4), near('shaft', 147, 0), near('shaft top', 146.6, 6.4), post(4), at('leaf', 146.8, 11.7), relic(1),
  at('down again', 154, 9.6), { name: 'plug', x: 162.5, y: 9.6, done: s => s.x > 161.6 }, near('tower 1', 168, 12.6), at('window', 170.2, 13.5, 0.8), relic(2), near('out', 168.6, 15.2), near('tower 2', 163, 18.4), at('tower flower', 166.4, 18.6),
  { name: 'bramble', x: 170, y: 20, done: s => s.x > 169.2 && s.y > 18 }, near('tower 3', 168.6, 24), post(5), at('basin 1', 187.2, 26.2), at('tile 2', 194.4, 30.7), at('basin 2', 200, 29.7), win(),
];

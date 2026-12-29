import { at, awake, hill, post, relic, win, type Way } from './ways';

/** Along the road, up both ways to the Old Flames that hang high, and down to the one in the mist. */
export const route = (): Way[] => [
  awake(0), hill(13.5), at('past the first', 25, 0), at('knoll', 35, 1.5), hill(43), at('washing line', 43.5, 6.2, 2), at('second knoll', 55, 1.5, 1.4), post(0), hill(77), hill(86.5),
  at('line 1', 88, 5.7, 1.8), at('line 2', 95, 7.2, 1.8), relic(0), awake(8), post(1), hill(127), relic(1), at('ledge', 134.5, -2.4, 1.3), hill(140), hill(155), post(2), hill(180),
  at('line 3', 182, 7.3, 2), relic(2), at('meadow', 193.5, 1.5, 1.5), post(3), hill(201.5), at('terrace 1', 207.5, 4.5, 2), hill(213.5), at('terrace 2', 219.5, 7.5, 2), hill(225.5), at('last meadow', 234, 1.5, 2), win(),
];

import { at, near, post, relic, win, type Way } from './ways';
export const route = (): Way[] => [
  at('through the door', 15, 0), at('past the Stamper', 35.5, 1.2, 1.4), post(0), at('drawer', 45.6, 2.9, 1), relic(0), at('back out', 45, 2.9, 1.2), at('on top', 48, 5.8, 1.4), at('off the stack', 59, 0, 1.2),
  at('sill', 66.4, 1.5, 1.4), at('attic', 73, 6.7, 2), relic(1), post(1), at('machine', 111.6, 5.9, 0.8), at('out of the machine', 125.4, 5.9, 1), post(2), at('floor', 149, 10.3, 1.5), at('past them', 169.4, 10.3, 1.4), at('window', 178, 16.1, 1.5),
  at('first shelf', 187.2, 13.2, 1.4), near('second', 193.6, 11, 1.6), near('third', 184.6, 8, 1.6), near('fourth', 193.6, 5.2, 1.6), near('fifth', 184.6, 2.4, 1.6), relic(2), at('back door', 193.6, -1.3, 1.2), at('yard', 200, -1.3, 1.5), win(),
];

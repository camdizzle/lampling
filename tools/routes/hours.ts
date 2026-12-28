import { at, awake, post, relic, win, type Way } from './ways';
/** Stand on the trestle in the leap until it has stood up. */
const ride: Way = { name: 'stands up', x: 150.1, y: 6.7, steps: 120, done: s => s.grounded && s.y > 6.6, score: s => Math.abs(s.x - 150.1) + (s.grounded ? 0 : 3) - s.y };
export const route = (): Way[] => [awake(0), at('past the first pair', 38, 0, 1.6), at('islet', 57, 0, 2.4), post(0), awake(1), at('slab', 92, 0, 1.6), at('down', 97, -2.6, 2), awake(4), relic(0), at('cut', 103.5, -2.6, 1.3), at('out', 108, 0, 1.5), post(1), awake(2), at('crest', 143, 3, 1.5), at('trestle', 150.1, 1.2, 1), ride, relic(1), at('down again', 157, 0, 2), post(2), awake(3), at('past the wave', 199.5, 0, 1.5), relic(2), at('run-up', 219, 0, 1.6), win()];

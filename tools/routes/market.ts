import { AWNINGS, CRATES, FRONT, HANDLE, HILL, UMBRELLAS } from '../../src/levels/market';
import { at, awake, near, post, relic, win, type Way } from './ways';
const umbrella = (i: number) => at(`umbrella ${i + 1}`, UMBRELLAS[i][0], UMBRELLAS[i][1], 1.6), crate = (i: number) => at(`crate ${i + 1}`, (CRATES[i][0] + CRATES[i][1]) / 2, CRATES[i][2]);
/** Under the boards for the first flame, up the crates and back over the umbrellas for the second, on over them to the terrace, down on the hill and its handle, and over the shop front off a cup. */
export const route = (): Way[] => [
  awake(0), awake(1), near('in at the opening', 28.6, -2.8), relic(2), near('out at the next one', 51, -2), { ...awake(2), done: s => s.blooms[2] && s.vx > -4 }, post(0), awake(3), crate(0), crate(1), crate(2), umbrella(4), umbrella(5), umbrella(6), umbrella(7), relic(1), at('an awning', (AWNINGS[2][0] + AWNINGS[2][1]) / 2, AWNINGS[2][2], 2), at('the next one', (AWNINGS[3][0] + AWNINGS[3][1]) / 2, AWNINGS[3][2], 2),
  at('the quay again', 57, 0), crate(0), crate(1), crate(2), umbrella(0), umbrella(1), awake(4), at('down in the street', 88, 0, 1.6), awake(5), at('the white hill', HILL.x, HILL.y, 1.5), at('its handle', (HANDLE[0] + HANDLE[1]) / 2, HANDLE[2], 1.4), relic(0), post(1), awake(6), awake(7), post(2),
  at('over the shop', (FRONT[0] + FRONT[1]) / 2, FRONT[2], 2.4), awake(8), awake(9), win(),
];

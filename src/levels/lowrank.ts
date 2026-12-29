import type { LevelData } from '../level';
import { bed, hanging, none7, pipeKit, pts, reed, spitter, way } from './pipe-kit';
import { line } from './kit';

// World 7, the second stronghold. The lowest pipes stand here, over embers that nobody has raked for years. What hangs from the ceiling comes down.
const { solids, brick, brass, pipe, hang, duct, vane } = pipeKit();
brick(-14, 24, 0, 9); brick(-14, -6, 13, 13); brick(-6, 212, 16, 4.6);
// 1. Pipes over the embers.
for (const [x, y] of [[28, 0.8], [34, 2], [40, 0.8]]) pipe(x, -9, y + 9, 2.8); brick(43.6, 66, 0, 9); pipe(51, 0, 2.2); brick(58, 62, 11.4, 5.2);
// 2. Two lifts that turn, and a rest between them. The first asks for one turn, the second for two, over steam.
vane(69.6, 0.4, 'ru', [0, 6.4, 0, 3]); brick(79.6, 83.8, 3, 12); vane(87.2, 2.6, 'ru', [0, 4, 0, 3]); brick(94.6, 118, 2, 11); pipe(101, 2, 2); brass(106, 110, 5.4, 0.8);
// 3. One mouth is a shelf above the hall, one the way on.
duct(116.4, 2, 'l'); brick(118, 124, 11.4, 21); brick(124, 146, -1, 9); duct(125.6, -1, 'r'); pipe(133, -1, 2); hang(139.6, 4.6, 6.8); pipe(149.6, -9, 9, 2.8); pipe(155.6, -9, 10.4, 2.8); pipe(161.6, -9, 9, 2.8);
// 4. His hall.
brick(165, 212, 1, 10); brick(207, 214, 16, 25);
export const lowrank: LevelData = {
  ...none7(), id: 'lowrank', name: 'The Low Rank', line: 'The deepest pipes of all. They hum when nobody plays, and that is what is wrong with them.', start: { x: 0, y: 0 }, solids,
  pipes: [way([101, 4, 'u'], [116.4, 2, 'l'], true), way([116.4, 2, 'l'], [125.6, -1, 'r'])], thorns: [bed(53.4, 55.2)],
  blooms: pts([[5, 0], [21.6, 0], [46, 0], [64, 0], [97, 2], [112.4, 2], [129, -1], [143.6, -1], [168, 1], [198, 1]]), posts: pts([[46.6, 0], [81, 3], [97.6, 2], [128, -1], [169, 1]]),
  motes: [...line(10, 16, 1.2, 3), ...line(28, 28, 4, 1), ...line(34, 34, 5.2, 1), ...line(40, 40, 4, 1), ...line(59, 61, 1.2, 2), ...line(72.6, 76, 4.6, 3), ...line(86.4, 90.4, 7.2, 3), ...line(107, 109, 3, 2), ...line(136, 137, 0.2, 2), ...line(149.6, 149.6, 3.4, 1), ...line(155.6, 155.6, 4.8, 1), ...line(161.6, 161.6, 3.4, 1)],
  relics: pts([[37, 5.6], [110.2, 7.4], [139.6, 0.4]]), goal: { x: 202, y: 1 },
  spawns: [{ kind: 'press', x: 13, y: 5.6, range: 1.6, over: 5.4 }, { kind: 'flail', x: 34, y: 6.8, range: 2.4, every: 4.4 }, reed(40, 0.8, 1.6, 0.5), spitter(51, 2.2, 1.6, 0.2), { kind: 'press', x: 60, y: 6.2, range: 1.6, over: 6.1 }, { kind: 'steam', x: 91.4, y: -8, range: 0, over: 11.4, every: 3.4 }, { kind: 'shy', x: 104, y: 6.4, range: 8 }, reed(133, 1, 1.6, 0.3), hanging(139.6, 4.6, 2, 0.1), { kind: 'flail', x: 155.6, y: 5.4, range: 2.4, every: -4 }, reed(161.6, 0, 1.6, 0.7)],
  signs: [{ x: 8, y: 0, text: 'Look up before you walk under anything.' }, { x: 171, y: 1, text: 'Old Starch. He wrote himself a march for this. Three landings on his collar.' }],
  boss: { who: 'starch', x0: 175, x1: 194, y: 1, lamps: [] }, starch: 'walks',
};

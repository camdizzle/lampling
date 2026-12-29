import type { LevelData } from '../level';
import { coldKit, none6, pts } from './cold-kit';
import { arc, line } from './kit';

// World 6, 8. A long walk over hills that are green under the snow. Everything in it walks as well, or rolls.
const { solids, snow, leaf, block, frost } = coldKit(), hill = (x0: number, x1: number, top: number) => block(x0, x1, top, top + 9, 'knoll');
hill(-14, 24, 0); hill(24, 36, 1.8); hill(36, 46, 0);
// 1. The bowler on his hill.
hill(48.6, 66, 0); hill(58, 66, 2.2); hill(66, 74, 4.2); hill(74, 90, 2);
// 2. Holly on foot, and shelves above it.
leaf(76, 81, 5); leaf(84, 89, 6.2); hill(93, 116, 0); leaf(95.6, 100, 3); leaf(103, 107.4, 4.6); leaf(110.4, 115, 3);
// 3. Two hills with a bowler each.
hill(119, 128, 1.6); hill(128, 138, 3.6); hill(138, 146, 1.6); hill(149, 160, 2.4); hill(160, 168, 4.4); frost(156, 2.4, 2, 2);
// 4. The last valley.
leaf(170.6, 175, 3); hill(177.4, 200, 0); leaf(182, 187, 3.2); leaf(190, 195, 4.6); hill(200, 234, 1.8); void snow;
// 5. The last bowler, on the last hill, with the lamp behind him.
hill(215, 220.4, 3.8);
export const knolls: LevelData = {
  ...none6(), id: 'knolls', name: 'The Green Underneath', line: 'It is only pretending to be winter.', start: { x: 0, y: 0 }, solids,
  blooms: pts([[6, 0], [30, 1.8], [54, 0], [70, 4.2], [86.4, 6.2], [97, 0], [113, 0], [133, 3.6], [152, 2.4], [164, 4.4], [181, 0], [204, 1.8], [213, 1.8]]), posts: pts([[43, 0], [77, 2], [121, 1.6], [150.4, 2.4], [198, 0]]),
  motes: [...line(10, 20, 1, 4), ...arc(24, 36, 3.6, 1, 4), ...line(50, 56, 1, 3), ...line(77, 80, 6.2, 3), ...line(96, 114, 5.4, 6), ...arc(119, 146, 5.4, 1, 7), ...line(172, 174, 4.2, 2), ...line(183, 194, 6, 5), ...line(206, 211, 3, 3)],
  relics: pts([[78.5, 8.6], [105.2, 8], [192.5, 8]]), goal: { x: 223, y: 1.8 },
  spawns: [{ kind: 'burr', x: 16, y: 0, range: 3.4 }, { kind: 'mole', x: 39.4, y: 0, range: 1.6 }, { kind: 'bowler', x: 64, y: 2.2, range: 0 }, { kind: 'burr', x: 83, y: 2, range: 3.4 }, { kind: 'mole', x: 104, y: 0, range: 4 }, { kind: 'burr', x: 109, y: 0, range: 2.6 }, { kind: 'bowler', x: 136, y: 3.6, range: 0 }, { kind: 'hopper', x: 142.6, y: 1.6, range: 2.6 }, { kind: 'bowler', x: 166, y: 4.4, range: 0 }, { kind: 'mole', x: 188, y: 0, range: 3 }, { kind: 'burr', x: 193.4, y: 0, range: 2 }, { kind: 'bowler', x: 218.6, y: 3.8, range: 0 }],
  signs: [{ x: 9.4, y: 0, text: 'Holly. It can walk, and it does. Do not sit on it.' }, { x: 50.4, y: 0, text: 'He bowls. A dash breaks the ball. A jump is politer.' }],
};

import type { LevelData } from '../level';
import { arc, line } from './kit';
import { none4, pts, tallKit } from './tall-kit';

// A place to try tumblelamps and slopes in, drawn as World 4 is. It stands on no board and in no list; a build with VITE_TRY=tumbling opens in it.
const { solids, ground, block, bramble, grow, slope } = tallKit();
// 1. A sleeping lamp, three snuffers in a row, and brambles behind them.
ground(-14, 58, 0, 9); bramble(31, 0, 5);
// 2. A stone too high to jump on, but not from the back of a lamp; and down its other side on the seat of his trousers.
block(47, 55, 4.6, 10, 'stone'); ground(55, 62, 4.6, 14); ground(62, 98, 0, 9); slope(62, 74, 4.6, 0);
// 3. A thistle in the way, and its flower under a stone, where he does not fit in. Its light makes the thistle small.
ground(98, 184, 0, 9); block(85, 89, 3.2, 2.2, 'stone'); block(89, 94, 3.2, 0.6, 'stone'); block(94, 96, 3.2, 11, 'stone'); grow(100, 103.5, 10, 9.8, 2, false, 12);
// 4. Up two stones, and then the long hill with everybody coming up it; one more hump, and home.
block(107, 111, 2.8, 9, 'stone'); block(111, 122, 5.6, 12, 'stone'); slope(122, 138, 5.6, 0); bramble(146, 0, 5); slope(152, 156, 0, 1.6); slope(156, 160, 1.6, 0);

export const tumbling: LevelData = {
  ...none4(), id: 'tumbling', name: 'The Tumbling Meadow', line: 'Some lamps only need a push.', start: { x: 0, y: 0 }, solids,
  tumbles: pts([[13, 0], [38, 0], [81.5, 0], [116, 5.6]]),
  blooms: pts([[6, 0], [58.5, 4.6], [91.5, 0], [165, 0]]), posts: pts([[35, 0], [78.5, 0], [113.5, 5.6]]),
  motes: [...line(18, 28, 1, 5), ...arc(42, 46, 3.6, 2, 4), ...line(64, 72, 0, 5).map(p => ({ x: p.x, y: 4.6 - (p.x - 62) * 4.6 / 12 + 1 })), ...line(86, 93, 4.4, 4), ...line(104.5, 106.5, 1, 2), ...line(124, 136, 0, 6).map(p => ({ x: p.x, y: 5.6 - (p.x - 122) * 0.35 + 1 })), ...arc(152, 160, 2.2, 1.2, 4)],
  relics: pts([[51, 9.4], [109, 6.6], [156, 5.2]]), goal: { x: 174, y: 0 },
  spawns: [
    { kind: 'snuffer', x: 20, y: 0, range: 0.9 }, { kind: 'snuffer', x: 23.5, y: 0, range: 0.9 }, { kind: 'snuffer', x: 27, y: 0, range: 0.9 },
    { kind: 'snuffer', x: 70, y: 1.53, range: 1.2 }, { kind: 'snuffer', x: 75.5, y: 0, range: 1 },
    { kind: 'snuffer', x: 126, y: 4.2, range: 1.5 }, { kind: 'snuffer', x: 130.5, y: 2.625, range: 1.5 }, { kind: 'snuffer', x: 135, y: 1.05, range: 1.5 }, { kind: 'snuffer', x: 141.5, y: 0, range: 1.5 },
  ],
  signs: [
    { x: 9, y: 0, text: 'A tumblelamp, fast asleep. Dash into it with Shift or X, and it takes your light and rolls.' }, { x: 36.5, y: 0, text: 'Walk behind it to push it. Its back is good to jump from.' },
    { x: 59, y: 4.6, text: 'Hold ↓ on a slope and you slide.' }, { x: 77.5, y: 0, text: 'The flower under the stone makes the thistle small. You do not fit in there, but your light does.' }, { x: 113, y: 5.6, text: 'A lamp, a hill, and everybody in the way.' },
  ],
};

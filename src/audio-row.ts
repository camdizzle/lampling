/** The Lamplighter's Line: a music box in an attic, with nobody in a hurry. Each lantern he jumps into rings, and the world in it answers. */
import type { Land } from './audio-land';
import { plain } from './audio-land';
import { spread } from './audio-score';

const PENTA = [62, 64, 66, 69, 71, 74, 76, 78, 81, 83, 86], base = plain([['D2', 'D A E F#'], ['G2', 'G D A B'], ['B2', 'B F# D A'], ['A2', 'A E B C#']]);
/** [step, note, steps long] */
const TUNE: [number, number, number][][] = [[[0, 78, 2], [2, 81, 1], [3, 76, 3]], [[0, 74, 2], [2, 71, 1], [3, 74, 3]], [[0, 78, 2], [2, 74, 1], [3, 81, 3]], [[0, 76, 6]]];
export const ROW_LAND: Land = {
  score: { ...base, step: 0.34, melody: TUNE, levels: () => ({ pad: 0.75, pluck: 0.7, echo: 0.4, bass: 0.6, melody: 0.7, perc: 0.25, counter: 0, sparkle: 0.4 }),
    play(h, s, t, p) {
      const { chord: c, step, bar } = p; if (s === 0) h.tine('bass', 1, 'bass', c.bass, t, 0.36, step * 5); if (s === 1 || s === 4) h.tine('pluck', s === 1 ? 0 : 2, 'pizz', spread(c, 57, 4)[(bar + s) % 4], t, 0.26);
      for (const [at, m] of TUNE[bar % 4]) if (at === s) { h.tine('melody', 1, 'box', m, t, 0.36); if (m > 76) h.tine('echo', 2, 'glass', m, t + step * 2, 0.1); }
      if (s === 0 || s === 3) h.air('perc', 0, 'tick', t, s ? 0.04 : 0.06, 0.8); if (s === 5 && bar % 2) h.tine('sparkle', 2, 'glass', spread(c, 81, 3)[bar % 3], t, 0.12);
    } },
  sounds: [['tick'], ['brush'], ['soft'], ...PENTA.flatMap(m => [['kalimba', m], ['glass', m + 12]] as const), ...[74, 71, 76, 78, 81].map(m => ['box', m] as const)],
  effect(k, type, t, n) {
    if (type === 'lantern') { k.hush(0.4, 1.4, t); k.whoosh(300, 1900, 900, t, 0.8, 0.22, 0.6); for (let j = 0; j < 5; j++) { const m = PENTA[Math.min(10, n + j * 2)]; k.note('kalimba', m, t + j * 0.09, 0.36, 1.4); k.note('glass', m + 12, t + 0.04 + j * 0.09, 0.12); } return true; }
    if (type === 'warp') { k.whoosh(900, 260, 180, t, 0.9, 0.24, 0.5); [50, 57, 62].forEach(m => k.tone(m, m, t, 0.1, 1.6, 0.09, 'triangle', 900)); return true; }
    return false;
  },
};

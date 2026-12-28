/** The lamplighter's store: a clock that has not been wound for years, and four notes that go down the stairs and up again. */
import type { Land } from './audio-land';
import { plain } from './audio-land';
import { spread } from './audio-score';

const BOX = [62, 65, 69, 72, 74, 77], RISE = [62, 65, 69, 74, 77, 81], base = plain([['D2', 'D A F E'], ['A#1', 'A# F D A'], ['G2', 'G D A# F'], ['A2', 'A E D G']]);
export const CHEST_LAND: Land = {
  score: { ...base, step: 0.24, levels: () => ({ pad: 0.6, pluck: 0.8, echo: 0.3, bass: 0.8, melody: 0.5, perc: 0.5, counter: 0, sparkle: 0.3 }),
    play(h, s, t, { bar, chord: c, step }) {
      if (s === 0 || s === 3) h.tine('bass', 1, 'bass', c.bass, t, s ? 0.26 : 0.42, step * 2.4); const u = spread(c, 57, 5), i = bar % 2 ? s : 5 - s; if (s < 5) h.tine('pluck', s % 2 ? 2 : 0, 'pizz', u[Math.max(0, Math.min(4, i))], t, s === 0 ? 0.3 : 0.2);
      if (s % 2 === 0) h.air('perc', s % 4 ? 2 : 0, 'tick', t, s ? 0.05 : 0.09, s % 4 ? 0.7 : 1); if (bar % 4 === 3 && s >= 3) h.tine('melody', 1, 'box', BOX[(bar + s) % 6], t, 0.24); if (s === 4 && bar % 2) h.tine('sparkle', 2, 'glass', spread(c, 81, 3)[bar % 3], t, 0.1);
    } },
  sounds: [['tick'], ['brush'], ['soft'], ...RISE.flatMap(m => [['kalimba', m], ['glass', m + 12]] as const), ...BOX.map(m => ['box', m] as const), ['drum', 45], ['marimba', 57], ['marimba', 64]],
  effect(k, type, t) {
    switch (type) {
      case 'guard-hop': k.drum(45, t, 0.24, 1.2, 0.3); return true;
      case 'wick': k.whoosh(1900, 700, 1200, t, 0.22, 0.14, 0.8); return true;
      case 'guard-out': k.drum(45, t, 0.6); k.tone(69, 45, t, 0.01, 0.5, 0.2, 'triangle', 1200); k.note('marimba', 64, t + 0.02, 0.4); k.note('marimba', 57, t + 0.12, 0.36); return true;
      case 'lid': k.whoosh(240, 700, 380, t, 0.6, 0.24, 0.6); RISE.forEach((m, j) => k.note('kalimba', m, t + 0.1 + j * 0.06, 0.22 + j * 0.02)); return true;
    }
    return false;
  },
};

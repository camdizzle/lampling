/** The bonus houses of World 1, and the register of World 2's (audio-drowsy.ts, audio-dreams.ts, audio-spare.ts): their quiet music and their small sounds. First versions, to be composed properly; all three stay in the map's key and pace, since they are rooms of the map.
 * In the Drum House the music only holds a chord: nothing may stand beside the tune that is hummed there. */
import { DREAMS } from './audio-dreams';
import { CUP } from './audio-cup';
import { DRAWERS, POST } from './audio-garden';
import { DROWSY } from './audio-drowsy';
import { LOST, ODD } from './audio-line';
import { SAIL } from './audio-sail';
import type { Land } from './audio-land';
import { CHEST_LAND } from './audio-chest';
import { ROW_LAND } from './audio-row';
import { SPARE } from './audio-spare';
import { HOUSE_DRUMS } from './audio-map';
import { SCORES, type Levels, type Score } from './audio-pieces';
import { spread } from './audio-score';
import type { Kit } from './audio-noon-fx';
import type { Want } from './audio-synth';

const map = SCORES.map, KEY = map.key, none: Levels = { pad: 0, pluck: 0, echo: 0, bass: 0, melody: 0, perc: 0, counter: 0, sparkle: 0 };
const room = (levels: Partial<Levels>, play: Score['play']): Score => ({ ...map, levels: () => ({ ...none, ...levels }), play });
<<<<<<< HEAD
export const HOUSES_TWO: Record<string, Land> = { drowsy: DROWSY, dreams: DREAMS, spare: SPARE, /* and World 3's */ sail: SAIL, cup: CUP, /* and World 4's */ post: POST, drawers: DRAWERS, /* and World 5's */ lost: LOST, odd: ODD, /* and the hidden rooms */ row: ROW_LAND, chest: CHEST_LAND };
=======
export const HOUSES_TWO: Record<string, Land> = { drowsy: DROWSY, dreams: DREAMS, spare: SPARE, /* and World 3's */ sail: SAIL, cup: CUP, /* and World 4's */ post: POST, drawers: DRAWERS, /* and the hidden rooms */ row: ROW_LAND, chest: CHEST_LAND };
>>>>>>> origin/main
export const HOUSE_SCORES: Record<string, Score> = {
  // Two plucked notes and what the wall gives back.
  shadow: room({ pad: 0.8, pluck: 0.9, echo: 0.7, bass: 0.6 }, (h, s, t, { bar, chord, step }) => {
    const c = spread(chord, 57, 5); if (s === 0) h.tine('bass', 1, 'bass', chord.bass, t, 0.4, step * 5); if (s === 0 || s === 3) { const m = c[(bar + s) % 5]; h.tine('pluck', 2, 'pizz', m, t, 0.4); h.tine('echo', 0, 'pizz', m - 12, t + step * 2, 0.3); } if (s === 6 && bar % 2) h.tine('pluck', 1, 'kalimba', c[4], t, 0.24);
  }),
  // A cradle.
  moths: room({ pad: 1, pluck: 0.8, counter: 0.6, sparkle: 0.6 }, (h, s, t, { bar, chord, step }) => {
    if (s % 4 === 0) h.tine('pluck', s ? 2 : 0, 'felt', spread(chord, 58, 4)[(bar + s / 4) % 4], t, 0.34, step * 4); if (s === 4 && bar % 2 === 0) h.wind('counter', 0, 'pipe', spread(chord, 65, 2)[bar % 4 ? 1 : 0], t, step * 6, 0.5); if (s === 7) h.tine('sparkle', 2, 'glass', spread(chord, 82, 3)[bar % 3], t, 0.16);
  }),
  drums: room({ pad: 0.7, echo: 0.4 }, (h, s, t) => { if (s === 0) h.air('echo', 2, 'shaker', t, 0.1); }),
  ...Object.fromEntries(Object.entries(HOUSES_TWO).map(([id, l]) => [id, l.score])),
};
export const HOUSE_SOUNDS: readonly Want[] = [['tick'], ['brush'], ['soft'], ...HOUSE_DRUMS.flatMap(m => [['drum', m], ['marimba', m + 12]] as const), ...[58, 62, 65, 70, 74, 77, 82].flatMap(m => [['kalimba', m], ['glass', m + 12]] as const)];

/** What one house needs besides the common ones. */
export const houseSounds = (name: string): readonly Want[] => HOUSES_TWO[name]?.sounds ?? [];

/** `i` and `n` as the events have them (sim-house.ts). True if nothing else should sound. */
export function houseEffect(k: Kit, type: string, t: number, i: number, n: number): boolean {
  const at = (m: number) => m - KEY, skin = HOUSE_DRUMS[i] ?? 50; if (HOUSES_TWO[k.place().piece]?.effect(k, type, t, n, 0, i)) return true;
  switch (type) {
    case 'hum': k.tone(at(skin + 12), at(skin + 12), t, 0.03, 0.34, 0.16, 'triangle', 900); k.drum(skin, t, 0.24); k.note('marimba', at(skin + 12), t, 0.2, 0.8); return true;
    case 'note':
      if (n === 1) { k.drum(skin, t, 0.62); k.note('marimba', at(skin + 12), t, 0.46, 1.2); } else if (n === 2) k.drum(skin, t, 0.24, 1, 0.25);
      else { k.drum(skin, t, 0.3, 0.8, 0.3); k.tone(at(skin + 7), at(skin - 6), t, 0.01, 0.4, 0.16, 'triangle', 1100); k.note('block', at(65), t + 0.16, 0.2, 0.3); } return true;
    case 'phrase': [70, 74, 77].forEach((m, j) => k.note('kalimba', at(m), t + 0.12 + j * 0.08, 0.3)); return true;
    case 'warmer': k.note('glass', at([70, 74, 77, 82][n] ?? 70), t, 0.16); return true;
    case 'alive': k.whoosh(300, 1800, 700, t, 0.7, 0.2, 0.6); [58, 65, 70, 74, 77].forEach((m, j) => k.note('kalimba', at(m), t + j * 0.07, 0.3)); return true;
    case 'join': k.note('glass', at(82 + (i % 3) * 2), t, 0.16); k.air('brush', t, 0.08, 1.8); return true;
    case 'lost': k.tone(at(77), at(70), t, 0.03, 0.4, 0.09, 'triangle', 1200); return true;
    case 'tucked': k.note('felt', at([58, 62, 65, 70, 74][i] ?? 70), t, 0.4, 1.6); k.note('glass', at(82), t + 0.12, 0.1); return true;
    case 'gift': k.hush(0.6, 1.4, t); [58, 65, 70, 74, 77, 82].forEach((m, j) => { k.note('kalimba', at(m), t + j * 0.1, 0.36); k.note('glass', at(m + 12), t + 0.05 + j * 0.1, 0.12); }); return true;
    case 'leave': k.air('brush', t, 0.2, 0.7); return true;
  }
  return false;
}

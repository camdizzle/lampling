/** The bonus houses of World 1, and the register of World 2's (audio-drowsy.ts, audio-dreams.ts, audio-spare.ts): their quiet music and their small sounds. All three stay in the map's key, pace and harmony, since they are rooms of the map; each has 16 bars of its own, and the second time round is not the first.
 * Shadow House: a call on plucked strings, and the wall says it again, an octave down and late. Every other time round the shadow answers from above instead.
 * Moth Nursery: a cradle song on felt over a bass that rocks, with wings in it.
 * In the Drum House the music only holds a chord: nothing may stand beside the tune that is hummed there. */
import { DREAMS } from './audio-dreams';
import { CUP } from './audio-cup';
import { DRAWERS, POST } from './audio-garden';
import { DROWSY } from './audio-drowsy';
import { LOST, ODD } from './audio-line';
import { GLOBES, STOVE } from './audio-frost';
import { PRACTICE_LAND, TANGLE_LAND } from './audio-organ';
import { SAIL } from './audio-sail';
import type { Land } from './audio-land';
import { CHEST_LAND } from './audio-chest';
import { ROW_LAND } from './audio-row';
import { SPARE } from './audio-spare';
import { HOUSE_DRUMS } from './audio-map';
import { SCORES, type Levels, type Score } from './audio-pieces';
import { spread, tune, type Chord } from './audio-score';
import type { Kit } from './audio-noon-fx';
import type { Want } from './audio-synth';

const map = SCORES.map, KEY = map.key, none: Levels = { pad: 0, pluck: 0, echo: 0, bass: 0, melody: 0, perc: 0, counter: 0, sparkle: 0 };
const rnd = (a: number, b: number) => a + Math.random() * (b - a), late = (t: number) => t + rnd(0, 0.009), root = (c: Chord) => (c.bass < 33 ? c.bass + 12 : c.bass);
const room = (levels: Partial<Levels>, play: Score['play'], melody = map.melody, counter = map.counter): Score => ({ ...map, melody, counter, levels: () => ({ ...none, ...levels }), play });
const CALL = tune(`D5:2 F5:2 -:4 | G5:1 F5:1 Eb5:2 -:4 | Bb4:2 D5:2 -:4 | C5:1 Bb4:1 A4:2 -:4 | D5:2 F5:2 -:4 | A5:1 G5:3 -:4 | Eb5:2 G5:1 F5:1 -:4 | C5:4 -:4
  | G4:3 D5:3 -:2 | C5:3 A4:3 -:2 | Bb4:3 G5:3 -:2 | F5:2 D5:4 -:2 | Eb5:2 C5:2 G4:3 -:1 | Bb4:2 C5:4 -:2 | D5:1 Eb5:1 D5:1 Bb4:1 G4:3 -:1 | Bb4:5 -:3`);
/** The pipe under the cradle song: one long note a bar. */
const HUSHED = tune(`D4:8 | Bb3:8 | Bb3:8 | A3:8 | D4:8 | G4:8 | Eb4:8 | C4:8 | Bb3:8 | A3:8 | G3:8 | D4:8 | Eb4:8 | C4:8 | Bb3:8 | D4:8`);
const CRADLE = tune(`Bb4:4 F5:4 | Eb5:2 D5:4 -:2 | Bb4:4 D5:4 | C5:6 -:2 | F5:4 D5:2 Bb4:2 | G4:4 Bb4:4 | Eb5:4 D5:2 C5:2 | C5:6 -:2
  | G4:4 D5:4 | C5:2 A4:4 -:2 | Bb4:4 G5:4 | F5:6 -:2 | Eb5:4 C5:2 G4:2 | Bb4:4 C5:4 | D5:2 Bb4:2 G4:4 | Bb4:6 -:2`);
export const HOUSES_TWO: Record<string, Land> = { drowsy: DROWSY, dreams: DREAMS, spare: SPARE, /* and World 3's */ sail: SAIL, cup: CUP, /* and World 4's */ post: POST, drawers: DRAWERS, /* and World 5's */ lost: LOST, odd: ODD, /* and World 6's */ stove: STOVE, globes: GLOBES, /* and World 7's */ tangle: TANGLE_LAND, practice: PRACTICE_LAND, /* and the hidden rooms */ row: ROW_LAND, chest: CHEST_LAND };
export const HOUSE_SCORES: Record<string, Score> = {
  // Every phrase leaves room for what the wall gives back.
  shadow: room({ pad: 0.72, pluck: 0.8, echo: 0.8, bass: 0.7, melody: 0.9, perc: 0.5, sparkle: 0.4 }, (h, s, t, { bar, pass, chord, step }) => {
    const c = spread(chord, 57, 5), low = root(chord), above = pass % 2 === 1, wide = bar >= 8;
    if (s === 0) h.tine('bass', 1, 'bass', low, t, 0.46, step * 5); if (s === 5 && wide) h.tine('bass', 1, 'bass', low, t, 0.26, step * 2.4);
    for (const [at, m, len] of CALL[bar]) {
      if (at === s) { h.tine('melody', 0, 'pizz', m, late(t), 0.56 * rnd(0.93, 1.06)); if (len > 2) h.tine('melody', 0, 'felt', m, late(t), 0.24); }
      if (at + (wide ? 3 : 4) === s) { h.tine('echo', 2, above ? 'glass' : 'pizz', m + (above ? 12 : -12), late(t), above ? 0.22 : 0.5); if (!above && len > 2) h.tine('echo', 2, 'bowl', m - 12, late(t), 0.24); }
    }
    // Tiptoe underneath, where it opens out; a floorboard now and then.
    if (wide && s % 2) h.tine('pluck', s % 4 === 1 ? 0 : 2, 'kalimba', c[(s >> 1) + bar & 3], late(t), 0.2); if (!wide && s === 7 && bar % 2) h.tine('pluck', 1, 'kalimba', c[4], late(t), 0.26);
    if (s === 4) h.air('perc', 2, 'brush', t, 0.16, 0.9); if (s === 6 && bar % 4 === 3) for (const j of [0, 0.09]) h.air('perc', 0, 'tick', t + j, 0.14, 0.5 + j); if (s === 3 && bar % 4 === 1) h.tine('sparkle', 2, 'glass', spread(chord, 81, 3)[bar % 3], late(t), 0.2);
  }, CALL),
  // A cradle: down on the one, up on the five.
  moths: room({ pad: 0.9, pluck: 0.7, bass: 0.62, melody: 0.85, counter: 0.55, sparkle: 0.6 }, (h, s, t, { bar, pass, chord, step }) => {
    const c = spread(chord, 53, 4), box = pass % 2 === 1 && bar < 8;
    if (s === 0) h.tine('bass', 1, 'bass', root(chord), t, 0.4, step * 6); if (s === 0 || s === 4) h.tine('pluck', s ? 2 : 0, 'felt', c[s ? 2 : 0], late(t), s ? 0.26 : 0.34, step * 4); if (s === 3 || s === 7 && bar % 2) h.tine('pluck', 1, 'felt', c[s === 3 ? 1 : 3], late(t), 0.2, step * 3);
    for (const [at, m, len] of CRADLE[bar]) if (at === s) { h.tine('melody', 1, box ? 'box' : 'felt', m, late(t), (s ? 0.48 : 0.56) * rnd(0.93, 1.05), step * len * 1.3); if (len > 3) h.tine('melody', 2, 'glass', m, late(t), 0.13); }
    for (const [at, m, len] of HUSHED[bar]) if (at === s && (bar >= 8 || pass % 2)) h.wind('counter', 0, 'pipe', m, t, step * len * 0.95, 0.6);
    // Wings, settling.
    if (s === 6 && bar % 4 === 3) for (let j = 0; j < 3; j++) h.tine('sparkle', j % 2 ? 0 : 2, 'glass', spread(chord, 82, 3)[2 - j], t + j * 0.11, 0.15 - 0.02 * j); else if (s === 7 && bar % 4 === 1) h.tine('sparkle', 0, 'glass', spread(chord, 82, 3)[bar % 3], late(t), 0.15);
  }, CRADLE, HUSHED),
  // No notes but the pad and one far below the drums: the river outside goes by, and the shaker keeps the room breathing.
  drums: room({ pad: 0.75, echo: 0.5, bass: 0.5 }, (h, s, t, { bar, chord, step }) => {
    if (s === 0) h.air('echo', 2, 'shaker', t, 0.12); if (s === 4) h.air('echo', 0, 'shaker', t, 0.07, 0.9); if (s === 0 && bar % 2 === 0) { h.tine('bass', 1, 'bass', root(chord), t, 0.32, step * 7); h.air('echo', bar % 4 ? 0 : 2, 'surf', t, 0.13, 0.7); }
  }),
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
    case 'lost': k.tone(at(77), at(70), t, 0.03, 0.4, 0.16, 'triangle', 1200); k.note('kalimba', at(70), t + 0.3, 0.16, 0.8); return true;
    case 'tucked': k.note('felt', at([58, 62, 65, 70, 74][i] ?? 70), t, 0.4, 1.6); k.note('glass', at(82), t + 0.12, 0.1); return true;
    case 'gift': k.hush(0.6, 1.4, t); [58, 65, 70, 74, 77, 82].forEach((m, j) => { k.note('kalimba', at(m), t + j * 0.1, 0.36); k.note('glass', at(m + 12), t + 0.05 + j * 0.1, 0.12); }); return true;
    case 'leave': k.air('brush', t, 0.2, 0.7); return true;
  }
  return false;
}

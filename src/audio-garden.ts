/**
 * The tune of World 4's board, `garden`: "One Note Taller" (audio-tall.ts), all of it, 32 bars in D.
 *   A  (0-15)   the tune that sets out the same way each time and gets one note further up
 *   B  (16-31)  what it hopes for up there: long lines in B minor, once over a chord that is not in the key and is brighter
 * Before the first lamp it is a pipe, two plucked strings and a lot of garden. Every lit place adds the voice it has in its level, softly (`play`). When the hat comes off and it is day (`dawn`), it begins again with everybody.
 * Its two houses share harmony and pace. The board's small sounds stand below; whatever is not its own goes on to `boardEffect`.
 */
import type { BoardMusic } from './audio-boards';
import type { BoardSound } from './board/def';
import type { Ear } from './audio';
import type { Land } from './audio-land';
import { boardEffect } from './audio-map';
import type { Kit } from './audio-noon-fx';
import type { Mood, Pan, Score } from './audio-pieces';
import { line, penta, spread, tune } from './audio-score';
import type { TineName, Want } from './audio-synth';
import { H, TALLER, TALLER_CHORDS, TALLER_LOW, fifth, late, rnd, root } from './audio-tall';

const HOPE = `B4:2 D5:2 F#5:4 | G5:3 F#5:1 D5:4 | A4:2 D5:2 F#5:3 E5:1 | E5:6 -:2 | B4:2 D5:2 F#5:4 | B5:3 A5:1 G5:4 | G5:2 F#5:1 E5:1 D5:2 E5:2 | C#5:6 -:2
  | B5:4 A5:2 G5:2 | A5:3 F#5:1 D5:4 | E5:2 G5:2 B5:2 A5:2 | F#5:6 -:2 | D5:2 F#5:2 B5:4 | G#5:3 B5:1 E5:4 | E5:2 D5:2 A5:4 | G5:2 E5:2 C#5:4`;
const HOPE_LOW = `D4:4 F#4:4 | B3:8 | F#4:4 D4:4 | C#4:8 | D4:8 | G4:4 D4:4 | B3:4 G3:4 | E4:4 C#4:4 | D4:4 B3:4 | A3:8 | G3:4 B3:4 | A3:4 D4:4 | F#4:4 D4:4 | E4:4 G#3:4 | A3:4 D4:4 | C#4:4 E4:4`;
const CHORDS = `${TALLER_CHORDS} Bm Gj D A Bm G Em7 A G D/F# Em7 D Gj E As A7`, STEP = 0.262;
const PLACES = ['1', '2', '3', 'D', '4', '5', 'M', '6', 'K'], HOUSES = ['A', 'B'];
const has = (p: Pick<Mood, 'places'>, id: string) => !!p.places && p.places.indexOf(id) >= 0, count = (p: Pick<Mood, 'places'>) => PLACES.reduce((n, id) => n + (has(p, id) ? 1 : 0), 0);
/** How loud the tune is with so many places: alone it has to carry the whole garden. */
const ALONE = [1.4, 1.3, 1.2, 1.12, 1.06, 1, 0.96, 0.93, 0.9, 0.86];

const score: Score = {
  bars: 32, steps: 8, step: STEP, beat: 2, key: 0, trim: 1.05, melody: tune(`${TALLER} | ${HOPE}`), counter: tune(`${TALLER_LOW} | ${HOPE_LOW}`), dusk: line(CHORDS, H),
  mix: { pad: [0.48, 0.85], pluck: [0.5, 0.6], echo: [0.44, 0.7], bass: [0.52, 0], melody: [0.74, 0.18], perc: [0.46, 0.5], counter: [0.42, 0.45], sparkle: [0.36, 0.85] }, pad: { low: 52, count: 4, attack: 1, release: 1.5, level: 0.095 },
  live: { room: () => 0.75, moods: [{ places: [] }, { places: [...PLACES.slice(0, 4), 'A'] }, { places: [...PLACES, ...HOUSES] }], slow: 0.8 },
  levels(p) { const n = count(p), k = n / 9; return { pad: 0.6 + 0.35 * k, pluck: 0.95, echo: 1, bass: 0.95, melody: 0.95 * ALONE[n], perc: 0.55 + 0.35 * k, counter: 0.35 + 0.55 * k, sparkle: 0.6 + 0.3 * k }; },
  play(h, s, t, p) {
    const { bar, pass, chord: c, step } = p, n = count(p), b = bar >= 16, all = has(p, 'K'), r = root(c), five = fifth(c, r), up = spread(c, 57, 6), v = rnd(0.94, 1.05);
    if (s === 0) { h.tine('bass', 1, 'bass', r, t, 0.46, step * 3.2); h.tine('bass', 1, 'pizz', r + (r < 36 ? 12 : 0), t, 0.42); } if (s === 4) h.tine('bass', 1, 'pizz', r < 36 ? five : five - 12 > 30 ? five - 12 : five, t, 0.32); if (s === 7 && bar % 4 === 3) h.tine('bass', 1, 'pizz', r + 12, t, 0.2);
    for (const [at, m, len] of score.melody[bar]) if (at === s) {
      const d = len * step * 0.94, when = late(t); h.wind('melody', 1, pass % 2 && !b ? 'clarinet' : 'pipe', pass % 2 && !b ? m - 12 : m, when, d, 0.62 * v); h.tine('melody', 2, 'kalimba', m, when, 0.32 * v);
      if (b && n > 3) h.wind('melody', 0, 'alto', m - 12, when, d, 0.34 * v); if (all) h.wind('melody', 0, 'strings', m, when, d, 0.4 * v);
      // The place where the bees live hums the tune's long notes an octave up, very small.
      if (has(p, 'D') && len > 2) h.tine('echo', 0, 'box', m + 12, when + step * 0.5, 0.15 * v);
    }
    for (const [at, m, len] of score.counter![bar]) if (at === s && n > 1) h.wind('counter', at ? 2 : 0, n > 4 ? 'strings' : 'clarinet', m, t, len * step * 0.97, n > 4 ? 0.75 : 0.42);
    // What walks: two strings until the lawn is lit, then a lute with all its fingers.
    if (s === 2 || s === 6) { if (has(p, '1')) for (let k = 0; k < 3; k++) h.tine('pluck', s === 2 ? 0 : 2, 'lute', up[k + (s === 6 ? 1 : 0)], late(t) + k * 0.012, 0.18 * v, step * 1.3); else h.tine('pluck', s === 2 ? 0 : 2, 'pizz', up[s === 2 ? 1 : 2], late(t), 0.28 * v); }
    if (has(p, '2') && s % 2 === 0) h.tine('pluck', (s % 3) as Pan, 'harp', spread(c, 50, 8)[(bar % 2 ? [6, 5, 3, 2] : [1, 3, 4, 6])[s / 2]], late(t), 0.14 * v);
    // One pan goes up, and the other one down.
    if (has(p, '3') && (s === 3 || s === 7)) h.tine('echo', s === 3 ? 2 : 0, 'marimba', spread(c, 58, 5)[s === 3 ? (bar % 4) : 4 - (bar % 4)], late(t), 0.24 * v);
    if (has(p, '4') && s === 5 && bar % 2) h.wind('echo', 0, 'horn', spread(c, 45, 3)[1], t, step * 2.6, 0.22);
    if (has(p, '5') && bar % 4 === 3 && s < 6) h.tine('sparkle', (s % 3) as Pan, 'glass', spread(c, 76, 6)[s], late(t), 0.16 * v);
    if (has(p, 'M') && s === (bar % 2 ? 0 : 4)) h.tine('echo', bar % 2 ? 0 : 2, 'zither', spread(c, 60, 3)[bar % 3], late(t), 0.26 * v);
    // Far too big, and the same again far too small.
    if (has(p, '6') && bar % 8 === 6 && s === 0) h.wind('counter', 0, 'horn', spread(c, 48, 3)[0], t, step * 5, 0.4); if (has(p, '6') && bar % 8 === 7 && s > 3) h.wind('sparkle', 2, 'whistle', spread(c, 81, 4)[s - 4], t, step * 0.8, 0.2);
    h.air('perc', 2, 'shaker', t, (s % 2 ? 0.06 : 0.12) * v); if (s === 0 && n > 2) h.hit('perc', 1, 38, t, 0.3); if (s === 4 && n > 0) h.air('perc', 0, 'brush', t, 0.13, 1.2);
    if (s === (bar * 5 + 2) % 8 && bar % 3 === 0) h.air('perc', bar % 2 ? 0 : 2, 'drop', late(t), 0.13, 2 ** ((spread(c, 79, 3)[bar % 3] - 84) / 12)); if ((s * 5 + bar * 3) % 13 === 0) h.tine('sparkle', s % 2 ? 0 : 2, 'glass', spread(c, 81, 3)[bar % 3], late(t), 0.15 * v);
  },
};

const VOICES: readonly TineName[] = ['lute', 'harp', 'marimba', 'box', 'pizz', 'glass', 'zither', 'kalimba', 'bell'];
function effect(k: Kit, kind: BoardSound, t: number, n: number) {
  switch (kind) {
    case 'uncurl': // Fern after fern lets go: a rustle that opens, and three soft notes.
      k.whoosh(500, 2200, 1400, t, 0.8, 0.2, 0.6); for (let j = 0; j < 5; j++) k.air('brush', t + j * 0.09, 0.13 - 0.015 * j, 1 + 0.12 * j); [62, 66, 69].forEach((m, j) => k.note('kalimba', m, t + 0.16 + j * 0.13, 0.2, 1.1)); return;
    case 'fair': // The last drops, and then nothing falls any more.
      for (let j = 0; j < 5; j++) k.drop([86, 81, 78, 74, 69][j], t + j * (0.12 + 0.05 * j), 0.17 - 0.02 * j); [74, 78, 81].forEach((m, j) => k.note('zither', m, t + 1.0 + j * 0.12, 0.2, 1.4)); return;
    case 'hat': // Straw over straw, very slowly, and a hundred years of moss.
      k.hush(0.35, 2.4, t); for (let j = 0; j < 9; j++) k.air('brush', t + j * 0.22, 0.2 + 0.02 * j, 0.42 + 0.03 * j); k.whoosh(160, 700, 300, t, 2.2, 0.4, 0.5); k.tone(38, 45, t + 0.1, 0.7, 1.8, 0.1, 'triangle', 420); k.drum(33, t + 2.1, 0.32, 0.8, 0.5); return;
    case 'blink': for (const j of [0, 1]) { k.note('block', 62 + 7 * j, t + j * 0.16, 0.22, 0.3); k.note('kalimba', 74 + 7 * j, t + j * 0.16, 0.28, 1.2); } return;
    case 'dawn': // He says good morning, and he means everybody.
      k.whoosh(300, 2600, 1100, t, 2.6, 0.26, 0.5); [38, 50, 57, 62, 66, 69].forEach((m, j) => k.tone(m, m, t + 0.06 * j, 0.7, 3, 0.06, 'triangle', 1200)); k.sing([[0, 45, 420, 900, 0], [0.35, 50, 520, 1000, 0.5], [0.9, 57, 640, 1100, 0.5], [1.5, 50, 420, 850, 0]], t + 0.2, 0.7, 0.2); [74, 78, 81, 86, 90].forEach((m, j) => k.note('glass', m, t + 0.4 + j * 0.13, 0.15, 1.8)); return;
    case 'cup': // Off it goes, over the whole garden.
      k.note('glass', 81, t, 0.24, 1); k.note('block', 69, t, 0.2, 0.3); k.whoosh(500, 1900, 600, t + 0.05, 1.6, 0.24, 0.6); for (let j = 0; j < 8; j++) k.note('kalimba', penta(j - 2), t + 0.12 + j * 0.16, 0.2, 0.9); k.note('glass', 74, t + 1.68, 0.3, 1.6); k.note('bell', 62, t + 1.7, 0.2, 2); return;
    case 'sip': for (let j = 0; j < 6; j++) k.air('brush', t + 0.45 + j * 0.055, 0.09 + 0.012 * j, 2 + 0.1 * j); k.tone(57, 50, t + 1.3, 0.12, 0.7, 0.1, 'triangle', 600); return;
    case 'palm': k.drum(38, t + 0.45, 0.3, 0.8, 0.4); [50, 57, 62, 69].forEach((m, j) => k.note('felt', m, t + j * 0.13, 0.3, 1.8)); return;
    default: boardEffect(k, kind, t, n, VOICES);
  }
}
const at = (name: TineName, ...ms: number[]): Want[] => ms.map(m => [name, m] as const);
const SOUNDS: readonly Want[] = [['tick'], ['drop'], ['brush'], ['soft'], ['drum', 33], ['drum', 38], ['drum', 45], ...VOICES.flatMap(v => at(v, ...(v === 'bell' ? [50, 57, 62, 66, 69] : [62, 69, 74, 78, 81]))), ...at('kalimba', 66, 86), ...at('zither', 74, 78, 81), ...at('glass', 86, 90), ...at('felt', 50, 57, 62, 69), ...at('block', 62, 69), ...at('bell', 90, 97)];
export const GARDEN: Land = { score, sounds: SOUNDS, effect: () => false };
export const GARDEN_BOARD: BoardMusic = { places: [...PLACES, ...HOUSES], sounds: SOUNDS, effect, again: 'dawn' };

// ------------------------------------------------------------------ the two houses
/** `post` and `drawers`: rooms of the garden, so they have its harmony. The first grows a line higher with every mark; in the second each drawer that opens brings a player with it. `cue`: how many so far. */
const room = (kind: 'post' | 'drawers'): Score => ({
  ...score, bars: 16, melody: score.melody.slice(0, 16), counter: score.counter!.slice(0, 16), dusk: score.dusk.slice(0, 16), live: { room: () => 0.4, moods: [{}, { cue: 3 }, { cue: 8 }], slow: 0.7 },
  levels: p => { const k = Math.min(1, (p.cue ?? 0) / 7); return { pad: 0.7 + 0.2 * k, pluck: 0.8, echo: 0.5 + 0.4 * k, bass: 0.7, melody: k > 0 ? 0.55 + 0.4 * k : 0, perc: 0.4, counter: k > 0.4 ? 0.7 : 0, sparkle: 0.3 + 0.5 * k }; },
  play(h, s, t, p) {
    const { bar, chord: c, step } = p, q = p.cue ?? 0, v = rnd(0.94, 1.05), lift = kind === 'post' ? q : 0; if (s === 0) h.tine('bass', 1, 'pizz', root(c) + (root(c) < 36 ? 12 : 0), t, 0.45);
    if (s % 2 === 0) h.tine('pluck', (s % 3) as Pan, kind === 'post' ? 'felt' : 'marimba', spread(c, 52 + lift, 5)[(bar % 2 ? [3, 2, 1, 2] : [0, 2, 3, 4])[s / 2]], late(t), (s ? 0.2 : 0.28) * v);
    for (const [at, m, len] of score.melody[bar]) if (at === s) { h.tine('melody', 1, kind === 'post' ? 'kalimba' : 'box', m, late(t), 0.42 * v); if (q > 3) h.wind('melody', 0, 'pipe', m, late(t), len * step * 0.9, 0.34 * v); }
    for (const [at, m, len] of score.counter![bar]) if (at === s) h.wind('counter', 2, 'clarinet', m, t, len * step * 0.95, 0.4); if (kind === 'drawers' && q > 1 && s === 3) h.tine('echo', 0, 'lute', spread(c, 62, 3)[bar % 3], late(t), 0.2 * v); if (kind === 'drawers' && q > 4 && s === 7) h.tine('echo', 2, 'harp', spread(c, 69, 3)[bar % 3], late(t), 0.2 * v);
    if (kind === 'post' && s === 0) h.air('perc', 0, 'tick', t, 0.07, 0.8); if (kind === 'post' && s === 4) h.air('perc', 0, 'tick', t, 0.05, 1); if ((s * 5 + bar * 3) % 13 === 0) h.tine('sparkle', 2, 'glass', spread(c, 79, 3)[bar % 3], late(t), 0.16 * v);
  },
});
function inside(k: Kit, type: string, t: number, n: number): boolean {
  if (type === 'mark') { const m = penta(n - 3); k.air('brush', t, 0.2, 1.6); k.air('brush', t + 0.07, 0.15, 1.8); k.note('kalimba', m, t + 0.05, 0.4, 1.4); k.note('glass', m + 12, t + 0.08, 0.12); k.note('block', m, t + 0.05, 0.16, 0.3); return true; }
  if (type === 'measured') { k.air('brush', t, 0.24, 1.2); k.air('brush', t + 0.12, 0.2, 1.4); [62, 69].forEach((m, j) => k.note('box', m, t + 0.3 + j * 0.14, 0.4, 1.6)); return true; }
  if (type === 'drawer') { const m = penta(n - 2); k.whoosh(260, 700, 300, t, 0.24, 0.2, 0.7); k.note('wood', 50 + (n % 3) * 2, t + 0.14, 0.26, 0.4); for (let j = 0; j < 4; j++) k.note('marimba', penta(n - 2 + j), t + 0.2 + j * 0.07, 0.22, 0.6); k.note('glass', m + 12, t + 0.5, 0.12); return true; }
  return false;
}
const ear = (): Ear => (s, _t, _x, _y, to) => to.cue(s.house?.post?.n ?? s.house?.drawers?.n ?? 0);
const INSIDE: readonly Want[] = [['soft'], ['brush'], ['tick'], ...[-2, -1, 0, 1, 2, 3, 4, 5, 6, 7].flatMap(i => [['kalimba', penta(i)], ['marimba', penta(i)], ['glass', penta(i) + 12], ['block', penta(i)]] as const), ...at('wood', 50, 52, 54), ...at('box', 62, 69)];
export const POST: Land = { score: room('post'), ear, effect: inside, sounds: INSIDE }, DRAWERS: Land = { score: room('drawers'), ear, effect: inside, sounds: INSIDE };

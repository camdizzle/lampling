/**
 * The tune of World 6's board, `frost`: "Still Tuesday" (audio-cold.ts), all of it, 24 bars in D.
 *   A  (0-15)   the tune that comes down like the first snow and lies where it fell
 *   B  (16-23)  the windows, and who is behind them
 * Before the first lamp it is a music box in an empty street. Every lit place adds the voice it has in its level, softly (`play`). When the winter is let go (`dawn`), it begins anew with everybody.
 * The board's two houses share harmony and pace. Whatever is not the board's own goes on to `boardEffect`.
 */
import type { Ear } from './audio';
import type { BoardMusic } from './audio-boards';
import { KEPT, KEPT_CHORDS, PANES, PANES_CHORDS } from './audio-cold';
import type { Land } from './audio-land';
import { boardEffect } from './audio-map';
import type { Kit } from './audio-noon-fx';
import type { Mood, Pan, Score } from './audio-pieces';
import { line, spread, tune } from './audio-score';
import type { TineName, Want } from './audio-synth';
import { H, fifth, late, rnd, root } from './audio-tall';
import type { BoardSound } from './board/def';

const LOW = `A4:4 F#4:4 | F#4:4 D4:4 | G4:4 B3:4 | C#4:4 E4:4 | D4:4 F#4:4 | A4:4 F#4:4 | D4:4 B3:4 | C#4:4 A3:4 | A4:4 F#4:4 | D4:4 B3:4 | E4:4 G4:4 | B4:4 G#4:4 | G4:4 B3:4 | D4:4 F#4:4 | C#4:4 E4:4 | D4:8 | D4:4 F#4:4 | C#4:4 A3:4 | B3:4 D4:4 | F#4:4 D4:4 | E4:4 G4:4 | F#4:4 D4:4 | D4:4 G4:4 | E4:4 C#4:4`;
const CHORDS = `${KEPT_CHORDS} ${PANES_CHORDS}`, STEP = 0.262, PLACES = ['1', '2', '3', 'D', '4', '5', '6', '7', 'C', '8', '9', '10', 'W', 'K'], HOUSES = ['A', 'B'];
const has = (p: Pick<Mood, 'places'>, id: string) => !!p.places && p.places.indexOf(id) >= 0, count = (p: Pick<Mood, 'places'>) => PLACES.reduce((n, id) => n + (has(p, id) ? 1 : 0), 0);

const score: Score = {
  bars: 24, steps: 8, step: STEP, beat: 2, key: -2, trim: 1.05, melody: tune(`${KEPT} | ${PANES}`), counter: tune(LOW), dusk: line(CHORDS, H),
  mix: { pad: [0.48, 0.9], pluck: [0.5, 0.65], echo: [0.44, 0.8], bass: [0.52, 0], melody: [0.74, 0.3], perc: [0.42, 0.55], counter: [0.42, 0.55], sparkle: [0.38, 0.9] }, pad: { low: 52, count: 4, attack: 1.2, release: 1.8, level: 0.09 },
  live: { room: () => 0.95, moods: [{ places: [] }, { places: [...PLACES.slice(0, 5), 'A'] }, { places: [...PLACES, ...HOUSES] }], slow: 0.8 },
  levels(p) { const n = count(p), k = n / PLACES.length; return { pad: 0.6 + 0.4 * k, pluck: 0.9, echo: 0.95, bass: 0.7 + 0.25 * k, melody: 0.95 * (1.4 - 0.54 * Math.sqrt(k)), perc: 0.45 + 0.4 * k, counter: 0.3 + 0.6 * k, sparkle: 0.7 + 0.25 * k }; },
  play(h, s, t, p) {
    const { bar, pass, chord: c, step } = p, n = count(p), b = bar >= 16, all = has(p, 'K'), r = root(c), five = fifth(c, r), up = spread(c, 57, 6), v = rnd(0.94, 1.05);
    if (s === 0) { h.tine('bass', 1, 'bass', r, t, 0.42, step * 3.4); if (n > 0) h.tine('bass', 1, 'pizz', r + (r < 36 ? 12 : 0), t, 0.36); } if (s === 4 && n > 1) h.tine('bass', 1, 'pizz', r < 36 ? five : five - 12 > 30 ? five - 12 : five, t, 0.26);
    for (const [at, m, len] of score.melody[bar]) if (at === s) {
      const d = len * step * 0.95, when = late(t); h.tine('melody', 1, 'box', m, when, 0.44 * v); if (n > 0) h.wind('melody', 1, pass % 2 && !b ? 'alto' : 'whistle', pass % 2 && !b ? m - 12 : m, when, d, 0.42 * v);
      if (all) h.wind('melody', 0, 'strings', m, when, d, 0.42 * v); if (has(p, '6') && len > 2) h.tine('echo', 0, 'glass', m + 12, when + step * 0.5, 0.11 * v);
    }
    for (const [at, m, len] of score.counter![bar]) if (at === s && n > 1) h.wind('counter', at ? 2 : 0, n > 6 ? 'strings' : 'clarinet', m, t, len * step * 0.97, n > 6 ? 0.7 : 0.4);
    // Plucked strings that walk in snow; a harp from the slow flurry on.
    if (s === 2 || s === 5 || (s === 6 && has(p, '1'))) h.tine('pluck', s === 5 ? 2 : 0, 'pizz', up[s === 2 ? 0 : s === 5 ? 2 : 1], late(t), 0.26 * v, step * 1.6); if (has(p, '2') && s % 2 === 0) h.tine('pluck', (s % 3) as Pan, 'harp', spread(c, 50, 8)[1 + s / 2 + (bar % 2) * 3], late(t), 0.13 * v);
    if (has(p, '3') && (s === 1 || s === 3)) h.tine('echo', 2, 'glass', spread(c, 74, 3)[s === 1 ? 0 : 2], late(t), 0.1 * v); if (has(p, 'D') && s % 4 === 3) h.tine('perc', 0, 'wood', 50 + (bar % 2) * 3, t, 0.12 * v);
    if (has(p, '4') && b && s % 2 === 1) h.tine('echo', 0, 'marimba', spread(c, 69, 4)[(s - 1) / 2], late(t), 0.13 * v); if (has(p, '5') && s === 7 && bar % 2) h.tine('echo', 2, 'kalimba', spread(c, 57, 3)[bar % 3], late(t), 0.2 * v);
    if (has(p, '7') && bar % 4 === 3 && s < 6) h.tine('echo', s % 2 ? 0 : 2, 'harp', spread(c, 62, 7)[6 - s], late(t), 0.16 * v); if (has(p, 'C') && bar % 8 === 4 && s === 4) h.wind('counter', 2, 'owl', spread(c, 69, 3)[1], t, step * 2.4, 0.3);
    if (has(p, '8') && b && s % 3 === 0) h.tine('pluck', 2, 'lute', spread(c, 62, 4)[s / 3], late(t), 0.16 * v); if (has(p, '9') && s === 6 && bar % 2) h.air('perc', 2, 'drop', late(t), 0.13, 2 ** ((spread(c, 76, 3)[bar % 3] - 84) / 12));
    if (has(p, '10') && s === (bar % 2 ? 0 : 4)) h.wind('counter', 0, 'rim', spread(c, 74, 3)[bar % 3], t, step * 3.4, 0.24); if (has(p, 'W') && s % 4 === 1) h.tine('perc', 2, 'desk', spread(c, 74, 2)[bar % 2], t, 0.06 * v);
    if (n > 0) h.air('perc', 2, 'shaker', t, (s % 2 ? 0.045 : 0.1) * v); if (s === 0 && n > 3) h.hit('perc', 1, 38, t, 0.26); if (s === 4 && n > 1) h.air('perc', 0, 'brush', t, 0.12, 1.1); if ((s * 5 + bar * 3) % 11 === 0) h.tine('sparkle', s % 2 ? 0 : 2, 'glass', spread(c, 81, 3)[bar % 3], late(t), 0.13 * v);
  },
};

const VOICES: readonly TineName[] = ['box', 'harp', 'glass', 'wood', 'marimba', 'kalimba', 'glass', 'harp', 'zither', 'lute', 'glass', 'box', 'marimba', 'bell'];
function effect(k: Kit, kind: BoardSound, t: number, n: number) {
  switch (kind) {
    case 'drift': // It lets go all at once, and then for a while a little at a time.
      k.whoosh(700, 200, 90, t, 1.1, 0.46, 0.6); k.drum(38, t + 0.55, 0.4, 0.8, 0.5); for (let j = 0; j < 7; j++) k.air('soft', t + 0.5 + j * 0.1, 0.24 - 0.026 * j, 0.7 + 0.05 * j); [62, 69, 74].forEach((m, j) => k.note('box', m, t + 1.0 + j * 0.12, 0.26, 1.6)); return;
    case 'supper': // Somebody at a door, with a bell.
      for (let j = 0; j < 6; j++) k.note('bell', j % 2 ? 69 : 74, t + j * 0.13, 0.26 - 0.02 * j, 1); k.sing([[0, 66, 700, 1500, 0], [0.12, 69, 760, 1600, 0.7], [0.45, 62, 560, 1300, 0]], t + 0.95, 0.35, 0.24); return;
    case 'skid': k.whoosh(1400, 700, 240, t, 0.9, 0.36, 0.7); for (let j = 0; j < 8; j++) k.air('shaker', t + j * 0.09, 0.24 - 0.022 * j, 1); k.drum(45, t + 0.86, 0.32, 0.9, 0.3); return;
    case 'dawn': k.whoosh(300, 2600, 1100, t, 2.6, 0.24, 0.5); [38, 50, 57, 62, 66, 69].forEach((m, j) => k.tone(m, m, t + 0.06 * j, 0.7, 3, 0.06, 'triangle', 1200)); [62, 66, 69, 74, 78, 81, 86, 90].forEach((m, j) => k.note(j < 5 ? 'harp' : 'glass', m, t + 0.3 + j * 0.12, 0.2, 2)); return;
    case 'crack': for (let j = 0; j < 3; j++) { k.air('tick', t + j * 0.19, 0.42 - 0.08 * j, 0.6 + 0.2 * j); k.tone(74 - j * 5, 45, t + j * 0.19, 0.005, 0.3, 0.09, 'triangle', 1800); } for (let j = 0; j < 9; j++) k.drop(69 + ((j * 5) % 14), t + 0.7 + j * 0.13, 0.14); return;
    case 'boat': for (let j = 0; j < 4; j++) { k.note('wood', 50 + (j % 2) * 3, t + j * 0.28, 0.2, 0.4); k.whoosh(260, 700, 300, t + j * 0.28 + 0.05, 0.3, 0.16, 0.6); } [62, 69, 74].forEach((m, j) => k.note('felt', m, t + 1.15 + j * 0.13, 0.28, 1.8)); return;
    default: boardEffect(k, kind, t, n, VOICES);
  }
}
const at = (name: TineName, ...ms: number[]): Want[] => ms.map(m => [name, m] as const);
const SOUNDS: readonly Want[] = [['tick'], ['drop'], ['brush'], ['soft'], ['shaker'], ['drum', 33], ['drum', 38], ['drum', 45], ...[...new Set(VOICES)].flatMap(v => at(v, ...(v === 'bell' ? [50, 57, 62, 66, 69, 74] : v === 'wood' ? [50, 53, 54, 57, 62] : [62, 69, 74, 78, 81]))), ...at('harp', 66, 86), ...at('glass', 86, 90), ...at('felt', 62, 69, 74), ...at('bell', 90, 97)];
export const FROST: Land = { score, sounds: SOUNDS, effect: () => false };
export const FROST_BOARD: BoardMusic = { places: [...PLACES, ...HOUSES], sounds: SOUNDS, effect, again: 'dawn' };

// ------------------------------------------------------------------ the two houses
/** `stove` and `globes`. In the kitchen the tune warms up with the fire; at the globe maker's every pair brings back a part of it. `cue`: how much of it there is, 0 to 3. */
const room = (kind: 'stove' | 'globes'): Score => ({
  ...score, bars: 16, melody: score.melody.slice(0, 16), counter: score.counter!.slice(0, 16), dusk: score.dusk.slice(0, 16), live: { room: () => 0.45, moods: [{}, { cue: 1 }, { cue: 3 }], slow: 0.7 },
  levels: p => { const k = Math.min(1, (p.cue ?? 0) / 3); return { pad: 0.65 + 0.25 * k, pluck: 0.85, echo: 0.6, bass: 0.7, melody: k > 0 ? 0.5 + 0.45 * k : 0, perc: 0.4, counter: k > 0.4 ? 0.7 : 0, sparkle: 0.3 + 0.5 * k }; },
  play(h, s, t, p) {
    const { bar, chord: c, step } = p, v = rnd(0.94, 1.05), glass = kind === 'globes'; if (s === 0) h.tine('bass', 1, 'pizz', root(c) + (root(c) < 36 ? 12 : 0), t, 0.42);
    if (s % 2 === 0) h.tine('pluck', (s % 3) as Pan, glass ? 'glass' : 'felt', spread(c, glass ? 69 : 52, 5)[(bar % 2 ? [3, 2, 1, 2] : [0, 2, 3, 4])[s / 2]], late(t), (glass ? 0.6 : 1) * (s ? 0.18 : 0.26) * v);
    for (const [q, m, len] of score.melody[bar]) if (q === s) { h.tine('melody', 1, glass ? 'box' : 'kalimba', m, late(t), 0.42 * v); if ((p.cue ?? 0) > 2) h.wind('melody', 0, glass ? 'glassy' : 'pipe', m, late(t), len * step * 0.9, 0.34 * v); } for (const [q, m, len] of score.counter![bar]) if (q === s) h.wind('counter', 2, 'clarinet', m, t, len * step * 0.95, 0.4);
    if (glass && s % 2) h.air('perc', s % 4 === 1 ? 0 : 2, 'tick', t, 0.05 * v, 0.9); if (!glass && s === 4) h.air('perc', 0, 'brush', t, 0.08, 1); if ((s * 5 + bar * 3) % 13 === 0) h.tine('sparkle', 2, 'glass', spread(c, 79, 3)[bar % 3], late(t), 0.14 * v);
  },
});
const INSIDES = [62, 66, 69];
function inside(k: Kit, type: string, t: number, n: number, _far: number, i: number): boolean {
  if (type === 'puff') { k.whoosh(220, 1000, 340, t, 0.42, 0.4, 0.6); k.air('brush', t + 0.05, 0.24, 0.7); k.drum(38, t + 0.1, 0.16 + 0.04 * n, 0.8, 0.4); k.note('kalimba', [62, 64, 66, 69, 71, 74, 78][Math.min(6, n)], t + 0.08, 0.36, 1); return true; }
  if (type === 'soup') { for (let j = 0; j < 6; j++) k.drop([57, 62, 66][j % 3], t + j * 0.1, 0.2); k.note('desk', 74, t + 0.5, 0.3, 1.2); [62, 66, 69, 74, 78, 81].forEach((m, j) => k.note('felt', m, t + 0.6 + j * 0.09, 0.32, 1.8)); return true; }
  if (type === 'globe') { k.note('desk', 74, t, 0.2, 0.8); k.note('box', INSIDES[n % 3], t + 0.05, 0.36, 1.4); k.note('box', INSIDES[n % 3] + 12, t + 0.17, 0.26, 1.4); k.note('glass', [74, 78, 81, 86, 90, 93][i] ?? 81, t, 0.08, 1); return true; }
  if (type === 'pair') { [62, 66, 69, 74, 78, 81].forEach((m, j) => { k.note('box', m, t + 0.2 + j * 0.08, 0.3, 1); k.note('glass', m + 12, t + 0.22 + j * 0.08, 0.1, 1.4); }); return true; }
  if (type === 'cloud') { [66, 62, 57].forEach((m, j) => k.note('pizz', m, t + j * 0.14, 0.24, 0.4)); k.whoosh(260, 900, 400, t + 0.1, 0.6, 0.18, 0.7); return true; }
  return false;
}
const ear = (): Ear => (s, _t, _x, _y, to) => { const o = s.house?.stove, g = s.house?.globes; to.cue(o ? (o.done ? 3 : Math.min(2, Math.floor(o.best / 2))) : g ? g.pairs : 0); };
const INSIDE: readonly Want[] = [['soft'], ['brush'], ['tick'], ['drop'], ['drum', 38], ...at('kalimba', 62, 64, 66, 69, 71, 74, 78), ...at('box', 62, 66, 69, 74, 78, 81), ...at('glass', 74, 78, 81, 84, 86, 90, 93), ...at('felt', 62, 66, 69, 74, 78, 81), ...at('desk', 74), ...at('pizz', 57, 62, 66)];
export const STOVE: Land = { score: room('stove'), ear, effect: inside, sounds: INSIDE }, GLOBES: Land = { score: room('globes'), ear, effect: inside, sounds: INSIDE };

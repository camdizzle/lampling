/**
 * The tune of World 5's board, `line`: "Hung Out to Dry" (audio-airy.ts), all of it, 24 bars in D.
 *   A  (0-15)   the tune that goes up like a sheet that is lifted, hangs there and comes down
 *   B  (16-23)  what one sees from up there
 * Before the first lamp it is one pipe, a lute and a breeze. Every lit place adds the voice it has in its level, softly (`play`); the places below are wood and strings, those above are glass and breath. When the sky goes up again (`dawn`), it begins anew with everybody.
 * The board's two houses share harmony and pace. Whatever is not the board's own goes on to `boardEffect`.
 */
import type { Ear } from './audio';
import { HUNG, HUNG_CHORDS, UP, UP_CHORDS } from './audio-airy';
import type { BoardMusic } from './audio-boards';
import type { Land } from './audio-land';
import { boardEffect } from './audio-map';
import type { Kit } from './audio-noon-fx';
import type { Mood, Pan, Score } from './audio-pieces';
import { line, penta, spread, tune } from './audio-score';
import type { TineName, Want } from './audio-synth';
import { H, fifth, late, rnd, root } from './audio-tall';
import type { BoardSound } from './board/def';

const LOW = `F#4:4 D4:4 | G4:4 B3:4 | A4:4 F#4:4 | C#4:8 | D4:4 F#4:4 | G4:4 B4:4 | B4:4 G4:4 | E4:4 C#4:4 | F#4:4 D4:4 | G4:4 B3:4 | D4:4 F#4:4 | B4:4 G#4:4 | B4:4 D4:4 | A4:4 F#4:4 | E4:4 C#4:4 | D4:8 | D4:4 F#4:4 | C#4:4 A3:4 | B3:4 D4:4 | C#4:4 E4:4 | F#4:4 D4:4 | B3:4 D4:4 | G4:4 B3:4 | C#4:4 E4:4`;
const CHORDS = `${HUNG_CHORDS} ${UP_CHORDS}`, STEP = 0.25, PLACES = ['1', '2', '3', 'D', 'T', '4', '5', '6', '7', 'C', '8', '9', 'K'], HOUSES = ['A', 'B'];
const has = (p: Pick<Mood, 'places'>, id: string) => !!p.places && p.places.indexOf(id) >= 0, count = (p: Pick<Mood, 'places'>) => PLACES.reduce((n, id) => n + (has(p, id) ? 1 : 0), 0);

const score: Score = {
  bars: 24, steps: 8, step: STEP, beat: 2, key: 0, trim: 1.05, melody: tune(`${HUNG} | ${UP}`), counter: tune(LOW), dusk: line(CHORDS, H),
  mix: { pad: [0.48, 0.85], pluck: [0.5, 0.6], echo: [0.44, 0.75], bass: [0.52, 0], melody: [0.74, 0.22], perc: [0.44, 0.5], counter: [0.42, 0.5], sparkle: [0.36, 0.85] }, pad: { low: 52, count: 4, attack: 1, release: 1.6, level: 0.09 },
  live: { room: () => 0.8, moods: [{ places: [] }, { places: [...PLACES.slice(0, 5), 'A'] }, { places: [...PLACES, ...HOUSES] }], slow: 0.8 },
  levels(p) { const n = count(p), k = n / PLACES.length; return { pad: 0.55 + 0.4 * k, pluck: 0.95, echo: 0.95, bass: 0.95, melody: 0.95 * (1.4 - 0.54 * Math.sqrt(k)), perc: 0.5 + 0.35 * k, counter: 0.35 + 0.55 * k, sparkle: 0.6 + 0.3 * k }; },
  play(h, s, t, p) {
    const { bar, pass, chord: c, step } = p, n = count(p), b = bar >= 16, all = has(p, 'K'), r = root(c), five = fifth(c, r), up = spread(c, 57, 6), v = rnd(0.94, 1.05);
    if (s === 0) { h.tine('bass', 1, 'bass', r, t, 0.44, step * 3.2); h.tine('bass', 1, 'pizz', r + (r < 36 ? 12 : 0), t, 0.38); } if (s === 4) h.tine('bass', 1, 'pizz', r < 36 ? five : five - 12 > 30 ? five - 12 : five, t, 0.28);
    for (const [at, m, len] of score.melody[bar]) if (at === s) {
      const d = len * step * 0.95, when = late(t); h.wind('melody', 1, pass % 2 && !b ? 'alto' : 'pipe', pass % 2 && !b ? m - 12 : m, when, d, 0.62 * v); h.tine('melody', 2, 'kalimba', m, when, 0.28 * v);
      if (all) h.wind('melody', 0, 'strings', m, when, d, 0.42 * v); if (has(p, '5') && len > 2) h.tine('echo', 0, 'glass', m + 12, when + step * 0.5, 0.11 * v);
    }
    for (const [at, m, len] of score.counter![bar]) if (at === s && n > 1) h.wind('counter', at ? 2 : 0, n > 5 ? 'strings' : 'clarinet', m, t, len * step * 0.97, n > 5 ? 0.7 : 0.4);
    // A lute that swings like something on a line; from the winding post on, a harp goes up with the thread.
    if (s === 2 || s === 5 || (s === 6 && has(p, '1'))) h.tine('pluck', s === 5 ? 2 : 0, 'lute', up[s === 2 ? 0 : s === 5 ? 2 : 1], late(t), 0.24 * v, step * 1.6); if (has(p, 'T') && s % 2 === 0) h.tine('pluck', (s % 3) as Pan, 'harp', spread(c, 50, 8)[1 + s / 2 + (bar % 2) * 3], late(t), 0.13 * v);
    if (has(p, '2') && bar % 4 === 3 && s < 6) h.tine('echo', s % 2 ? 0 : 2, 'marimba', spread(c, 57, 6)[5 - s], late(t), 0.17 * v);
    if (has(p, '3') && (s === 1 || s === 3)) h.tine('echo', 2, 'pizz', spread(c, 64, 3)[s === 1 ? 0 : 2], late(t), 0.14 * v);
    if (has(p, 'D') && s % 4 === 3) h.tine('perc', 0, 'wood', 50 + (bar % 2) * 3, t, 0.12 * v); if (has(p, '4') && b && s % 2 === 1) h.tine('echo', 0, 'box', spread(c, 69, 4)[(s - 1) / 2], late(t), 0.12 * v);
    if (has(p, '6') && bar % 8 === 6 && s === 0) h.wind('counter', 2, 'horn', spread(c, 48, 3)[1], t, step * 6, 0.34); if (has(p, '7') && s === (bar % 2 ? 0 : 4)) h.tine('echo', 0, 'zither', spread(c, 60, 3)[bar % 3], late(t), 0.2 * v);
    if (has(p, 'C') && s === 6 && bar % 2) h.air('perc', 2, 'drop', late(t), 0.13, 2 ** ((spread(c, 76, 3)[bar % 3] - 84) / 12)); if (has(p, '8') && bar % 4 === 1 && s === 7) h.tine('sparkle', 0, 'pizz', spread(c, 74, 3)[bar % 3], late(t), 0.18 * v); if (has(p, '9') && b && s === 0) h.wind('counter', 0, 'strings', spread(c, 69, 3)[bar % 3], t, step * 7.6, 0.3);
    h.air('perc', 2, 'shaker', t, (s % 2 ? 0.05 : 0.1) * v); if (s === 0 && n > 2) h.hit('perc', 1, 38, t, 0.28); if (s === 4 && n > 0) h.air('perc', 0, 'brush', t, 0.13, 1.1); if ((s * 5 + bar * 3) % 13 === 0) h.tine('sparkle', s % 2 ? 0 : 2, 'glass', spread(c, 81, 3)[bar % 3], late(t), 0.13 * v);
  },
};

const VOICES: readonly TineName[] = ['lute', 'marimba', 'pizz', 'wood', 'harp', 'box', 'glass', 'kalimba', 'zither', 'marimba', 'pizz', 'harp', 'bell'];
const flap = (k: Kit, t: number, v: number, w = 1) => { k.whoosh(240 * w, 1500 * w, 300 * w, t, 0.3, 0.4 * v, 0.6); k.air('brush', t + 0.05, 0.22 * v, 0.8 * w); };
function effect(k: Kit, kind: BoardSound, t: number, n: number) {
  switch (kind) {
    case 'thread': // It runs out, up and up, and then it holds.
      k.whoosh(300, 2200, 1800, t, 1.0, 0.22, 0.7); for (let j = 0; j < 9; j++) k.note('harp', penta(j - 2), t + j * 0.1, 0.24, 1.4); k.note('pizz', 50, t + 1.0, 0.4, 0.5); k.note('bell', 62, t + 1.02, 0.18, 2); return;
    case 'hiss': k.whoosh(2600, 900, 300, t, 1.3, 0.34, 0.6); k.air('brush', t, 0.16, 2); k.tone(57, 45, t, 0.05, 1.1, 0.08, 'triangle', 600); return;
    case 'hoist': // Somebody pulls on the line, hand over hand.
      for (let j = 0; j < 5; j++) { k.note('wood', 50 + j, t + j * 0.42, 0.22, 0.4); flap(k, t + j * 0.42 + 0.06, 0.6 + 0.08 * j, 0.7 + 0.08 * j); } return;
    case 'dawn': k.whoosh(300, 2600, 1100, t, 2.6, 0.26, 0.5); [38, 50, 57, 62, 66, 69].forEach((m, j) => k.tone(m, m, t + 0.06 * j, 0.7, 3, 0.06, 'triangle', 1200)); [62, 66, 69, 74, 78, 81, 86, 90].forEach((m, j) => k.note(j < 5 ? 'harp' : 'glass', m, t + 0.3 + j * 0.12, 0.2, 2)); return;
    case 'puff': for (let j = 0; j < 4; j++) k.whoosh(180, 620, 240, t + j * 0.16, 0.3, 0.2, 0.5); [66, 69, 74].forEach((m, j) => k.note('kalimba', m, t + 0.1 + j * 0.16, 0.22, 1.2)); return;
    case 'basket': for (let j = 0; j < 6; j++) k.note('wood', 57 - (j % 2) * 3, t + j * 0.17, 0.14 + 0.02 * j, 0.3); [62, 69, 74].forEach((m, j) => k.note('felt', m, t + 1.0 + j * 0.13, 0.28, 1.8)); k.drum(45, t + 1.05, 0.2, 0.9, 0.3); return;
    default: boardEffect(k, kind, t, n, VOICES);
  }
}
const at = (name: TineName, ...ms: number[]): Want[] => ms.map(m => [name, m] as const);
const SOUNDS: readonly Want[] = [['tick'], ['drop'], ['brush'], ['soft'], ['drum', 33], ['drum', 38], ['drum', 45], ...[...new Set(VOICES)].flatMap(v => at(v, ...(v === 'bell' ? [50, 57, 62, 66, 69] : v === 'wood' ? [50, 54, 57, 62] : [62, 69, 74, 78, 81]))), ...at('kalimba', 66), ...at('harp', 66, 86), ...at('glass', 86, 90), ...at('felt', 62, 69, 74), ...at('pizz', 50), ...at('bell', 90, 97)];
export const LINE: Land = { score, sounds: SOUNDS, effect: () => false };
export const LINE_BOARD: BoardMusic = { places: [...PLACES, ...HOUSES], sounds: SOUNDS, effect, again: 'dawn' };

// ------------------------------------------------------------------ the two houses
/** `lost` and `odd`. In the first the tune waits until a basket has been opened; in the second each drum that stands brings back a part of it. `cue`: how much of the answer there is, 0 to 3. */
const room = (kind: 'lost' | 'odd'): Score => ({
  ...score, bars: 16, melody: score.melody.slice(0, 16), counter: score.counter!.slice(0, 16), dusk: score.dusk.slice(0, 16), live: { room: () => 0.4, moods: [{}, { cue: 1 }, { cue: 3 }], slow: 0.7 },
  levels: p => { const k = Math.min(1, (p.cue ?? 0) / 3); return { pad: 0.7 + 0.2 * k, pluck: 0.85, echo: 0.6, bass: 0.7, melody: k > 0 ? 0.5 + 0.45 * k : 0, perc: 0.4, counter: k > 0.4 ? 0.7 : 0, sparkle: 0.3 + 0.5 * k }; },
  play(h, s, t, p) {
    const { bar, chord: c, step } = p, v = rnd(0.94, 1.05), odd = kind === 'odd'; if (s === 0) h.tine('bass', 1, 'pizz', root(c) + (root(c) < 36 ? 12 : 0), t, 0.42);
    if (s % 2 === 0) h.tine('pluck', (s % 3) as Pan, odd ? 'box' : 'felt', spread(c, odd ? 64 : 52, 5)[(bar % 2 ? [3, 2, 1, 2] : [0, 2, 3, 4])[s / 2]], late(t), (s ? 0.18 : 0.26) * v);
    for (const [q, m, len] of score.melody[bar]) if (q === s) { h.tine('melody', 1, odd ? 'marimba' : 'kalimba', m, late(t), 0.42 * v); if ((p.cue ?? 0) > 2) h.wind('melody', 0, 'pipe', m, late(t), len * step * 0.9, 0.34 * v); } for (const [q, m, len] of score.counter![bar]) if (q === s) h.wind('counter', 2, 'clarinet', m, t, len * step * 0.95, 0.4);
    if (odd && s % 2) h.air('perc', s % 4 === 1 ? 0 : 2, 'tick', t, 0.05 * v, 0.9); if (!odd && s === 4) h.air('perc', 0, 'brush', t, 0.08, 1); if ((s * 5 + bar * 3) % 13 === 0) h.tine('sparkle', 2, 'glass', spread(c, 79, 3)[bar % 3], late(t), 0.14 * v);
  },
});
function inside(k: Kit, type: string, t: number, n: number, _far: number, i: number): boolean {
  if (type === 'open') { k.note('wood', 50, t, 0.2, 0.3); for (let j = 0; j < 4; j++) k.air('brush', t + j * 0.06, 0.16, 1.2 + 0.2 * j); [62, 66, 69, 74, 78].forEach((m, j) => k.note('kalimba', m, t + 0.25 + j * 0.09, 0.32, 1.4)); if (i === 1) k.note('bell', 69, t + 0.8, 0.24, 2); return true; }
  if (type === 'reel') { k.note('wood', 50 + 2 * i, t, 0.36, 0.3); k.air('tick', t, 0.26, 0.8); k.note('marimba', [62, 66, 69][n % 3], t + 0.03, 0.36, 0.8); return true; }
  if (type === 'match') { [62, 66, 69, 74, 78, 81].forEach((m, j) => { k.note('marimba', m, t + 0.1 + j * 0.08, 0.3, 1); k.note('glass', m + 12, t + 0.12 + j * 0.08, 0.1, 1.4); }); return true; }
  if (type === 'again') { [66, 62, 57].forEach((m, j) => k.note('pizz', m, t + j * 0.14, 0.24, 0.4)); k.whoosh(260, 900, 400, t + 0.4, 0.5, 0.18, 0.7); return true; }
  return false;
}
const ear = (): Ear => (s, _t, _x, _y, to) => { const o = s.house?.odd, l = s.house?.lost; to.cue(l ? (l.pick >= 0 ? 3 : 0) : o ? (o.done ? 3 : o.at.filter(q => q >= 0).length > 1 ? 1 : 0) : 0); };
const INSIDE: readonly Want[] = [['soft'], ['brush'], ['tick'], ...at('kalimba', 62, 66, 69, 74, 78), ...at('marimba', 62, 66, 69, 74, 78, 81), ...at('glass', 74, 78, 81, 86, 90, 93), ...at('wood', 50, 52, 54), ...at('pizz', 57, 62, 66), ...at('bell', 69)];
export const LOST: Land = { score: room('lost'), ear, effect: inside, sounds: INSIDE }, ODD: Land = { score: room('odd'), ear, effect: inside, sounds: INSIDE };

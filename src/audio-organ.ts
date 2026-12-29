/**
 * The tune of World 7's board, `organ`: "Before the Last Note" (audio-piped.ts), all of it, 24 bars in D.
 *   A  (0-15)   the tune that walks up to its last note, and stops
 *   B  (16-23)  the pipes, one after another, very softly
 * Before the first lamp it is a kalimba that somebody hums over. Every lit place adds the voice it has in its level, softly (`play`). When the wind is let go (`dawn`), it begins anew with everybody, and for the first time it has its last note.
 * The board's two houses share harmony and pace. Whatever is not the board's own goes on to `boardEffect`.
 */
import type { Ear } from './audio';
import type { BoardMusic } from './audio-boards';
import { RANKS, RANKS_CHORDS, WHOLE, WHOLE_CHORDS } from './audio-piped';
import type { Land } from './audio-land';
import { boardEffect } from './audio-map';
import type { Kit } from './audio-noon-fx';
import type { Mood, Pan, Score } from './audio-pieces';
import { line, spread, tune } from './audio-score';
import type { TineName, Want } from './audio-synth';
import { H, fifth, late, rnd, root } from './audio-tall';
import type { BoardSound } from './board/def';

const LOW = `F#4:4 D4:4 | A4:4 F#4:4 | G4:4 B3:4 | C#4:4 E4:4 | A4:4 F#4:4 | G4:4 D4:4 | C#4:4 E4:4 | G4:4 E4:4 | F#4:4 D4:4 | D4:4 F#4:4 | B3:4 D4:4 | F#4:4 A4:4 | G4:4 E4:4 | D4:4 B3:4 | C#4:4 E4:4 | D4:8 | F#4:4 A4:4 | D4:4 F#4:4 | B3:4 D4:4 | F#4:4 D4:4 | D4:4 B3:4 | G4:4 E4:4 | E4:4 C#4:4 | A3:4 C#4:4`;
const CHORDS = `${WHOLE_CHORDS} ${RANKS_CHORDS}`, STEP = 0.248, PLACES = ['1', '2', '3', '4', '5', 'P', 'W', '6', '7', '8', '9', 'F', 'Q', 'K'], HOUSES = ['A', 'B'];
const has = (p: Pick<Mood, 'places'>, id: string) => !!p.places && p.places.indexOf(id) >= 0, count = (p: Pick<Mood, 'places'>) => PLACES.reduce((n, id) => n + (has(p, id) ? 1 : 0), 0);

const score: Score = {
  bars: 24, steps: 8, step: STEP, beat: 2, key: 0, trim: 1.05, melody: tune(`${WHOLE} | ${RANKS}`), counter: tune(LOW), dusk: line(CHORDS, H),
  mix: { pad: [0.5, 0.95], pluck: [0.5, 0.65], echo: [0.44, 0.8], bass: [0.54, 0], melody: [0.74, 0.35], perc: [0.4, 0.55], counter: [0.42, 0.6], sparkle: [0.36, 0.9] }, pad: { low: 50, count: 4, attack: 0.9, release: 1.6, level: 0.09 },
  live: { room: () => 1, moods: [{ places: [] }, { places: [...PLACES.slice(0, 5), 'A'] }, { places: [...PLACES, ...HOUSES] }], slow: 0.8 },
  levels(p) { const n = count(p), k = n / PLACES.length; return { pad: 0.5 + 0.5 * k, pluck: 0.9, echo: 0.95, bass: 0.65 + 0.35 * k, melody: 0.95 * (1.4 - 0.54 * Math.sqrt(k)), perc: 0.4 + 0.4 * k, counter: 0.3 + 0.6 * k, sparkle: 0.6 + 0.3 * k }; },
  play(h, s, t, p) {
    const { bar, pass, chord: c, step } = p, n = count(p), b = bar >= 16, all = has(p, 'K'), r = root(c), five = fifth(c, r), up = spread(c, 57, 6), v = rnd(0.94, 1.05), halt = bar === 15 && !all;
    // The bar in which something is missing: whoever is there breathes in, and nobody plays.
    if (halt) { if (s === 0) h.wind('counter', 0, 'horn', spread(c, 57, 2)[0], t, step * 1.2, 0.3); if (s === 4) h.air('perc', 1, 'brush', t, 0.1, 0.8); return; }
    if (s === 0) { h.tine('bass', 1, 'bass', r, t, 0.42, step * 3.4); if (n > 0) h.tine('bass', 1, 'pizz', r + (r < 36 ? 12 : 0), t, 0.36); } if (s === 4 && n > 1) h.tine('bass', 1, 'pizz', r < 36 ? five : five - 12 > 30 ? five - 12 : five, t, 0.26);
    for (const [at, m, len] of score.melody[bar]) if (at === s) {
      const d = len * step * 0.95, when = late(t); h.tine('melody', 1, 'kalimba', m, when, 0.44 * v); if (n > 0) h.wind('melody', 1, pass % 2 && !b ? 'alto' : 'pipe', pass % 2 && !b ? m - 12 : m, when, d, 0.44 * v);
      if (all) { h.wind('melody', 0, 'strings', m, when, d, 0.4 * v); h.wind('melody', 2, 'horn', m - 12, when, d, 0.4 * v); } if (has(p, '4') && len > 2) h.tine('echo', 0, 'glass', m + 12, when + step * 0.5, 0.11 * v);
    }
    for (const [at, m, len] of score.counter![bar]) if (at === s && n > 1) h.wind('counter', at ? 2 : 0, n > 6 ? 'horn' : 'clarinet', m, t, len * step * 0.97, n > 6 ? 0.6 : 0.4);
    if (s === 2 || s === 5 || (s === 6 && has(p, '2'))) h.tine('pluck', s === 5 ? 2 : 0, 'felt', up[s === 2 ? 0 : s === 5 ? 2 : 1], late(t), 0.26 * v, step * 1.6); if (has(p, '3') && s % 2 === 0) h.tine('pluck', (s % 3) as Pan, 'harp', spread(c, 50, 8)[1 + s / 2 + (bar % 2) * 3], late(t), 0.13 * v);
    if (has(p, '5') && (s === 1 || s === 3)) h.tine('echo', 2, 'box', spread(c, 74, 3)[s === 1 ? 0 : 2], late(t), 0.13 * v); if (has(p, 'P') && s % 4 === 3) h.tine('perc', 0, 'marimba', 50 + (bar % 2) * 7, t, 0.14 * v);
    if (has(p, 'W') && bar % 8 === 4 && s === 4) h.wind('counter', 2, 'strings', spread(c, 62, 3)[1], t, step * 3, 0.3); if (has(p, '6') && bar % 4 === 3 && s < 6) h.tine('echo', s % 2 ? 0 : 2, 'harp', spread(c, 62, 7)[bar % 8 === 3 ? s : 6 - s], late(t), 0.16 * v);
    if (has(p, '7') && b && s % 3 === 0) h.tine('pluck', 2, 'lute', spread(c, 62, 4)[s / 3], late(t), 0.16 * v); if (has(p, '8') && s === 6 && bar % 2) h.tine('echo', 0, 'desk', spread(c, 69, 3)[bar % 3], late(t), 0.12 * v);
    if (has(p, '9') && b && s % 2 === 1) h.tine('echo', 0, 'felt', spread(c, 69, 4)[(s - 1) / 2], late(t), 0.14 * v); if (has(p, 'F') && s === 0 && bar % 4 === 0) h.tine('perc', 1, 'bell', 50, t, 0.16 * v);
    if (has(p, 'Q') && s === 7 && bar % 2) h.tine('echo', 2, 'pizz', spread(c, 69, 3)[bar % 3], late(t), 0.22 * v);
    if (n > 0) h.air('perc', 2, 'shaker', t, (s % 2 ? 0.04 : 0.09) * v); if (s === 0 && n > 3) h.hit('perc', 1, 38, t, 0.26); if (s === 4 && n > 1) h.air('perc', 0, 'brush', t, 0.12, 1.1); if ((s * 5 + bar * 3) % 11 === 0) h.tine('sparkle', s % 2 ? 0 : 2, 'glass', spread(c, 81, 3)[bar % 3], late(t), 0.12 * v);
  },
};

const VOICES: readonly TineName[] = ['kalimba', 'marimba', 'harp', 'glass', 'box', 'marimba', 'felt', 'harp', 'lute', 'desk', 'felt', 'bell', 'pizz', 'bell'];
const blow = (k: Kit, m: number, t: number, len: number, v: number) => { k.tone(m, m, t, 0.06, len, 0.08 * v, 'triangle', 2200); k.tone(m + 12, m + 12, t, 0.07, len * 0.9, 0.035 * v, 'triangle', 3000); };
function effect(k: Kit, kind: BoardSound, t: number, n: number) {
  switch (kind) {
    case 'valve': // A wheel that has not been turned for years, and then the water runs off.
      for (let j = 0; j < 5; j++) k.tone(74 + j * 2, 78 + j * 2, t + j * 0.13, 0.02, 0.1, 0.05, 'triangle', 2600); k.whoosh(900, 400, 120, t + 0.6, 1.1, 0.4, 0.6); for (let j = 0; j < 6; j++) k.drop(74 - j * 3, t + 0.7 + j * 0.12, 0.2); [57, 62, 66].forEach((m, j) => blow(k, m, t + 1.2 + j * 0.1, 0.8, 0.9)); return;
    case 'sail': // Inside a pipe: every joint he slips past gives a small hollow gulp.
      k.tone(45 + (n % 6) * 2, 57 + (n % 6) * 2, t, 0.02, 0.13, 0.12, 'triangle', 900); k.whoosh(300, 900, 260, t, 0.22, 0.12, 0.5); return;
    case 'letgo': k.whoosh(160, 2200, 700, t, 2.4, 0.42, 0.5); k.drum(33, t, 0.5, 0.8, 0.8); return;
    case 'pipes': blow(k, [50, 57, 62, 66, 69, 74, 78, 81][n % 8], t, 2.4 - 0.12 * (n % 8), 1); return;
    case 'dawn': [38, 50, 57, 62, 66, 69].forEach((m, j) => k.tone(m, m, t + 0.05 * j, 0.6, 3.4, 0.06, 'triangle', 1300)); [62, 66, 69, 74, 78, 81, 86, 90].forEach((m, j) => k.note(j < 5 ? 'harp' : 'glass', m, t + 0.2 + j * 0.1, 0.22, 2)); return;
    case 'last': for (const m of [38, 50, 62, 66, 69, 74]) blow(k, m, t, 3.2, 1.1); k.note('bell', 62, t, 0.4, 3); k.note('kalimba', 74, t, 0.5, 2); return;
    case 'boat': for (let j = 0; j < 4; j++) { k.note('wood', 50 + (j % 2) * 3, t + j * 0.28, 0.2, 0.4); k.whoosh(260, 700, 300, t + j * 0.28 + 0.05, 0.3, 0.16, 0.6); } [62, 69, 74].forEach((m, j) => k.note('felt', m, t + 1.15 + j * 0.13, 0.28, 1.8)); return;
    default: boardEffect(k, kind, t, n, VOICES);
  }
}
const at = (name: TineName, ...ms: number[]): Want[] => ms.map(m => [name, m] as const);
const SOUNDS: readonly Want[] = [['tick'], ['drop'], ['brush'], ['soft'], ['shaker'], ['drum', 33], ['drum', 38], ['drum', 45], ...[...new Set(VOICES)].flatMap(v => at(v, ...(v === 'bell' ? [50, 57, 62, 66, 69, 74] : [62, 69, 74, 78, 81]))), ...at('harp', 66, 86), ...at('glass', 86, 90), ...at('wood', 50, 53, 54, 57, 62), ...at('marimba', 50, 57), ...at('bell', 90, 97)];
export const ORGAN: Land = { score, sounds: SOUNDS, effect: () => false };
export const ORGAN_BOARD: BoardMusic = { places: [...PLACES, ...HOUSES], sounds: SOUNDS, effect, again: 'dawn' };

// ------------------------------------------------------------------ the two houses
/** `tangle` and `practice`. In the tangle room the tune is lost in the pipes and comes back with the light; in the practice room every phrase that he plays brings back a part of it. `cue`: how much of it there is, 0 to 3. */
const room = (kind: 'tangle' | 'practice'): Score => ({
  ...score, bars: 16, melody: score.melody.slice(0, 16), counter: score.counter!.slice(0, 16), dusk: score.dusk.slice(0, 16), live: { room: () => 0.5, moods: [{}, { cue: 1 }, { cue: 3 }], slow: 0.7 },
  levels: p => { const k = Math.min(1, (p.cue ?? 0) / 3), quiet = kind === 'practice' ? 0.55 : 1; return { pad: (0.55 + 0.3 * k) * quiet, pluck: 0.8 * quiet, echo: 0.6, bass: 0.65 * quiet, melody: k > 0 ? 0.5 + 0.45 * k : 0, perc: 0.35, counter: k > 0.4 ? 0.7 : 0, sparkle: 0.3 + 0.5 * k }; },
  play(h, s, t, p) {
    const { bar, chord: c, step } = p, v = rnd(0.94, 1.05), dry = kind === 'practice'; if (s === 0) h.tine('bass', 1, 'pizz', root(c) + (root(c) < 36 ? 12 : 0), t, 0.42);
    if (s % 2 === 0) h.tine('pluck', (s % 3) as Pan, dry ? 'felt' : 'pizz', spread(c, dry ? 57 : 62, 5)[(bar % 2 ? [3, 2, 1, 2] : [0, 2, 3, 4])[s / 2]], late(t), (s ? 0.18 : 0.26) * v);
    for (const [q, m, len] of score.melody[bar]) if (q === s) { h.tine('melody', 1, dry ? 'felt' : 'kalimba', m, late(t), 0.42 * v); if ((p.cue ?? 0) > 2) h.wind('melody', 0, 'pipe', m, late(t), len * step * 0.9, 0.36 * v); } for (const [q, m, len] of score.counter![bar]) if (q === s) h.wind('counter', 2, 'clarinet', m, t, len * step * 0.95, 0.4);
    if (!dry && s % 2) h.air('perc', s % 4 === 1 ? 0 : 2, 'tick', t, 0.05 * v, 0.9); if ((s * 5 + bar * 3) % 13 === 0) h.tine('sparkle', 2, 'glass', spread(c, 79, 3)[bar % 3], late(t), 0.12 * v);
  },
});
/** The five keys: no two of them can sound wrong together. */
export const FIVE = [62, 64, 66, 69, 71];
function inside(k: Kit, type: string, t: number, n: number, _far: number, i: number): boolean {
  if (type === 'practice-note') { const m = FIVE[i % 5]; k.note(n ? 'felt' : 'kalimba', m + (n ? 0 : 12), t, n ? 0.5 : 0.36, 1.4); blow(k, m + 12, t, n ? 0.45 : 0.3, n ? 1.2 : 0.6); return true; }
  if (type === 'tangle-go') { k.whoosh(500, 1700, 700, t, 2.2, 0.14, 1.2); for (let j = 0; j < 12; j++) k.note('kalimba', [62, 66, 69, 71, 74, 71, 69, 66][j % 8], t + 0.12 + j * 0.2, 0.2, 0.4); return true; }
  if (type === 'tangle-out') { if (n) [62, 66, 69, 74, 78, 81].forEach((m, j) => { blow(k, m, t + j * 0.08, 0.7, 1); k.note('box', m, t + j * 0.08, 0.3, 1); }); else { [66, 62, 57].forEach((m, j) => k.note('pizz', m, t + j * 0.14, 0.26, 0.4)); k.whoosh(260, 900, 400, t + 0.1, 0.6, 0.18, 0.7); } return true; }
  return false;
}
const ear = (): Ear => (s, _t, _x, _y, to) => { const o = s.house?.tangle, g = s.house?.practice; to.cue(o ? (o.mode === 'right' || o.mode === 'done' ? 3 : Math.min(2, o.round)) : g ? (g.rang ? 3 : Math.min(2, Math.floor(g.notes.length / 3))) : 0); };
const INSIDE: readonly Want[] = [['soft'], ['brush'], ['tick'], ['drop'], ['drum', 38], ...at('kalimba', 62, 66, 69, 71, 74, 76, 78, 81, 83), ...at('box', 62, 66, 69, 74, 78, 81), ...at('felt', ...FIVE), ...at('pizz', 57, 62, 66), ...at('glass', 81, 84, 86, 90)];
export const TANGLE_LAND: Land = { score: room('tangle'), ear, effect: inside, sounds: INSIDE }, PRACTICE_LAND: Land = { score: room('practice'), ear, effect: inside, sounds: INSIDE };

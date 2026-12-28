/**
 * The tune of World 3's board, `swell`: "Room for the Sea", an original piece written for this game. A barcarole in D, 32 bars of two seconds, so that four of them are one breath of the sea.
 *   A  (0-15)   the sea's own tune. Its lines set out on the second beat: on the first there is only water
 *   B  (16-31)  B minor, long sighs; then, far off and low on a horn, the beginning of the lullaby (audio-lullaby.ts), which has lost its first note
 * High sea: a wide harp that rocks, a flute with a wet glass beside it, long low strings, surf. Low sea: the same tune, thin and dry, on lute and felt, with drips and shells and hardly any room round it.
 * Every lit place adds one soft part with the voice it has in its level (`playParts`).
 * When Nana Fathom sits, her light goes on (`beam`) and it begins again: the missing note is there, everybody has the lullaby, and the sea's tune turns out to be its second voice.
 * Written in D, like the effects, and heard there: so do the harbour and her own piece, which lead here. The two houses (audio-sail.ts, audio-cup.ts) borrow harmony, tune and pace.
 * The board's small sounds stand at the end; `SwellSound` has their names.
 */
import type { BoardMusic } from './audio-boards';
import type { BoardSound } from './board/def';
import type { Land } from './audio-land';
import { FIRST, HORN, lullaby, lullabyChords, lullabyLow } from './audio-lullaby';
import { boardEffect } from './audio-map';
import type { Kit } from './audio-noon-fx';
import type { Hands, Mood, Pan, Score } from './audio-pieces';
import { chord, line, penta, spread, tune, type Chord } from './audio-score';
import type { TineName, Want } from './audio-synth';

/** The pace that the board and its two houses share, seconds for an eighth: four bars are eight seconds, one breath of the sea. */
export const SWELL_STEP = 1 / 3;
const rnd = (a: number, b: number) => a + Math.random() * (b - a), late = (t: number) => t + rnd(0, 0.011);
const H: Record<string, Chord> = { D: chord('D2', 'D F# A'), 'D/F#': chord('F#1', 'D F# A'), Bm: chord('B1', 'B D F#'), G: chord('G1', 'G B D'), Gj: chord('G1', 'G B D F#'), Em: chord('E2', 'E G B D'), 'F#m': chord('F#1', 'F# A C#'), Asus: chord('A1', 'A D E'), A7: chord('A1', 'A C# E G') };
/** The sea's tune, over the lullaby's own harmony. */
export const SEA_TUNE = tune(`-:2 A5:3 B5:1 | A5:4 F#5:2 | -:2 G5:3 A5:1 | D6:4 A5:2 | -:2 D6:2 C#6:1 B5:1 | B5:3 A5:1 G5:2 | G5:2 E5:4 | F#5:6
  | -:2 B5:2 D6:2 | C#6:1 D6:3 A5:2 | -:2 B5:2 G5:2 | A5:3 G5:1 E5:2 | -:2 G5:2 B5:2 | A5:3 B5:1 A5:2 | G5:2 F#5:1 E5:3 | D5:6`, 6);
const SIGHS = tune(`D5:3 C#5:1 B4:2 | F#5:6 | -:2 E5:1 D5:1 B4:2 | G5:4 F#5:2 | E5:3 D5:1 B4:2 | G5:4 B5:2 | A5:4 F#5:2 | E5:6`, 6);
/** Bars 24 to 27: the lullaby's first four, as it is known in this world. Then it loses itself. */
const LOST = tune(`-:2 B5:2 A5:2 | F#5:3 E5:1 D5:2 | E5:2 F#5:2 G5:2 | E5:4 C#5:2`, 6);
const SONG = [...SEA_TUNE, ...SIGHS, ...lullaby(false).slice(0, 4), ...LOST], WHOLE = lullaby(true), HUM = lullabyLow();
/** Its companion, long notes underneath. */
export const SEA_UNDER = tune(`F#4:4 D4:2 | A3:6 | B3:4 E4:2 | A3:4 D4:2 | F#4:6 | G4:4 E4:2 | C#4:6 | D4:4 A3:2 | D4:6 | F#4:6 | G4:4 E4:2 | C#4:4 E4:2 | D4:4 B3:2 | D4:6 | C#4:6 | A3:6
  | F#4:6 | D4:4 C#4:2 | B3:6 | D4:6 | G4:6 | E4:4 D4:2 | C#4:6 | D4:4 C#4:2 | A3:6 | F#4:6 | G4:6 | D4:4 A3:2 | D4:6 | A3:6 | B3:6 | G3:4 A3:2`, 6);
export const SEA_CHORDS = lullabyChords();

/** The places in the order they are counted, then the two houses. */
const PLACES = ['1', '2', '3', 'D', '4', '5', '6', '7', '8', 'M', '9', 'K'], HOUSES = ['T', 'P'];
type Lit = Pick<Mood, 'places'>;
const has = (p: Lit, id: string) => !!p.places && p.places.indexOf(id) >= 0, count = (p: Lit) => { let n = 0; for (const id of PLACES) if (has(p, id)) n++; return n; };
/** Until when the last lamp waits for the beam. The tune must not know the end of the story before she has sat down. */
let waits = -1;
const whole = (p: Lit, t: number) => has(p, 'K') && t > waits;
/** How the sea lies in each of four bars. */
const BREATH = [0.72, 1, 0.86, 0.6];
/** How loud the tune is with so many places: alone it has to carry the whole board. */
const ALONE = [1.5, 1.4, 1.26, 1.18, 1.1, 1.04, 1, 0.96, 0.93, 0.9, 0.88, 0.86, 0.84];

const score: Score = {
  bars: 32, steps: 6, step: SWELL_STEP, beat: 2, key: 0, trim: 1.1, melody: SONG, counter: SEA_UNDER,
  dusk: [...SEA_CHORDS, ...line('Bm Bm G Gj Em Em F#m Asus  D D Em D/F# G D/F# Em A7', H)],
  mix: { pad: [0.5, 0.9], pluck: [0.54, 0.6], echo: [0.46, 0.7], bass: [0.5, 0], melody: [0.78, 0.16], perc: [0.5, 0.6], counter: [0.42, 0.4], sparkle: [0.36, 0.85] },
  pad: { low: 50, count: 4, attack: 1.1, release: 1.6, level: 0.1 },
  live: { room: p => (has(p, 'sea') ? 1 : 0.4), moods: [{ places: [...PLACES, ...HOUSES, 'sea'] }, { places: PLACES.slice(0, 11) }, { places: [...PLACES.slice(0, 11), 'sea'] }, { places: [] }, { places: ['sea'] }], slow: 0.8 },
  levels(p) {
    const n = count(p), high = has(p, 'sea'), some = n / 12, b = 0.45 + 0.55 * BREATH[p.bar % 4];
    return high ? { pad: (0.85 + 0.15 * some) * b, pluck: 0.9 * (0.8 + 0.2 * b), echo: 1, bass: 0.95, melody: 0.86 * ALONE[n], perc: 0.9, counter: (0.4 + 0.5 * some) * b, sparkle: 0.5 + 0.4 * some } : { pad: 0.5 + 0.14 * some, pluck: 1.15, echo: 1, bass: 1, melody: 0.98 * (0.4 + 0.6 * ALONE[n]), perc: 1, counter: 0.5 + 0.4 * some, sparkle: 0.3 + 0.3 * some };
  },
  play(h, s, t, p) {
    const { bar, pass, chord: c, step } = p, n = count(p), high = has(p, 'sea'), all = whole(p, t), sung = all && bar < 16, root = c.bass < 33 ? c.bass + 12 : c.bass, fifth = c.pcs.includes((root + 7) % 12) ? root + 7 : root + 12, afar = bar >= 24 && bar < 28;
    if (sung) { // At last from its beginning. The sea sings below.
      for (const [at, m, len] of WHOLE[bar]) if (at === s) { const d = len * step * 0.96, v = rnd(0.95, 1.04) * (bar || at ? 1 : 1.12); h.wind('melody', 1, 'alto', m, t, d, 0.72 * v); h.wind('melody', 0, 'strings', m, t, d, 0.4 * v); h.tine('melody', 2, 'box', m + 12, late(t), 0.2 * v); }
      for (const [at, m, len] of SEA_TUNE[bar]) if (at === s) { h.wind('melody', 0, 'horn', m - 12, late(t), len * step * 0.94, 0.42); h.tine('melody', 2, 'harp', m - 12, late(t), 0.2); }
    } else for (const [at, m, len] of all && bar === 24 ? [[0, FIRST, 2] as const, ...SONG[bar]] : SONG[bar]) if (at === s) {
      const v = rnd(0.94, 1.05) * (len > 2 ? 1 : 0.88), when = late(t), d = len * step * 0.95;
      if (high) { h.wind('melody', 1, 'alto', m, when, d, 0.72 * v * (afar ? 0.62 : 1)); h.tine('melody', 2, 'bowl', m, when, 0.26 * v); if (n > 5 && len > 1) h.tine('melody', 0, 'harp', m - 12, when, 0.24 * v); }
      else { h.tine('melody', 1, 'lute', m, when, 0.42 * v * (afar ? 0.7 : 1)); h.tine('melody', 1, 'felt', m, when, 0.5 * v); h.tine('melody', 0, 'pizz', m - 12, when, 0.44 * v); if (n > 1 && len > 1) h.wind('melody', 2, 'whistle', m, when + 0.03, d * 0.8, 0.22 * v); }
      if (afar) h.wind('echo', 0, 'horn', m - 12, when, d, high ? 0.66 : 0.4);
    }
    if (n > 2 && !sung) for (const [at, m, len] of SEA_UNDER[bar]) if (at === s) h.wind('counter', at ? 2 : 0, high ? 'strings' : 'clarinet', m, t, len * step * (high ? 0.98 : 0.6), high ? 0.8 : 0.45);
    // What carries it. High, it rocks: up, over, and back. Low, there is only wet sand to put a foot on.
    if (high) {
      if (s === 0) h.tine('bass', 1, 'bass', root, t, 0.56, step * 5.6); if (s === 4 && bar % 2) h.tine('bass', 1, 'bass', fifth, t, 0.26, step * 1.9);
      const wave = spread(c, 45, 7), i = (bar % 2 ? [1, 3, 5, 6, 4, 3] : [0, 2, 4, 5, 4, 2])[s]; if (s % 2 === 0 || has(p, '2')) h.tine('pluck', (s % 3) as Pan, 'harp', wave[i], late(t), (s ? 0.23 : 0.32) * rnd(0.9, 1.06));
      if (s === 3 && bar % 4 === 0) h.air('perc', bar % 8 ? 2 : 0, 'surf', t, 0.34, 0.9);
    } else {
      if (s === 0) { h.tine('bass', 1, 'pizz', root + 12, t, 0.5); h.tine('bass', 1, 'bass', root, t, 0.42, step * 2.2); } if (s === 4 && bar % 2) h.tine('bass', 1, 'pizz', fifth + 12 > 60 ? fifth : fifth + 12, t, 0.24);
      const dry = spread(c, 55, 4); if (s === 2 || s === 4 && bar % 4 !== 3) h.tine('pluck', s === 2 ? 0 : 2, 'lute', dry[s === 2 ? 1 : 2], late(t), 0.2 * rnd(0.9, 1.06), step * 1.4);
      if (s === (bar * 5 + 1) % 6 && bar % 2) h.air('perc', bar % 4 === 1 ? 0 : 2, 'drop', late(t), 0.15, 2 ** ((spread(c, 78, 3)[bar % 3] - 84) / 12)); if (s === 3 && bar % 4 === 2) { h.air('perc', 2, 'tick', t, 0.1, 1.25); h.air('perc', 2, 'tick', t + 0.07, 0.06, 1.4); } if (s === 0 && bar % 8 === 4) h.air('perc', 0, 'surf', t, 0.1, 0.72);
    }
    if ((s * 5 + bar * 7 + pass) % (high ? 13 : 19) === 0) h.tine('sparkle', s % 2 ? 0 : 2, 'glass', spread(c, 79, 4)[(s + bar) % 4], late(t), 0.22 * rnd(0.75, 1));
    if (p.places?.length) playParts(h, s, t, p, all, root);
  },
};

/** One step of every place that is awake. Each keeps to its own corner of the eight bars, its own instrument, and well under the tune. */
function playParts(h: Hands, s: number, t: number, p: Lit & { bar: number; chord: Chord; step: number }, all: boolean, root: number) {
  const { bar, chord: c, step } = p, q = bar % 8, on = (id: string) => has(p, id), v = rnd(0.92, 1.07), of = (from: number, n: number) => spread(c, from, n + 1)[n];
  // 1, the town: a music box two streets away, nearly run down.
  if (on('1') && bar % 4 === 1 && s > 2) h.tine('echo', q > 4 ? 2 : 0, 'box', of(74, 5 - s), late(t) + 0.02 * (s - 3), 0.21 * v);
  // 2, the beds: oars. (And the harp above rocks twice as closely.)
  if (on('2') && (s === 2 || s === 5)) h.air('perc', s === 2 ? 0 : 2, 'brush', late(t), 0.075 * v, s === 2 ? 0.8 : 0.95);
  // 3, the ferry: her two notes, wherever the harmony lets her.
  if (on('3') && (bar === 9 || bar === 25)) HORN.forEach((m, j) => { if (s === j * 2) h.wind('echo', 2, 'horn', m - 24, t, step * (j ? 3.6 : 1.7), 0.62); });
  // D, the doors: a front one and a back one, at the same moment.
  if (on('D') && q === 3) { if (s === 3) for (const pan of [0, 2] as const) h.tine('perc', pan, 'wood', of(pan ? 57 : 50, 0), late(t), 0.24 * v, 0.4); if (s === 4) { h.tine('echo', 0, 'desk', of(74, 0), t, 0.09); h.tine('echo', 2, 'desk', of(74, 1), t + 0.02, 0.08); } }
  // 4, upstairs: sorry, says the clarinet.
  if (on('4') && q === 7 && (s === 3 || s === 4)) h.wind('echo', 2, 'clarinet', of(66, s === 3 ? 1 : 0), t, step * (s === 3 ? 0.8 : 1.5), 0.36);
  // 5, the orchard: the rim of a glass.
  if (on('5') && q === 2 && s === 0) h.wind('echo', 0, 'rim', of(69, 1), t, step * 9, 0.5);
  // 6, the letters: a harp that only ever goes up, and a pen.
  if (on('6') && q === 4) { h.tine('echo', s % 2 ? 2 : 0, 'harp', of(62, s), late(t), (0.15 + 0.012 * s) * v); if (s === 0 || s === 1 || s === 3) h.air('perc', 0, 'brush', late(t), 0.055 * v, 1.8); }
  // 7, the market: cups. They answer where the line is at rest.
  if (on('7')) { const cup = (at: number, m: number, a: number, pan: Pan) => { h.tine('perc', pan, 'block', m, late(at), a * v, 0.3); h.tine('perc', pan, 'glass', m + 12, late(at), a * 0.3, 0.3); }; if (s === 4 && bar % 2 === 0) cup(t, of(74, 0), 0.1, 2); if (q === 7 && s < 3) { cup(t, of(74, [0, 2, 1][s]), 0.15, s % 2 ? 2 : 0); if (s < 2) cup(t + step / 2, of(74, 1), 0.1, s % 2 ? 0 : 2); } }
  // 8, the gorge: somebody calls, and the far wall says it again, and once more.
  if (on('8') && q === 5 && s % 2 === 0) { const m = of(62, 1); if (s === 0) h.wind('echo', 1, 'alto', m, t, step * 1.8, 0.34); else h.wind('echo', s === 2 ? 0 : 2, 'glassy', m, t, step * 1.6, s === 2 ? 0.3 : 0.17); }
  // M, the coats: they hum the lullaby's low half, very softly, and have no idea what it is.
  if (on('M') && bar < 16) for (const [at, m, len] of HUM[bar]) if (at === s) h.wind('counter', 1, 'horn', m, t, len * step * 0.97, all ? 0.62 : 0.46);
  // 9, the stairs: the whole scale, and it gets to the top.
  if (on('9')) { if (bar === 6 || bar === 14) h.tine('echo', s % 2 ? 2 : 0, 'marimba', [64, 66, 67, 69, 71, 73][s], late(t), (0.16 + 0.015 * s) * v); if ((bar === 7 || bar === 15) && s === 0) { h.tine('echo', 1, 'marimba', 74, late(t), 0.27); h.tine('echo', 1, 'glass', 74, late(t), 0.12); } }
  // K, Nana Fathom: she sits. Every fourth bar one hears her light go round.
  if (all) { if (s === 0 && bar % 4 === 0) h.tine('echo', 1, 'bell', root < 40 ? root + 12 : root, t, 0.26 * v); if (s === 0) h.wind('counter', bar % 2 ? 0 : 2, 'strings', of(57, bar % 2), t, step * 5.8, 0.5); }
  // T, the sail loft: wet feet.
  if (on('T') && q === 6 && (s === 1 || s === 2 || s === 4)) h.air('perc', s === 2 ? 2 : 0, 'drop', late(t), 0.12 * v, 2 ** ((of(76, s >> 1) - 84) / 12));
  // P, the cup: one good piece of china.
  if (on('P') && bar % 16 === 12 && s === 0) { h.tine('sparkle', 1, 'bell', of(74, 1), t, 0.2); h.tine('sparkle', 1, 'glass', of(86, 1), t, 0.14); }
}

/** What a place says as it wakes, in the order they are counted. */
const VOICES: readonly TineName[] = ['box', 'harp', 'felt', 'desk', 'pizz', 'bowl', 'lute', 'marimba', 'kalimba', 'felt', 'marimba', 'bell'];
/** The names of its sounds, besides those that every board has. `n` counts from 0 where it is given.
 *  the machine: `bell` `sea-up` `sea-down` `sail` (n)
 *  scenes: `tug` the bed is afloat and pulls at its blanket; `sigh` steam; `horn` the ferry as he passes; `button` (n, 0 to 7) sleeves; `tremble` the ground, before Nana is seen; `sit`; `beam` her light, here the tune begins again; `both-doors` (n); `cloth`; `buoy` (n); `hook-cup` (n); `last-cup` it turns over and floats
 *  on his way in: `deep` down into the gorge, `follow` along the silver road */
export type SwellSound = 'bell' | 'sea-up' | 'sea-down' | 'sail' | 'tug' | 'sigh' | 'horn' | 'button' | 'tremble' | 'sit' | 'beam' | 'both-doors' | 'cloth' | 'buoy' | 'hook-cup' | 'last-cup' | 'deep' | 'follow';
const lap = (k: Kit, t: number, v: number, up = 1) => k.whoosh(300 * up, 760 * up, 260, t, 0.5, 0.2 * v, 0.7);
const wood = (k: Kit, m: number, t: number, v: number) => { k.note('wood', m, t, v, 0.6); k.air('tick', t, v * 0.16, 0.5); };

function effect(k: Kit, kind: BoardSound, t: number, n: number): void {
  switch (kind as string) {
    case 'step': // A jetty, still wet: a plank, and on it a note higher with each square.
      wood(k, k.tone4(50, n % 2), t, 0.17); k.note('kalimba', k.tone4(62, Math.max(0, Math.min(n - 1, 7))), t, 0.2, 0.7); return;
    case 'arrive': wood(k, k.tone4(50, 0), t, 0.26); k.drum(45, t, 0.13, 1.1, 0.12); k.note('kalimba', k.tone4(62, 0), t, 0.17, 0.9); k.drop(k.tone4(74, 0), t + 0.09, 0.09); return;
    case 'flood': { // First Morning: a round pool opens. What the place says are three notes that want a fourth before them; the last place has it.
      const name = VOICES[n] ?? 'kalimba', low = name === 'bell' || name === 'felt', last = n === 11; k.hush(0.6, 1.4, t); k.drop(69, t, 0.26); k.whoosh(240, 1500, 620, t + 0.05, 1.7, 0.3, 0.5); k.whoosh(150, 420, 180, t + 0.3, 1.8, 0.22, 0.6);
      [38, 50, 57, 62, 66].forEach((m, j) => k.tone(m, m, t + 0.06 + j * 0.06, 0.55, 2.3, j ? 0.065 : 0.1, 'triangle', 800 + 180 * j));
      (last ? [FIRST, 74, 78, 76] : [0, 74, 78, 76]).forEach((m, j) => { if (!m) return; const at = t + 0.3 + j * 0.24; k.note(name, low ? m - 12 : m, at, 0.31 - 0.02 * j); k.note('glass', m, at + 0.02, 0.11); }); return;
    }
    case 'square': k.note('bowl', penta(Math.min(n, 8) - 1), t, 0.26, 1.1); k.note('kalimba', penta(Math.min(n, 8) - 1), t, 0.2, 0.9); k.air('drop', t, 0.05, 1.3); return;
    // ---- the sea, as in the levels: the same five notes up, and down again
    case 'sea-up': // It tries a shore, draws back, and then it comes.
      k.whoosh(180, 620, 240, t, 0.9, 0.2, 0.6); k.whoosh(200, 1050, 420, t + 0.7, 2.3, 0.38, 0.5); k.whoosh(130, 320, 160, t + 0.6, 2.4, 0.24, 0.7); k.drum(33, t + 0.75, 0.2, 0.8, 0.6);
      [62, 69, 74, 78, 81].forEach((m, j) => { const at = t + 0.35 + j * 0.3; k.note('glass', m, at, 0.19 - 0.012 * j, 1.8); k.note('bowl', m, at, 0.24 - 0.02 * j, 2.2); }); k.note('harp', 86, t + 2, 0.18, 1.6); k.note('wood', 45, t + 1.7, 0.2, 0.6); return;
    case 'sea-down': // It goes back over the stones, and leaves them dripping.
      k.whoosh(760, 420, 150, t, 2.4, 0.34, 0.5); k.whoosh(1500, 900, 380, t + 0.3, 1.8, 0.1, 0.5); for (let j = 0; j < 9; j++) k.air('tick', t + 0.4 + j * 0.13 + rnd(0, 0.05), 0.085 * (1 - j * 0.06), 0.5 + 0.09 * (j % 4));
      [81, 78, 74, 69, 62].forEach((m, j) => { const at = t + 0.1 + j * 0.3; k.note('glass', m, at, 0.15 + 0.01 * j, 1.6); k.note('bowl', m, at, 0.2, 2); }); k.drop(81, t + 1.95, 0.17); k.drop(74, t + 2.3, 0.12); k.note('wood', 41, t + 1.6, 0.18, 0.6); return;
    case 'bell': // The bell to all the doors: one in front, one at the back, and somewhere far off one more.
      k.hush(0.55, 1.2, t); k.air('tick', t, 0.16, 0.8); k.note('desk', 78, t + 0.02, 0.26); k.note('bell', 78, t + 0.02, 0.2, 2.2); k.note('desk', 74, t + 0.34, 0.24); k.note('bell', 74, t + 0.34, 0.24, 2.6); k.note('bell', 62, t + 0.34, 0.12, 2.6); k.note('glass', 86, t + 0.9, 0.05); k.note('glass', 81, t + 1.2, 0.04); return;
    case 'sail': // Afloat, square by square. The harp rocks as it does in the tune, and brass creaks.
      lap(k, t, 0.62, 1 + 0.1 * (n % 2)); k.note('harp', k.tone4(57, [2, 3, 4, 5, 4, 3][Math.abs(n) % 6]), t, 0.24, 1.5); if (n % 3 === 1) { k.note('desk', k.tone4(74, 0), t + 0.05, 0.03, 0.3); k.air('brush', t + 0.05, 0.06, 0.6); } return;
    // ---- the bed, the ferry
    case 'tug': // It is afloat, and pulls at its blanket: twice, politely.
      for (const j of [0, 1]) { const at = t + j * 0.62; lap(k, at, 0.9); k.air('brush', at + 0.08, 0.16 - 0.05 * j, 0.7); k.tone(57 + 2 * j, 62 + 2 * j, at + 0.06, 0.06, 0.22, 0.06, 'triangle', 700); k.note('kalimba', [69, 74][j], at + 0.1, 0.24, 1.2); k.note('desk', [81, 86][j], at + 0.12, 0.045, 0.6); } k.note('kalimba', 78, t + 1.05, 0.2, 1.4); return;
    case 'sigh': // She has come down on grass. All her steam goes, and after it a long breath.
      k.drum(38, t, 0.34, 0.8, 0.5); k.note('wood', 38, t + 0.02, 0.3, 0.9); k.tone(45, 41, t + 0.1, 0.3, 1.1, 0.09, 'sawtooth', 380); k.whoosh(900, 2100, 420, t + 0.45, 1.5, 0.22, 0.5); k.whoosh(500, 700, 160, t + 0.7, 1.9, 0.26, 0.6); HORN.slice().reverse().forEach((m, j) => k.tone(m - 24, m - 25 + j, t + 0.6 + j * 0.5, 0.12, j ? 0.9 : 0.4, 0.09, 'sawtooth', 460)); return;
    case 'horn': // Two notes, low, from across the water.
      HORN.forEach((m, j) => { const at = t + j * 0.62, len = j ? 1.4 : 0.5; for (const [q, v] of [[0, 0.11], [0.09, 0.08], [7, 0.035], [12, 0.045]] as const) k.tone(m - 24.5 + q, m - 24 + q, at, 0.1, len, v, 'sawtooth', 560); k.note('bowl', m - 12, at, 0.08, 2); }); return;
    // ---- the coats
    case 'button': // Eight hands, one button each: in, and through. Up the scale, and the last one shuts it.
      k.air('brush', t, 0.12, 1.2); k.air('tick', t + 0.06, 0.2, 0.75 + 0.04 * n); k.note('felt', penta(Math.min(n, 9) - 7), t + 0.06, 0.36, 1.1); k.note('block', penta(Math.min(n, 9) - 7), t + 0.06, 0.12, 0.3); if (n === 7) { k.note('felt', 62, t + 0.1, 0.2, 1.8); k.note('glass', 86, t + 0.2, 0.08); } return;
    // ---- Nana Fathom
    case 'tremble': { // Not a noise so much as a floor. Every window has a glass in it.
      k.hush(0.35, 2.6, t); for (const [j, at] of [0, 1.05, 2.1].entries()) { k.drum(33, t + at, 0.46 + 0.06 * j, 0.72, 0.7); k.whoosh(70, 170, 70, t + at, 0.8, 0.42, 0.7); for (let i = 0; i < 5; i++) k.note('glass', [86, 88, 81, 93, 90][i], t + at + 0.09 + i * 0.045 + rnd(0, 0.02), 0.05 + 0.012 * j, 0.5); k.air('tick', t + at + 0.12, 0.08, 0.5); } k.tone(38, 38, t, 1.2, 1.6, 0.12, 'triangle', 300); return;
    }
    case 'sit': // Round once more, and down. The sea makes room for her. It fits.
      k.hush(0.2, 2.2, t); k.whoosh(420, 200, 90, t, 0.7, 0.36, 0.6); k.drum(33, t + 0.22, 0.6, 0.7, 0.75); k.drum(45, t + 0.24, 0.26, 0.8, 0.4); k.note('bell', 38, t + 0.24, 0.36, 3); k.note('wood', 38, t + 0.24, 0.3, 1); k.whoosh(200, 900, 220, t + 0.4, 1.8, 0.3, 0.5); k.sing([[0, 38, 300, 700, 0], [0.4, 45, 360, 800, 0.55], [1, 43, 340, 760, 0.45], [1.6, 38, 290, 680, 0]], t + 0.55, 0.7, 0.24); [62, 69, 74].forEach((m, j) => k.note('bowl', m, t + 0.9 + j * 0.2, 0.18, 2)); return;
    case 'beam': // Her own light, once round. Under it the tune begins at its beginning.
      waits = -1; k.whoosh(260, 2300, 700, t, 3, 0.22, 0.5); [38, 50, 57, 62, 66, 69].forEach((m, j) => k.tone(m, m, t + 0.05 * j, 0.7, 3.2, 0.06, 'triangle', 1300)); k.note('bell', 50, t, 0.36); k.note('bell', 62, t + 0.02, 0.18); for (let j = 0; j < 12; j++) k.note('glass', penta([5, 6, 7, 8, 9, 10, 9, 8, 7, 6, 5, 3][j]), t + 0.25 + j * 0.23, 0.13 - 0.004 * j, 1.8); return;
    // ---- the morning
    case 'both-doors': // The front one, the back one, and light in between.
      for (const j of [0, 1]) { const at = t + j * 0.07; k.air('tick', at, 0.14, 0.7 + 0.2 * j); k.note('wood', 50 + 7 * j, at + 0.03, 0.2, 0.4); k.note('desk', penta(Math.min(n, 8) - 2 + 2 * j), at + 0.09, 0.08, 0.7); } k.note('kalimba', penta(Math.min(n, 8) - 4), t + 0.16, 0.24, 1.2); return;
    case 'cloth': for (let j = 0; j < 3; j++) { k.air('brush', t + j * 0.16, 0.24 - 0.05 * j, 0.6 + 0.08 * j); k.whoosh(300, 1100, 300, t + j * 0.16, 0.3, 0.2 - 0.04 * j, 0.7); } k.drum(45, t + 0.5, 0.12, 0.9, 0.2); k.note('felt', 62, t + 0.52, 0.2, 1.2); return;
    case 'buoy': // One tick for each Old Flame, up the scale and round again.
      { const m = penta(n % 12 - 5); k.note('desk', m, t, 0.12, 0.8); k.note('kalimba', m, t, 0.2, 0.9); k.air('drop', t, 0.05, 1.2); } return;
    case 'hook-cup': // China on brass. It swings once.
      { const m = penta(n % 8 - 1); k.note('block', m, t, 0.2, 0.25); k.note('glass', m, t, 0.24, 0.8); k.note('desk', m + 12 > 93 ? m : m + 12, t + 0.01, 0.05, 0.3); k.note('glass', m, t + 0.17, 0.06, 0.4); } return;
    case 'last-cup': // Big as three houses. It takes its time, and then a great deal of water says so.
      k.tone(33, 40, t, 0.5, 1.6, 0.13, 'triangle', 420); for (let j = 0; j < 4; j++) k.note('wood', 38 + 2 * (j % 2), t + 0.15 + j * 0.33, 0.12, 0.4); k.whoosh(160, 900, 240, t + 1.2, 1.7, 0.4, 0.5); k.drum(33, t + 1.45, 0.4, 0.8, 0.6); k.note('bell', 62, t + 1.5, 0.3, 3); k.note('bell', 69, t + 1.52, 0.15, 3); k.note('glass', 86, t + 1.55, 0.16, 2.4); k.drop(74, t + 2.2, 0.2); k.drop(81, t + 2.55, 0.14); return;
    // ---- on his way in
    case 'deep': k.whoosh(900, 320, 90, t, 1.3, 0.46, 0.6); k.drum(38, t + 0.08, 0.26, 0.7, 0.5); [74, 71, 67, 64].forEach((m, j) => k.note('bowl', m, t + 0.12 + j * 0.2, 0.26, 1.8)); k.drop(62, t + 0.85, 0.2); return;
    case 'follow': // The road is quicker than he is.
      k.whoosh(240, 1300, 420, t, 2.2, 0.32, 0.6); for (let j = 0; j < 11; j++) { const at = t + 0.1 + j * 0.2 - j * j * 0.005; k.note('glass', penta(j - 5), at, 0.13, 1.4); k.note('harp', penta(j - 5), at, 0.26, 1.4); } k.tone(50, 57, t, 0.6, 2.2, 0.07, 'triangle', 900); return;
    default: boardEffect(k, kind, t, n, VOICES);
  }
}
/** The last lamp is lit, and until her light goes on nobody may know the tune. If the scene is cut short they join in soon after. */
const heard = (k: Kit, kind: BoardSound, t: number, n: number) => { if (kind === 'flood') waits = n === PLACES.length - 1 ? t + 14 : -1; effect(k, kind, t, n); };

const at = (name: TineName, ...ms: number[]): Want[] => ms.map(m => [name, m] as const);
/** First those of a walk, then those of the sea, then the scenes. */
const SOUNDS: readonly Want[] = [['tick'], ['drop'], ['brush'], ['drum', 45], ...at('wood', 50, 54, 57), ...at('kalimba', 62, 66, 69, 74, 78, 81, 86, 90), ['soft'], ...at('harp', 62, 66, 69, 74, 78, 81, 86, 90), ...at('glass', 62, 69, 74, 78, 81, 86, 90, 93), ...at('bowl', 62, 69, 74, 78, 81, 86, 90), ...at('desk', 74, 78, 81, 86, 90), ...at('bell', 74, 78, 62, 69, 50, 38, 90, 97), ['drum', 33], ['drum', 38], ...at('wood', 38, 41, 45), ...at('felt', 57, 59, 62, 64, 66, 69, 71, 74, 76, 78)];
export const SWELL: Land = { score, sounds: SOUNDS, effect: () => false };
/** `places`: every stop that has a part in the tune, and the sea when it is high. */
export const SWELL_BOARD: BoardMusic = { places: [...PLACES, ...HOUSES, 'sea'], sounds: SOUNDS, effect: heard, again: 'beam' };

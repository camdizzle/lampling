/**
 * The tune of World 2's board, `paper`: "Before the Evening", an original piece written for this game. C major, a slow waltz of 24 bars that yawns.
 *   A  (0-7)    the first world's idea as it was, a rising fifth that leans back a step; the line ends in a yawn, a leap of a sixth
 *   B  (8-15)   down the stairs and up again; a wider yawn, an octave
 *   C  (16-23)  long notes, half asleep; the last yawn is a fifth and leads round to the beginning
 * In a yawn the bar itself stretches: the beat waits until the mouth is shut again.
 * By day there is only this line, dry, on one thin string. Every pool of night adds a part, soft and low, with the voice of its place (`playParts`). The last of them is Old Vigil's: he hums his own lullaby (audio-noon.ts), and it turns out that the waltz has been sitting on its harmony all along.
 * House C adds the player's own drawing: seven notes, one for each star, in the order they were left hanging (`setDrawing`).
 * Written in D like the effects, sounding a tone lower. The board's small sounds are at the end: `unroll` (n) `peg` `feather` `rope` `yawn` (n: 0 sheep, 1 stone, 2 bird) `curl` `tail` (n) `flow` `tuck` `button` (n) `mouth` `climb` `sheep` `toe`.
 */
import type { BoardMusic } from './audio-boards';
import type { BoardSound } from './board/def';
import { boardEffect } from './audio-map';
import type { Kit } from './audio-noon-fx';
import type { Hands, Mood, Score } from './audio-pieces';
import { chord, line, penta, spread, tune, type Chord } from './audio-score';
import type { TineName, Want } from './audio-synth';

export const PAPER_UP = -2;
/** The pace that the board and its three houses share, seconds for an eighth. */
export const PAPER_STEP = 0.33;
const UP = PAPER_UP, rnd = (a: number, b: number) => a + Math.random() * (b - a), late = (t: number) => t + rnd(0, 0.01);
const H: Record<string, Chord> = {
  D: chord('D2', 'D F# A'), G: chord('G1', 'G B D'), 'D/F#': chord('F#1', 'D F# A'), Bm: chord('B1', 'B D F# A'), Em: chord('E2', 'E G B D'), A: chord('A1', 'A C# E'), A7: chord('A1', 'A C# E G'), Asus: chord('A1', 'A D E B'),
};
export const PAPER_TUNE = tune(`D5:2 A5:3 G5:1 | B5:4 A5:2 | G5:2 E5:2 B5:2 | A5:5 -:1 | D5:2 A5:3 G5:1 | B5:4 D6:2 | C#6:2 A5:2 G5:2 | F#5:2 D6:4
  | D6:2 B5:2 G5:2 | F#5:4 A5:2 | G5:2 B5:2 A5:2 | E5:4 C#5:2 | D5:2 A5:3 G5:1 | B5:3 C#6:1 D6:2 | C#6:2 B5:2 E5:2 | D5:2 D6:4
  | F#5:4 B5:2 | D6:4 B5:2 | A5:4 F#5:2 | C#5:5 -:1 | F#5:4 D6:2 | B5:4 G5:2 | E5:2 G5:2 C#6:2 | A5:2 E6:4`, 6, UP);
const UNDER = tune(`F#4:6 | D4:6 | E4:6 | C#4:6 | F#4:6 | G4:6 | E4:6 | D4:6 | B3:6 | D4:6 | D4:4 E4:2 | C#4:6 | F#4:6 | G4:6 | E4:6 | F#4:6
  | D4:6 | G4:6 | F#4:6 | E4:6 | F#4:6 | D4:6 | G4:6 | C#4:6`, 6, UP);
/** What the bird hums, over the first sixteen bars: his lullaby, two octaves below where the flowers sing it. */
const HUM = tune(`A4:3 D4:2 E4:1 | G4:3 F#4:3 | E4:2 D4:1 B3:2 D4:1 | E4:6 | A4:3 D4:2 E4:1 | G4:3 B4:3 | A4:2 G4:1 F#4:2 E4:1 | D4:6
  | B4:3 D5:2 B4:1 | A4:3 F#4:3 | G4:2 F#4:1 E4:2 G4:1 | C#4:3 E4:3 | A4:3 D4:2 E4:1 | G4:3 B4:3 | A4:2 F#4:1 E4:2 C#4:1 | D4:6`, 6, UP);
/** How much longer than the others a bar is that yawns. */
const STRETCH: Record<number, number> = { 7: 1.45, 15: 1.65, 23: 1.35 };
export const yawns = (bar: number) => STRETCH[bar % 24] ?? 0;

/** How loud the line is with so many nights: alone in the evening light it has to carry the whole board. */
const ALONE = [1.72, 1.55, 1.32, 1.12, 0.95, 0.92, 0.88, 0.86, 0.84, 0.82];
/** The night-places in the order they are played. */
const NIGHTS = ['1', '2', 'N', '3', 'H', '4', '5', 'R', 'K'];
const nights = (p: Pick<Mood, 'places'>) => { let n = 0; for (const id of NIGHTS) if (p.places && p.places.indexOf(id) >= 0) n++; return n; };

/** The seven notes of a drawing, as steps of the scale above the lowest: the higher a star hangs, the higher its note. */
export function notesOf(stars: readonly { x: number; y: number }[]): number[] {
  const ys = stars.map(s => s.y), low = Math.min(...ys), high = Math.max(...ys), tall = Math.max(2.4, high - low); return ys.map(y => Math.round(((y - low) / tall) * 7));
}
let drawing: readonly number[] = [0, 3, 1, 4, 6, 5, 7];
/** The drawing that hangs over the board, as the House of Spare Stars or the save has it. Without one, or with too few stars, a plain rising line stands in. */
export function setDrawing(stars: readonly { x: number; y: number }[] | null) { drawing = stars && stars.length > 6 ? notesOf(stars).slice(0, 7) : [0, 3, 1, 4, 6, 5, 7]; }

/** A mouth that opens and shuts, on one soft horn: up a fourth, held, and down again further than it came. */
function yawn(h: Hands, t: number, step: number, c: Chord, level: number) {
  const [a, b] = spread(c, 53, 2); h.wind('counter', 0, 'horn', a, t, step * 1.6, 0.5 * level); h.wind('counter', 0, 'horn', b, t + step * 1.5, step * 2.7, 0.8 * level); h.wind('counter', 0, 'horn', a - (a > 55 ? 12 : 0), t + step * 4.1, step * 1.5, 0.4 * level);
}

const score: Score = {
  bars: 24, steps: 6, step: PAPER_STEP, beat: 2, key: UP, trim: 1.1, melody: PAPER_TUNE, counter: UNDER,
  dusk: line('D G Em A D/F# Em A7 D  G D/F# Em A D/F# Em A7 D  Bm G D/F# A Bm G A7 Asus', H, UP),
  mix: { pad: [0.5, 0.8], pluck: [0.54, 0.5], echo: [0.46, 0.65], bass: [0.46, 0], melody: [0.8, 0.15], perc: [0.5, 0.5], counter: [0.36, 0.3], sparkle: [0.36, 0.8] },
  pad: { low: 54, count: 4, attack: 1, release: 1.5, level: 0.1 },
  // Paper is a dry room; every night in it is a large one.
  live: { room: p => 0.25 + 0.75 * Math.min(1, nights(p) / 6), moods: [{}], slow: 0.8 },
  pace: ({ bar }) => yawns(bar) || 1,
  levels(p) { const n = nights(p), some = Math.min(1, n / 3); return { pad: n ? 0.24 + 0.076 * n : 0, pluck: 1, echo: p.places?.length ? 1 : 0, bass: n ? 0.85 : 0, melody: ALONE[n], perc: 1, counter: 0.35 + 0.65 * some, sparkle: 1 }; },
  play(h, s, t, p) {
    const { bar, step } = p, n = nights(p), wide = yawns(bar);
    // The line itself. By day it is one string and a knock of wood; the more nights there are, the rounder it gets.
    for (const [at, m, len] of PAPER_TUNE[bar]) if (at === s) {
      const v = (s === 0 ? 0.62 : 0.54) * rnd(0.94, 1.05), when = late(t), up = wide && len > 3;
      h.tine('melody', 1, 'zither', m, when, v * (n > 6 ? 0.62 : 0.86)); h.tine('melody', 0, 'pizz', m - 12, when, v * (n ? 0.3 : 0.46));
      if (n > 2) h.tine('melody', 2, 'kalimba', m, when, v * (n > 6 ? 0.5 : 0.3)); if (n > 5 && len > 1) h.tine('melody', 1, 'bowl', m, when, v * 0.3);
      if (up && n > 3) h.tine('melody', 2, 'glass', m, when + step * 1.5, v * 0.16);
    }
    // The yawn: by day hardly more than air.
    if (wide && s === 0) { h.air('counter', 1, 'surf', t, n ? 0.3 : 0.42, 1.12); if (n > 1) yawn(h, t, step, p.chord, 0.55 + 0.05 * n); }
    if (n > 3) for (const [at, m, len] of UNDER[bar]) if (at === s && !wide) h.wind('counter', 0, n > 6 ? 'strings' : 'clarinet', m, t, len * step * 0.97, 0.7);
    if (p.places?.length) playParts(h, s, t, p);
  },
};
export const PAPER = score;

/** One step of every part that is awake. Each keeps to its own corner of the bar, its own instrument and well under the line. */
function playParts(h: Hands, s: number, t: number, p: Pick<Mood, 'places' | 'pass'> & { bar: number; chord: Chord; step: number }) {
  const { bar, chord: c, step, places = [], pass } = p, on = (id: string) => places.indexOf(id) >= 0, v = rnd(0.92, 1.07), of = (from: number, n: number) => spread(c, from, n + 1)[n], wide = yawns(bar) > 0;
  const root = c.bass < 33 ? c.bass + 12 : c.bass, fifth = c.pcs.indexOf((root + 7) % 12) >= 0 ? root + 7 : root + 12;
  // 1, the Staring Field: the village band, two of them, one foot and one bow. Now it is a waltz.
  if (on('1')) { if (s === 0) h.wind('bass', 1, 'horn', bar % 2 && !wide ? fifth : root, t, step * 1.8, 0.4); if ((s === 2 || s === 4) && !wide) for (const j of [0, 1]) h.tine('pluck', s === 2 ? 0 : 2, 'bow', of(55, j + (s === 4 ? 1 : 0)), late(t), (s === 2 ? 0.26 : 0.2) * v, step * 0.9); }
  // 2, the sheep: a cradle, and somebody who counts: four yawnless bars to one long scratch.
  if (on('2')) { if (s % 2 && !wide) h.tine('pluck', s === 3 ? 1 : s === 1 ? 0 : 2, 'felt', of(52, [0, 2, 1][s >> 1]), late(t), 0.28 * v, step * 3); if (s === 3 && !wide) h.air('perc', 2, 'tick', t, 0.12 * v, bar % 5 === 4 ? 0.6 : 0.82); }
  // N, the folded nights: two spoons on a knee, and a box that comes a beat late with everything.
  if (on('N')) { if ((s === 2 || s === 4) && bar % 2 === 0) { h.air('perc', 0, 'tick', t, 0.15 * v, 1.1); h.air('perc', 0, 'tick', t + 0.012, 0.1 * v, 1.25); } for (const [at, m, len] of PAPER_TUNE[bar]) if (at + 2 === s && len > 2 && !wide) h.tine('echo', 2, 'box', m + 12, late(t), 0.2 * v); }
  // 3, the stones: all of a heap, rolled up from below.
  if (on('3') && s === 0 && bar % 4 === 0) for (let j = 0; j < 5; j++) h.tine('echo', j % 2 ? 2 : 0, 'harp', of(52, j), t + j * 0.085, (0.32 - 0.025 * j) * v);
  // H, the wheel: it comes round every fourth bar and is gone.
  if (on('H') && bar % 4 === 2) h.tine('echo', s < 3 ? 0 : 2, 'marimba', of(55, [0, 1, 2, 3, 2, 1][s]), late(t), (0.2 + 0.04 * Math.sin(Math.PI * s / 5)) * v);
  // 4, the Flats: the line's first three notes seen from under the water, a fall of a fifth that leans up a step.
  if (on('4')) { const k = [1, 5, 13, 17].indexOf(bar); if (k >= 0 && s % 2 === 0) { const m = (k % 2 ? [83, 76, 78] : [81, 74, 76])[s >> 1] + UP; h.wind('echo', 0, 'glassy', m - 12, t, step * 1.8, 0.3); h.tine('echo', 0, 'glass', m, t + 0.02, 0.13 * v); } }
  // 5, the garden: a curtsey at the end of a line, one small wrong foot and two right ones.
  if (on('5') && bar % 4 === 3 && !wide && s > 2) { const m = of(62, 5 - s); h.tine('echo', 2, 'lute', m, late(t), 0.26 * v, step * 1.6); if (s === 3) h.tine('echo', 2, 'lute', m + 1, t - 0.06, 0.12, 0.06); }
  // R, the shell: low bells from very far down, and once in a while the sea.
  if (on('R')) { if (s === 0 && bar % 4 === 0) { h.tine('echo', 1, 'bell', root + (root < 40 ? 12 : 0), t, 0.3 * v); if (pass % 2 === 0 && bar % 8 === 0) h.air('sparkle', 2, 'surf', t, 0.3, 0.9); } if (s === 4 && bar % 4 === 1) h.tine('echo', 1, 'bowl', of(57, 1), t, 0.24 * v); }
  // K, the bird: he hums.
  if (on('K')) { const hum = HUM[bar]; if (hum) for (const [at, m, len] of hum) { if (at !== s) continue; h.wind('sparkle', 0, 'horn', m, t, len * step * 0.96, 0.8); h.wind('sparkle', 1, 'strings', m, t, len * step, 0.62); } if (s === 0) h.tine('bass', 1, 'bass', root, t, 0.46, step * 5.6); }
  // A, the house where everything nods off: the clock, every other beat, and a head that sinks after each yawn.
  if (on('A')) { if (s === 0) h.air('perc', bar % 2 ? 2 : 0, 'tick', t, 0.14 * v, bar % 2 ? 0.74 : 0.95); if (bar % 8 === 0 && s < 5 && s % 2 === 0 && (bar || pass)) h.tine('echo', 0, 'felt', of(57, 2 - (s >> 1)), late(t), (0.26 - 0.03 * s) * v); }
  // B, the waiting room: next, please.
  if (on('B') && bar === 19 && s === 3) h.tine('echo', 2, 'desk', of(76, 1), t, 0.2);
  // C, the stars: the drawing, a star to a bar.
  if (on('C') && bar >= 16 && bar < 23 && s === 3) { const m = star(drawing[bar - 16]) + UP, near = c.pcs.indexOf(m % 12) >= 0 ? m : nearest(c, m); h.tine('sparkle', bar % 2 ? 0 : 2, 'glass', near, t, 0.4 * v); h.tine('sparkle', 1, 'box', near, t, 0.2 * v); }
}
/** A star's note, in D, from its step. */
export const star = (n: number) => penta(Math.max(0, Math.min(9, n)));
const nearest = (c: Chord, m: number) => { for (const d of [0, 1, -1, 2, -2, 3]) if (c.pcs.indexOf((m + d + 120) % 12) >= 0) return m + d; return m; };

/** What a place says when its night runs out, in the order they are played. */
const VOICES: readonly TineName[] = ['bow', 'felt', 'box', 'harp', 'marimba', 'glass', 'lute', 'bowl', 'bell'];
/** Thick paper under a small foot. */
const pat = (k: Kit, t: number, v: number, rate: number) => { k.air('brush', t, 0.34 * v, rate); k.drum(57, t, 0.12 * v, 1.25, 0.07); };
/** Heavy silk or paper coming down flat, with the air that is under it. */
const flop = (k: Kit, t: number, v: number, rate = 1) => { k.drum(38, t, 0.34 * v, 0.95 * rate, 0.3); k.air('soft', t, 0.085 * v, 0.55 * rate); k.whoosh(620 * rate, 300, 140, t, 0.34, 0.42 * v, 0.6); };

function effect(k: Kit, kind: BoardSound, t: number, n: number): void {
  switch (kind as string) {
    case 'step': // Paper gives a little, and a string a chord note higher with each square.
      pat(k, t, 0.42, 1.5 + 0.06 * (n % 2)); k.note('zither', k.tone4(62, Math.max(0, Math.min(n - 1, 7))), t, 0.22, 0.6); return;
    case 'arrive': pat(k, t, 0.75, 1.15); k.note('zither', k.tone4(58, 0), t, 0.22, 0.9); k.note('block', k.tone4(58, 0), t, 0.13, 0.4); return;
    case 'flood': { // Ink into wet paper: it starts as a drop, and runs out wide and low. Then the place says who it is.
      const name = VOICES[n] ?? 'kalimba', deep = name === 'bell'; k.hush(0.6, 1.3, t); k.drop(74, t, 0.36); k.drop(69, t + 0.1, 0.18); k.whoosh(1500, 420, 150, t + 0.04, 1.9, 0.32, 0.5); k.drum(38, t + 0.12, 0.26, 0.8);
      [38, 50, 57, 62, 66].forEach((m, j) => k.tone(m, m, t + 0.08 + j * 0.05, 0.6, 2.4, j ? 0.07 : 0.11, 'triangle', 700 + 160 * j));
      [81, 74, 76, 78].forEach((m, j) => { k.note(name, deep ? m - 24 : m - 12, t + 0.42 + j * 0.17, 0.32 - 0.02 * j); k.note('glass', m, t + 0.44 + j * 0.17, 0.1); }); return;
    }
    case 'square': pat(k, t, 0.3, 1.8); k.note('zither', penta(Math.min(n, 8) - 1), t, 0.26, 0.9); k.note('kalimba', penta(Math.min(n, 8) - 1), t, 0.16, 0.9); return;
    // ---- 1. the carpet of night
    case 'unroll': // Seven soft thumps, each a step nearer.
      flop(k, t, 0.8 + 0.05 * n, 1 - 0.03 * n); k.note('harp', [81, 78, 76, 74, 69, 66, 62][Math.min(6, Math.max(0, n))], t + 0.02, 0.32, 1.6); k.note('glass', [93, 90, 88, 86, 81, 78, 74][Math.min(6, Math.max(0, n))], t + 0.05, 0.09, 1.2); return;
    case 'peg': // Twice round, and pulled tight; brass answers.
      for (let j = 0; j < 5; j++) k.air('brush', t + j * 0.05, 0.2, 0.9 + 0.1 * j); k.tone(50, 57, t + 0.05, 0.12, 0.3, 0.12, 'triangle', 700); k.drum(45, t + 0.3, 0.3, 1.1, 0.2); k.note('desk', 74, t + 0.3, 0.26, 1.6); k.note('bell', 62, t + 0.3, 0.2, 2); return;
    // ---- the sun lets a feather go, once for each place
    case 'feather': k.whoosh(1500, 2300, 900, t, 1.1, 0.09, 0.8); [88, 86, 83, 81, 78, 76].forEach((m, j) => k.note('glass', m, t + 0.06 + j * 0.19 + 0.03 * (j % 2), 0.15 - 0.014 * j, 1.2)); return;
    // ---- 2. the rope
    case 'rope': // It drops from his knee, runs out, and its last knot bounces once.
      k.whoosh(2600, 700, 240, t, 0.95, 0.36, 0.7); k.tone(81, 57, t, 0.04, 0.9, 0.08, 'sine', 1500); for (let j = 0; j < 9; j++) { const at = t + 0.95 * (j / 9) ** 0.7; k.air('brush', at, 0.1 + 0.012 * j, 1.5 - 0.09 * j); if (j % 2 === 0) k.note('harp', [86, 81, 78, 74, 69][j / 2], at, 0.26, 1.4); }
      flop(k, t + 1, 0.9); k.note('pizz', 50, t + 1, 0.5, 0.4); k.drum(45, t + 1.24, 0.24, 1, 0.25); k.note('pizz', 57, t + 1.24, 0.3, 0.3); k.note('bell', 62, t + 1.26, 0.16, 2); return;
    // ---- 5. the corner
    case 'yawn': {
      if (n === 1) { // The stone: he has waited very long for this one. It grinds open, and there is no end to it; then he tips over.
        k.hush(0.35, 2.2, t); k.sing([[0, 38, 300, 700, 0], [0.3, 43, 400, 850, 0.45], [0.75, 50, 700, 1100, 1], [1.05, 49, 680, 1060, 0.9], [1.6, 40, 420, 800, 0.4], [2, 33, 300, 680, 0]], t, 0.8, 0.66); for (let j = 0; j < 7; j++) k.air('tick', t + 0.05 + j * 0.09, 0.14 - 0.012 * j, 0.34 + 0.03 * j); k.tone(33, 38, t, 0.4, 1.5, 0.12, 'triangle', 420); return;
      }
      if (n === 2) { // The bird: the whole sky opens its mouth.
        k.hush(0.3, 2.6, t); k.whoosh(240, 1000, 300, t, 2.4, 0.4, 0.5); k.sing([[0, 40, 330, 800, 0], [0.45, 47, 430, 950, 0.4], [0.95, 57, 780, 1250, 1], [1.4, 56, 800, 1200, 0.9], [2.1, 45, 560, 950, 0.55], [2.8, 36, 340, 740, 0]], t, 0.9, 0.82); return;
      }
      // Number One: small, old, and through the nose; the end of it wanders off to somebody else.
      k.hush(0.55, 1.4, t); k.sing([[0, 57, 420, 1250, 0], [0.16, 60, 520, 1450, 0.5], [0.5, 66, 760, 1650, 1], [0.72, 65, 740, 1600, 0.85], [1.05, 59, 520, 1350, 0.4], [1.35, 54, 400, 1200, 0]], t, 0.7, 0.26); [78, 76, 74, 71].forEach((m, j) => k.note('bowl', m, t + 0.7 + j * 0.17, 0.2 - 0.03 * j, 1.2)); return;
    }
    case 'curl': // A very large sheet with nothing to hold it any more. Under it: stars.
      k.hush(0.5, 1.6, t); k.whoosh(260, 1500, 700, t, 1.3, 0.46, 0.6); for (let j = 0; j < 12; j++) k.air('brush', t + 1.1 * (j / 12) ** 1.3, 0.09 + 0.01 * j, 0.45 + 0.06 * j); k.tone(45, 62, t, 0.3, 1.2, 0.13, 'triangle', 800); [62, 69, 74, 76, 81, 86, 88].forEach((m, j) => { k.note('harp', m, t + 0.55 + j * 0.1, 0.3); k.note('glass', m + 12 > 98 ? m : m + 12, t + 0.62 + j * 0.1, 0.12); }); return;
    // ---- the finale
    case 'tail': { // A ring of the sun shuts, quill over quill; each lower and darker than the one before.
      const j0 = Math.min(2, Math.max(0, n)), v = 1 + 0.12 * j0; for (let j = 0; j < 7; j++) k.air('brush', t + j * 0.045 + 0.004 * j * j, 0.17 * v * 0.92 ** j, 1.5 - 0.28 * j0 - j * 0.07); k.whoosh(2400 - 600 * j0, 900, 220, t, 0.6, 0.24 * v, 0.6); k.drum(38, t + 0.32, 0.2 * v, 0.95 - 0.08 * j0, 0.4); k.note('bell', [66, 62, 57][j0], t + 0.05, 0.28); k.note('bowl', [78, 74, 69][j0], t + 0.05, 0.3); return;
    }
    case 'flow': { // The nights find each other. The tune begins again under it, with everybody in it.
      k.hush(0.7, 1.6, t); k.whoosh(1300, 380, 130, t, 4, 0.34, 0.5); k.drum(38, t, 0.44, 0.75, 0.7); [38, 50, 57, 62, 66, 69].forEach((m, j) => k.tone(m, m, t + 0.07 * j, 0.9, 4, 0.07, 'triangle', 1100)); k.note('bell', 50, t, 0.36); k.note('bell', 62, t + 0.02, 0.16);
      for (let j = 0; j < 14; j++) k.note('glass', penta([5, 3, 6, 4, 8, 5, 7, 9, 6, 8, 5, 10, 7, 9][j]), t + 0.6 + j * 0.24 + rnd(0, 0.05), 0.15 - 0.004 * j, 1.8); return;
    }
    case 'tuck': // One last night, a small one: shaken out, laid down, smoothed twice.
      k.air('brush', t, 0.3, 0.8); k.whoosh(500, 1500, 500, t, 0.5, 0.28, 0.7); flop(k, t + 0.42, 0.6, 1.1); for (const j of [0, 1]) k.whoosh(900, 520, 300, t + 0.8 + j * 0.34, 0.32, 0.16 - 0.04 * j, 0.8); [66, 64, 61, 62].forEach((m, j) => { const at = t + 0.5 + j * 0.3 + (j === 3 ? 0.12 : 0); k.note('box', m + 12, at, 0.26); k.note('felt', m, at, 0.28); }); return;
    case 'button': // Up the scale, one Old Flame to a step.
      k.note('kalimba', penta(Math.min(14, n) - 5), t, 0.28, 0.9); k.note('desk', penta(Math.min(14, n)) > 98 ? penta(Math.min(14, n)) - 12 : penta(Math.min(14, n)), t, 0.09, 0.8); k.air('tick', t, 0.1, 1.2); return;
    // ---- for whoever wants them
    case 'mouth': // In at the shell: the light goes, and it is very large in there.
      k.whoosh(1400, 420, 110, t, 1.2, 0.5, 0.6); k.drum(38, t + 0.1, 0.3, 0.7); k.tone(57, 38, t, 0.2, 1.2, 0.14, 'triangle', 620); k.drop(74, t + 0.5, 0.26); k.drop(69, t + 0.92, 0.18); return;
    case 'climb': // Pulled up, and up, and the white land sinks away.
      k.whoosh(260, 1300, 2600, t, 2.4, 0.34, 0.6); for (let j = 0; j < 11; j++) { k.note('harp', penta(j - 5), t + 0.1 + j * 0.2 - j * j * 0.004, 0.32, 1.6); if (j % 3 === 0) k.air('brush', t + 0.1 + j * 0.2 - j * j * 0.004, 0.16, 0.8); } k.tone(45, 57, t, 0.6, 2.4, 0.09, 'triangle', 800); return;
    case 'sheep': k.sing([[0, 57, 430, 1250, 0], [0.06, 60, 640, 1650, 0.9], [0.14, 59, 620, 1600, 0.5], [0.22, 60, 620, 1600, 0.8], [0.3, 58, 580, 1500, 0.4], [0.42, 57, 430, 1200, 0]], t, 0.35, 0.16); k.note('desk', 81, t + 0.32, 0.14, 1.2); return;
    case 'toe': [57, 62].forEach((m, j) => { k.tone(m, m + 3, t + j * 0.16, 0.02, 0.14, 0.13, 'triangle', 900); k.air('soft', t + j * 0.16, 0.04, 0.8); }); return;
    default: boardEffect(k, kind, t, n, VOICES);
  }
}
const at = (name: TineName, ...ms: number[]): Want[] => ms.map(m => [name, m + UP] as const);
/** Sounds to have ready, in the piece's own key: first those of a walk, then those of the scenes. */
const SOUNDS: readonly Want[] = [['brush'], ['soft'], ['drum', 57], ['drum', 38], ['drop'], ['tick'], ...at('zither', 59, 62, 66, 69, 71, 74, 76, 78, 81), ...at('kalimba', 71, 74, 76, 78, 81, 83, 86), ...at('bell', 90, 97, 62, 57, 66, 50), ['drum', 45], ['pizz', 60], ...at('harp', 62, 66, 69, 74, 78, 81, 86), ...at('glass', 74, 76, 78, 81, 86, 88, 90, 93), ...at('desk', 74, 81), ...at('bowl', 69, 74, 78), ...at('box', 74, 76, 78), ...at('felt', 62, 66)];

/** `places`: every stop that has a part in the tune. */
export const PAPER_BOARD: BoardMusic = { places: [...NIGHTS, 'A', 'B', 'C'], sounds: SOUNDS, effect, again: 'flow' };

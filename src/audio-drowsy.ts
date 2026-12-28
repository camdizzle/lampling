/**
 * Music and sounds of the house `drowsy`. "Seven Things and a House": the board's waltz (audio-paper.ts) at home, in the same key and at the same pace.
 * Everything in the room plays something, and whatever nods off stops playing: the kettle hums, the cat walks up and down, the clock ticks, the portrait clears its throat, the stove crackles, the lamp glints, and the house itself holds the tune. The band gets slower with each of them.
 * When all of them sleep there is one breath left, in and out.
 * `cue`: how many sleep. Its events: `nod-off` (`n`: which, from 0) `stir-up`. `gift` is played here too, more softly than in the other houses; `leave` is common to all.
 */
import type { Ear } from './audio';
import type { State } from './sim';
import type { Land } from './audio-land';
import type { Kit } from './audio-noon-fx';
import type { Mood, Score } from './audio-pieces';
import { PAPER_STEP, PAPER_UP } from './audio-paper';
import { chord, line, spread, tune, type Chord } from './audio-score';

const UP = PAPER_UP, rnd = (a: number, b: number) => a + Math.random() * (b - a), late = (t: number) => t + rnd(0, 0.012);
const H: Record<string, Chord> = { D: chord('D2', 'D F# A'), G: chord('G1', 'G B D'), 'D/F#': chord('F#1', 'D F# A'), Bm: chord('B1', 'B D F# A'), Em: chord('E2', 'E G B D'), A7: chord('A1', 'A C# E G'), Asus: chord('A1', 'A D E B') };
const TUNE = tune(`D4:2 A4:3 G4:1 | F#4:4 D4:2 | E4:2 B4:3 A4:1 | G4:4 E4:2 | D4:2 A4:3 G4:1 | B4:4 G4:2 | F#4:2 E4:2 C#4:2 | D4:5 -:1
  | G4:2 D5:3 B4:1 | A4:4 F#4:2 | G4:2 E4:2 B3:2 | C#4:4 E4:2 | F#4:3 E4:1 D4:2 | E4:4 G4:2 | F#4:2 E4:2 C#4:2 | D4:5 -:1`, 6, UP);
const CLEAR = tune(`F#3:6 | -:2 A3:4 | G3:6 | -:2 B3:4 | F#3:6 | D4:6 | C#4:4 A3:2 | F#3:6 | B3:6 | -:2 D4:4 | B3:6 | E3:6 | D4:6 | B3:6 | C#4:4 E3:2 | F#3:6`, 6, UP);
const asleep = (p: Pick<Mood, 'cue'>) => Math.max(0, Math.min(7, p.cue ?? 0));

const score: Score = {
  bars: 16, steps: 6, step: PAPER_STEP, beat: 2, key: UP, trim: 1.1, melody: TUNE, counter: CLEAR,
  dusk: line('D Bm Em A7 D/F# G A7 D  G D/F# Em A7 Bm Em A7 D', H, UP),
  mix: { pad: [0.5, 0.7], pluck: [0.54, 0.6], echo: [0.42, 0.5], bass: [0.44, 0], melody: [0.76, 0.12], perc: [0.5, 0.55], counter: [0.34, 0.3], sparkle: [0.34, 0.7] },
  pad: { low: 54, count: 3, attack: 1.1, release: 1.6, level: 0.1 },
  live: { room: () => 0.55, moods: [0, 7].map(cue => ({ cue })), slow: 0.9 },
  pace: p => 1 + 0.045 * asleep(p) + (asleep(p) > 6 ? 0.2 : 0),
  levels(p) { const n = asleep(p), on = (i: number) => (n <= i ? 1 : 0); return { pad: n > 6 ? 0.34 : 0.62, pluck: on(1), echo: on(0), bass: 0.85 * on(4), melody: n > 6 ? 0 : 1 - 0.05 * n, perc: 1, counter: on(3), sparkle: on(5) }; },
  play(h, s, t, p) {
    const { bar, chord: c, step } = p, n = asleep(p), v = rnd(0.92, 1.07), root = c.bass < 33 ? c.bass + 12 : c.bass, notes = spread(c, 52, 5);
    // One breath, in for a bar and out for a bar.
    if (n > 6) { if (s === 0 && bar % 2 === 0) h.air('perc', 1, 'surf', t, 0.34, 0.92); if (s === 0 && bar % 4 === 0) h.tine('perc', 1, 'bowl', notes[1], t, 0.24); return; }
    // The kettle: a lid that dances, and a hum through the spout.
    if (n < 1) { if (s === 3 || s === 5 || s === 4 && bar % 2) h.tine('echo', 2, 'desk', spread(c, 81, 2)[s % 2], late(t), 0.085 * v, 0.25); if (s === 0 && bar % 4 === 2) h.wind('echo', 2, 'whistle', spread(c, 74, 1)[0], t, step * 7, 0.2); }
    // The cat: to and fro on four soft feet.
    if (n < 2 && s % 2 === 0) h.tine('pluck', bar % 4 < 2 ? 0 : 2, 'pizz', notes[bar % 2 ? 3 - (s >> 1) : 1 + (s >> 1)], late(t), (s ? 0.28 : 0.36) * v);
    // The clock.
    if (n < 3 && s % 2 === 0) h.air('perc', s % 4 ? 2 : 0, 'tick', t, (s ? 0.17 : 0.24) * v, (bar * 3 + (s >> 1)) % 2 ? 0.72 : 0.94);
    // The portrait: a bass that has sat still for a hundred years.
    for (const [at, m, len] of CLEAR[bar]) if (at === s) h.wind('counter', 0, 'clarinet', m, t, len * step * 0.92, 0.85);
    // The stove.
    if (n < 5) { if (s === 0) h.tine('bass', 1, 'bass', root, t, 0.5, step * 4.6); if ((s * 5 + bar * 7) % 13 === 1) for (const j of [0, 0.07, 0.11]) h.air('bass', 1, 'tick', t + j, 0.1 * v, 1.5 - 3 * j); }
    // The lamp.
    if ((s * 5 + bar * 3) % 11 < 1) h.tine('sparkle', s % 2 ? 0 : 2, 'glass', spread(c, 81, 4)[(s + bar) % 4], late(t), 0.26 * v);
    // The house, which knows the tune.
    for (const [at, m, len] of TUNE[bar]) if (at === s) { h.tine('melody', 1, 'felt', m, late(t), (s === 0 ? 0.62 : 0.52) * v); h.tine('melody', 1, 'box', m + 12, late(t), 0.18 * v); if (len > 3) h.tine('melody', 0, 'bowl', m, late(t), 0.2 * v); }
  },
};
/** Two notes that sink together, a little lower for each of the seven. */
const SINK: readonly (readonly [number, number])[] = [[81, 78], [78, 74], [76, 74], [74, 69], [71, 69], [69, 66], [66, 62]];
/** The house as it is now, once the ear has seen it: whoever sleeps last has just nodded off. */
let seen: State | null = null;
function nod(k: Kit, t: number, n: number) {
  const i = Math.max(0, Math.min(6, n)), [a, b] = SINK[i], at = k.grid(t); k.note('felt', a, at, 0.36, 1.5); k.note('bowl', a, at, 0.2, 1.5); k.note('felt', b, at + 0.34, 0.34); k.note('bowl', b, at + 0.34, 0.22);
  switch (i) {
    case 0: k.whoosh(2600, 1200, 300, t, 0.9, 0.14, 0.9); for (let j = 0; j < 4; j++) k.note('desk', 86, t + 0.07 * j + 0.03 * j * j, 0.09 * 0.7 ** j, 0.2); return;
    case 1: for (let j = 0; j < 16; j++) k.air('soft', t + 0.1 + j * 0.062, 0.04 * Math.sin(Math.PI * (j + 1) / 17), 0.42 + 0.004 * j); k.tone(38, 36, t + 0.1, 0.3, 1.1, 0.1, 'triangle', 420); return;
    case 2: [0, 0.34, 0.8, 1.5].forEach((d, j) => k.air('tick', t + d, 0.24 - 0.045 * j, 0.9 - 0.08 * j)); return;
    case 3: k.sing([[0, 45, 320, 780, 0], [0.3, 47, 420, 900, 0.7], [0.62, 46, 400, 860, 0.5], [0.8, 43, 300, 700, 0], [1.05, 38, 280, 680, 0.35], [1.5, 38, 260, 640, 0]], t, 1.1, 0.16); return;
    case 4: k.note('wood', 45, t, 0.3, 0.5); k.air('tick', t + 0.02, 0.2, 0.5); k.whoosh(420, 260, 120, t + 0.1, 0.8, 0.2, 0.6); for (let j = 0; j < 4; j++) k.air('tick', t + 0.3 + 0.2 * j + rnd(0, 0.06), 0.09 - 0.018 * j, 1.5 - 0.1 * j); return;
    case 5: k.whoosh(1700, 900, 260, t + 0.1, 0.5, 0.16, 0.6); [86, 81, 78, 74].forEach((m, j) => k.note('glass', m, t + 0.05 + j * 0.13, 0.2 - 0.04 * j, 1.2)); return;
    default: // All its beams, one after the other, and then a sigh that can be felt in the floor.
      k.hush(0.35, 2.4, t); for (let j = 0; j < 5; j++) k.note('wood', 50 - 3 * j, t + 0.12 * j + 0.03 * j * j, 0.26 - 0.03 * j, 0.5); k.sing([[0, 33, 300, 720, 0], [0.6, 40, 460, 900, 0.8], [1.1, 40, 480, 900, 0.9], [2.2, 33, 320, 720, 0.4], [3, 30, 260, 640, 0]], t + 0.4, 1.3, 0.4); k.drum(38, t + 0.9, 0.26, 0.7);
  }
}
function effect(k: Kit, type: string, t: number, n: number): boolean {
  switch (type) {
    case 'nod-off': nod(k, t, (seen?.house?.drowsy?.asleep || n + 1) - 1); return true;
    case 'stir-up': // Hm? What?
      k.air('brush', t, 0.2, 0.9); k.note('pizz', 62, t, 0.4, 0.3); k.note('pizz', 71, t + 0.08, 0.42, 0.3); k.tone(62, 69, t + 0.02, 0.02, 0.16, 0.08, 'triangle', 1400); for (let j = 0; j < 3; j++) k.air('tick', t + 0.12 + j * 0.05, 0.14 - 0.03 * j, 1 + 0.1 * j); return true;
    case 'gift': // On tiptoe.
      [50, 57, 62, 66, 69, 74].forEach((m, j) => { k.note('felt', m, t + j * 0.16, 0.3); k.note('bowl', m + 12, t + 0.05 + j * 0.16, 0.12, 2); }); for (const m of [50, 57, 62]) k.tone(m, m, t + 0.2, 0.7, 2.8, 0.05, 'triangle', 800); return true;
  }
  return false;
}
/** Tells the score how many sleep. */
const ear = (): Ear => (s, _t, _x, _y, to) => { seen = s; to.cue(s.house?.drowsy?.asleep ?? 0); };
export const DROWSY: Land = { score, ear, effect, sounds: [...SINK.flatMap(([a, b]) => [a, b]).flatMap(m => [['felt', m + UP], ['bowl', m + UP]] as const), ['desk', 86 + UP], ['wood', 45 + UP], ['wood', 50 + UP], ['wood', 39 + UP], ['pizz', 62 + UP], ['pizz', 71 + UP], ['surf']] };

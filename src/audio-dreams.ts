/**
 * Music and sounds of the house `dreams`. "Next, Please": the board's waltz (audio-paper.ts) sits on a long bench and waits, in the same key and at the same pace.
 * Waiting: a clock, two plucked strings and a clarinet that says the same note three times and sits down again.
 * As soon as a dream is up, the room has a tune, one for all of them, and each dream sings it in its own way over the same eight bars, so it may begin and end anywhere:
 *   0  a bath with oars      a whistle, a lute, two strokes of water to a bar
 *   1  a house that swims    a reed pipe and wooden bars: everything on its shelves rattles along
 *   2  a whale in a hat      a horn, very low and in no hurry, and the light far above
 * `cue`: 0 waiting, otherwise the dream that is up and one more. Its events: `ring` `dream` (`i`: which) `aboard`. `gift` and `leave` are common to all houses.
 */
import type { Ear } from './audio';
import type { Land } from './audio-land';
import type { Kit } from './audio-noon-fx';
import type { Mood, Score } from './audio-pieces';
import { PAPER_STEP, PAPER_UP } from './audio-paper';
import { chord, line, penta, spread, tune, type Chord } from './audio-score';

const UP = PAPER_UP, rnd = (a: number, b: number) => a + Math.random() * (b - a), late = (t: number) => t + rnd(0, 0.009);
const H: Record<string, Chord> = { D: chord('D2', 'D F# A'), G: chord('G1', 'G B D'), 'D/F#': chord('F#1', 'D F# A'), Bm: chord('B1', 'B D F#'), Em: chord('E2', 'E G B D'), A7: chord('A1', 'A C# E G') };
/** The dreams' tune, 8 bars. */
const DREAM = tune(`A4:3 D5:2 E5:1 | F#5:3 D5:3 | G5:2 F#5:1 E5:3 | A4:5 -:1 | A4:3 D5:2 F#5:1 | B5:3 G5:3 | F#5:2 E5:1 C#5:3 | D5:5 -:1`, 6, UP);
/** What the clarinet says while nobody is called. */
const WAIT = tune(`F#4:2 F#4:2 F#4:2 | D4:3 -:3 | G4:2 G4:2 G4:1 A4:1 | E4:3 -:3 | F#4:2 F#4:2 A4:2 | B4:2 G4:3 -:1 | E4:2 E4:2 G4:1 E4:1 | D4:3 -:3`, 6, UP);
const upNow = (p: Pick<Mood, 'cue'>) => Math.max(0, Math.min(3, p.cue ?? 0));

const score: Score = {
  bars: 8, steps: 6, step: PAPER_STEP, beat: 2, key: UP, trim: 1.1, melody: DREAM, counter: WAIT,
  dusk: line('D Bm Em A7 D/F# G A7 D', H, UP),
  mix: { pad: [0.5, 0.8], pluck: [0.56, 0.5], echo: [0.42, 0.5], bass: [0.46, 0], melody: [0.68, 0.15], perc: [0.5, 0.5], counter: [0.5, 0.2], sparkle: [0.36, 0.8] },
  pad: { low: 54, count: 4, attack: 0.7, release: 1.2, level: 0.1 },
  // A dream is a large place; the bench is not.
  live: { room: p => (upNow(p) ? 1 : 0.4), moods: [0, 1, 2, 3].map(cue => ({ cue })), slow: 0.35 },
  pace: p => [1, 0.86, 0.8, 1.06][upNow(p)],
  levels(p) { const k = upNow(p) ? 1 : 0; return { pad: 0.35 + 0.45 * k, pluck: 1.25 - 0.35 * k, echo: 0.9 * k, bass: 0.85, melody: 0.92 * k, perc: 1.1 - 0.2 * k, counter: 1.5 * (1 - k), sparkle: k }; },
  // The two voices are never heard together.
  harmony: () => score.dusk,
  play(h, s, t, p) {
    const { bar, chord: c, step } = p, who = upNow(p), v = rnd(0.92, 1.07), root = c.bass < 33 ? c.bass + 12 : c.bass, fifth = c.pcs.indexOf((root + 7) % 12) >= 0 ? root + 7 : root + 12, notes = spread(c, 55, 6);
    if (!who) { // The bench.
      if (s % 2 === 0) h.air('perc', s % 4 ? 2 : 0, 'tick', t, (s ? 0.16 : 0.24) * v, (bar * 3 + (s >> 1)) % 2 ? 0.74 : 0.96); if (s === 0) h.tine('bass', 1, 'pizz', root + 12, t, 0.5 * v); if ((s === 2 || s === 4) && !(bar % 4 === 3 && s === 4)) for (const j of [0, 1]) h.tine('pluck', s === 2 ? 0 : 2, 'pizz', notes[j + (s === 4 ? 1 : 0)], late(t), 0.26 * v);
      for (const [at, m, len] of WAIT[bar]) if (at === s) { h.wind('counter', 1, 'clarinet', m, t, len * step * 0.74, 0.62); if (len === 3) h.tine('counter', 0, 'pizz', m - 12, t, 0.3); }
      if (bar === 7 && s === 4) h.air('perc', 1, 'soft', t, 0.12, 0.8); return; // somebody shifts on the bench
    }
    if (s === 0) h.tine('bass', 1, 'bass', root, t, 0.58, step * 3.2); if (s === 3) h.tine('bass', 1, 'bass', fifth, t, 0.36, step * 2.2);
    for (const [at, m, len] of DREAM[bar]) if (at === s) {
      const dur = len * step * 0.94; if (who === 1) { h.wind('melody', 1, 'whistle', m, t, dur, 0.85 * v); h.tine('melody', 0, 'lute', m - 12, late(t), 0.3 * v); } else if (who === 2) { h.wind('melody', 1, 'pipe', m - 12, t, dur * 0.85, 0.95 * v); h.tine('melody', 2, 'marimba', m, late(t), 0.42 * v); } else { h.wind('melody', 1, 'horn', m - 24, t, dur, 1.15 * v); h.tine('melody', 2, 'bowl', m, late(t), 0.4 * v); }
    }
    if (who === 1) { h.tine('pluck', (s % 3) as 0 | 1 | 2, 'lute', notes[[0, 2, 3, 1, 4, 3][s]], late(t), (s % 3 ? 0.26 : 0.38) * v, step * 2.4); if (s === 1 || s === 4) { h.air('perc', s === 1 ? 0 : 2, 'brush', t, 0.24 * v, 0.7); h.air('perc', s === 1 ? 0 : 2, 'drop', t + 0.14, 0.17 * v, s === 1 ? 0.8 : 1); } }
    else if (who === 2) { if (s % 3) h.tine('pluck', s < 3 ? 0 : 2, 'marimba', notes[s % 3 + (s > 3 ? 1 : 0)], late(t), 0.32 * v); if (s % 3 === 0) h.tine('perc', 1, 'wood', root + 12, t, 0.34 * v, 0.4); h.tine('echo', s % 2 ? 0 : 2, 'desk', spread(c, 81, 3)[(s + bar) % 3], late(t), (s % 3 ? 0.05 : 0.09) * v, 0.2); if (s === 5) h.air('perc', 0, 'tick', t, 0.16 * v, 0.7); }
    else { if (s % 2 === 0) h.tine('pluck', s % 4 ? 2 : 0, 'harp', notes[[0, 2, 4][s >> 1]], late(t), 0.34 * v); if (s === 0 && bar % 2 === 0) h.air('perc', bar % 4 ? 2 : 0, 'surf', t, 0.4, 0.95); if (s === 0) h.wind('echo', 0, 'strings', notes[1 + bar % 2], t, step * 5.8, 0.5); }
    if ((s * 5 + bar * 3) % 7 < 1) h.tine('sparkle', s % 2 ? 0 : 2, 'glass', spread(c, 81, 4)[(s + bar) % 4], late(t), 0.24 * v);
  },
};
function effect(k: Kit, type: string, t: number, _n: number, _far: number, i: number): boolean {
  switch (type) {
    case 'ring': // The bell on the counter, and everybody on the bench looks up.
      k.note('desk', 81, t, 0.32); k.note('desk', 81, t + 0.13, 0.14); k.note('box', 81, t, 0.16); k.note('bell', 69, t, 0.14, 1.6); for (let j = 0; j < 4; j++) k.air('soft', t + 0.16 + j * 0.06, 0.035, 0.8 + 0.1 * j); return true;
    case 'dream': { // It gets up: the floor is not quite a floor any more.
      k.hush(0.6, 0.8, t); k.whoosh(240, 1500, 700, t, 1.1, 0.24, 0.6); const at = k.grid(t + 0.2, 2);
      if (i === 0) { k.drop(74, t + 0.1, 0.34); k.drop(78, t + 0.26, 0.28); k.drop(69, t + 0.4, 0.3); k.note('bell', 57, t, 0.24, 1.6); k.whoosh(700, 1900, 420, t + 0.1, 0.6, 0.2, 0.6); }
      else if (i === 1) { for (let j = 0; j < 6; j++) { k.note('wood', 45 + 3 * (j % 3), t + j * 0.09, 0.3, 0.4); k.note('desk', [81, 86, 78][j % 3], t + 0.04 + j * 0.09, 0.08, 0.2); } k.tone(38, 45, t, 0.2, 0.9, 0.1, 'sawtooth', 300); }
      else { k.sing([[0, 33, 300, 700, 0], [0.4, 40, 380, 800, 0.8], [0.9, 47, 520, 900, 1], [1.5, 45, 440, 860, 0.6], [2, 38, 300, 700, 0]], t, 0.6, 0.4); k.whoosh(300, 900, 260, t + 0.2, 1.6, 0.26, 0.5); }
      [62, 69, 74, 76, 78].forEach((m, j) => { k.note('harp', m, at + j * 0.09, 0.32); k.note('glass', m + 12, at + 0.03 + j * 0.09, 0.1); }); return true;
    }
    case 'aboard': // Sat down on something soft that floats.
      k.drum(45, t, 0.24, 0.85, 0.3); k.air('soft', t, 0.08, 0.6); k.tone(57, 50, t, 0.02, 0.3, 0.12, 'sine', 700); k.note('kalimba', penta(-2), t + 0.05, 0.3); k.note('kalimba', penta(0), t + 0.15, 0.28); return true;
  }
  return false;
}
/** Tells the score which dream is up. */
const ear = (): Ear => (s, _t, _x, _y, to) => to.cue((s.house?.dreams?.up ?? -1) + 1);
export const DREAMS: Land = { score, ear, effect, sounds: [['drop'], ['surf'], ['desk', 81 + UP], ['desk', 86 + UP], ['bell', 69 + UP], ['bell', 57 + UP], ...[45, 48, 51].map(m => ['wood', m + UP] as const), ...[62, 69, 74, 76, 78].map(m => ['harp', m + UP] as const)] };

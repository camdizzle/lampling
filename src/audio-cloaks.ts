/**
 * "Back Soon": an original piece written for this game. A slow waltz for a cellar full of coats, B minor and D, 16 bars of 2.2 s, and at first hardly there: a double bass that takes one step in every bar and waits.
 *   A (0-7)   somebody hums while he waits. The tune always begins on the second beat, as if it had only just thought of it
 *   B (8-15)  D major: how it was when they were still being fetched
 * Every flower that is awake lets one more in: felt piano, then plucked strings, the humming, a box with glass in it, strings, and at the end all of them under one coat.
 * In front of the small room (`cue` 100 more) the humming is near, whoever is awake, and the rest makes way for it.
 */
import type { Ear } from './audio';
import { BUTTONBY, buttonbyEar } from './audio-buttonby';
import type { Land } from './audio-land';
import type { Kit } from './audio-noon-fx';
import type { Levels, Mood, Score } from './audio-pieces';
import { chord, line, spread, tune, type Chord } from './audio-score';
import type { TineName } from './audio-synth';
import { SMALL } from './levels/cloaks';

const rnd = (a: number, b: number) => a + Math.random() * (b - a), late = (t: number) => t + rnd(0, 0.012);
const H: Record<string, Chord> = { Bm: chord('B1', 'B D F#'), Bm7: chord('B1', 'B D F# A'), G: chord('G1', 'G B D'), Gj: chord('G1', 'G B D F#'), Em: chord('E2', 'E G B'), Em7: chord('E2', 'E G B D'), 'F#7': chord('F#1', 'F# A# C# E'), D: chord('D2', 'D F# A'), A: chord('A1', 'A C# E'), 'A/C#': chord('C#2', 'A C# E'), D6: chord('D2', 'D F# A B') };
const TUNE = tune(`-:2 F#4:1 B4:1 C#5:1 D5:1 | C#5:2 B4:4 | -:2 G4:1 B4:1 D5:1 E5:1 | D5:2 B4:4 | -:2 E4:1 G4:1 B4:1 E5:1 | D5:2 C#5:1 B4:1 G4:2 | -:2 F#4:1 A#4:1 C#5:1 E5:1 | D5:2 B4:4
  | -:2 A4:1 D5:1 E5:1 F#5:1 | E5:2 C#5:2 A4:2 | -:2 G4:1 D5:1 E5:1 F#5:1 | G5:2 F#5:1 E5:1 D5:2 | -:2 B4:1 E5:1 F#5:1 G5:1 | F#5:2 D5:2 B4:2 | -:2 C#5:1 E5:1 D5:1 C#5:1 | B4:4 -:2`, 6);
const UNDER = tune(`B3:6 | F#3:4 G3:2 | G3:6 | B3:4 A3:2 | G3:6 | E3:4 G3:2 | F#3:6 | F#3:4 D3:2 | A3:6 | A3:4 G3:2 | G3:6 | B3:4 A3:2 | G3:6 | A3:4 B3:2 | A#3:6 | B3:4 F#3:2`, 6);
const DUSK = line('Bm Bm7 G G Em Em7 F#7 Bm  D A/C# Gj G Em Bm F#7 Bm', H), DAWN = line('D6 Bm7 Gj G Em7 A F#7 D  D A/C# Gj G Em7 Bm7 F#7 D6', H);
const flowers = (p: Mood) => (p.dawn > 0 ? 9 : (p.cue ?? 0) % 100), near = (p: Mood) => (p.dawn > 0 ? false : (p.cue ?? 0) >= 100), part = (n: number, a: number) => Math.max(0, Math.min(1, (n - a + 1) / 2));
const score: Score = {
  bars: 16, steps: 6, step: 0.365, beat: 2, key: 0, trim: 1.1, melody: TUNE, counter: UNDER, dusk: DUSK, dawn: DAWN,
  mix: { pad: [0.5, 0.85], pluck: [0.5, 0.6], echo: [0.46, 0.8], bass: [0.6, 0.12], melody: [0.72, 0.4], perc: [0.4, 0.6], counter: [0.62, 0.45], sparkle: [0.3, 0.85] },
  pad: { low: 50, count: 3, attack: 1.2, release: 1.8, level: 0.075 }, live: { room: () => 0.9, slow: 1.6, moods: [0, 1, 3, 5, 7, 9, 107].map(cue => ({ cue })) },
  levels(p): Levels { const n = flowers(p), by = near(p); return { pad: 0.34 + 0.04 * n, pluck: (by ? 0.3 : 0.9) * part(n, 2), echo: part(n, 4) * (by ? 0.4 : 1), bass: 0.9, melody: by ? 0.4 : 0.42 + 0.5 * part(n, 1), perc: 0.6 + 0.03 * n, counter: by ? 1 : 0.9 * part(n, 3), sparkle: Math.max(p.dawn, 0.9 * part(n, 6)) }; },
  play(h, s, t, p) {
    const { bar, chord: c, step, on } = p, n = flowers(p), by = near(p), low = c.bass < 30 ? c.bass + 12 : c.bass, row = spread(c, 54, 5);
    // One string, and time to listen to it. Every other bar he shifts his weight.
    if (on.bass > 0.01) { if (s === 0) { h.tine('bass', 1, 'bass', low, t, 0.6, step * 5); h.tine('bass', 1, 'felt', low + 12, t, 0.12); } if (s === 4 && bar % 2) h.tine('bass', 1, 'bass', c.pcs.includes((low + 7) % 12) ? low + 7 : low + 12, late(t), 0.34, step * 2.2); }
    if (on.melody > 0.01) for (const [at, m, len] of TUNE[bar]) if (at === s) { const v = rnd(0.9, 1.05) * (at === 2 ? 0.86 : 1); h.tine('melody', 1, 'felt', m, late(t), 0.5 * v); if (n > 1 && len > 1) h.tine('melody', 0, 'felt', m - 12, late(t) + 0.02, 0.18 * v); }
    if (on.pluck > 0.01 && (s === 2 || s === 4)) for (const j of [0, 1]) h.tine('pluck', j ? 2 : 0, 'pizz', row[j + (s === 4 ? 2 : 1)], late(t) + j * 0.01, 0.3 * rnd(0.88, 1.08));
    // The humming.
    if (on.counter > 0.01) { for (const [at, m, len] of TUNE[bar]) if (at === s) { h.wind('counter', by ? 2 : 1, 'clarinet', m - 12, late(t), step * len * 0.92, by ? 0.72 : 0.42); if (by) h.wind('counter', 1, 'alto', m - 24 < 45 ? m - 12 : m - 24, late(t) + 0.02, step * len * 0.9, 0.24); } for (const [at, m, len] of UNDER[bar]) if (at === s && n > 5) h.wind('counter', 0, 'strings', m, t, step * len * 0.96, 0.34); }
    if (on.echo > 0.02) for (const [at, m, len] of TUNE[(bar + 15) % 16]) if (at === s && len > 1 && c.pcs.includes(m % 12)) h.tine('echo', bar % 2 ? 0 : 2, 'box', m + 12, late(t) + 0.03, 0.26);
    // Hangers that touch, very far in; and now and then a clock that has all the time in the world.
    if (on.perc > 0.01) { if (s === 0) h.air('perc', bar % 2 ? 0 : 2, 'brush', t, 0.1, 0.55); if ((bar * 7 + s * 5) % 23 === 4) { h.tine('perc', bar % 2 ? 0 : 2, 'desk', 86 + (bar % 4) * 2, late(t), 0.05); h.tine('perc', bar % 2 ? 0 : 2, 'desk', 91, late(t) + 0.13, 0.03); } if (n > 4 && s % 2 === 0) h.air('perc', 1, 'brush', late(t), 0.08, 0.45); }
    if (on.sparkle > 0.01 && (s * 5 + bar * 3) % 9 < 2) h.tine('sparkle', s % 2 ? 0 : 2, 'glass', spread(c, 74, 4)[(s + bar) % 4], late(t), 0.2 * rnd(0.7, 1));
  },
};
function effect(k: Kit, type: string, t: number, n: number, far: number): boolean {
  const v = 1 - 0.6 * far;
  switch (type) {
    case 'door': // The scarf slips off, the latch lifts, and an old wardrobe opens. The one of the sea answers with glass.
      if (n) { k.air('brush', t, 0.3 * v, 0.6); k.whoosh(260, 620, 300, t, 0.5, 0.2 * v, 0.8); k.note('desk', 74, t + 0.12, 0.14 * v, 0.3); k.tone(45, 50, t + 0.2, 0.06, 0.42, 0.045 * v, 'sawtooth', 620); k.tone(50, 57, t + 0.6, 0.06, 0.3, 0.035 * v, 'sawtooth', 760); [62, 66, 69].forEach((m, j) => k.note('kalimba', m, t + 0.5 + j * 0.1, 0.24 * v, 1)); } else { k.drum(43, t, 0.3 * v, 0.9, 0.35); k.note('wood', 45, t, 0.22 * v, 0.4); } return true;
    case 'rustle': k.air('brush', t, 0.07 * v, 0.5 + 0.1 * (n % 3)); k.whoosh(200, 420, 240, t, 0.5, 0.07 * v, 0.7); return true;
    case 'hanger': k.note('desk', [86, 90, 93, 88][n & 3], t, 0.06 * v, 0.5); k.note('desk', [93, 86, 88, 95][n & 3], t + 0.09, 0.035 * v, 0.4); return true;
  }
  return false;
}
/** He brushes past cloth, and hangers touch behind him. */
function ear(): Ear {
  let gone = 0, px = 0, count = 0;
  return (s, _t, x, _y, to) => { const by = x > SMALL.x0 - 14 && x < SMALL.x1 + 1 && !s.noon?.hands?.got; to.cue(s.blooms.filter(Boolean).length + (by ? 100 : 0)); gone += Math.min(1, Math.abs(x - px)); px = x; if (gone > 6.4 && x > 13) { gone = 0; count++; to.sound((count % 3 ? 'rustle' : 'hanger') as never, count, x + (count % 2 ? 2 : -2)); } };
}
const NOTES: [TineName, number, number][] = [['felt', 42, 79], ['bass', 31, 50], ['pizz', 54, 78], ['box', 66, 92], ['glass', 74, 92], ['desk', 74, 95], ['kalimba', 57, 78]];
/** Old Buttonby lives at the end of this place, and is heard here. */
const heard = (): Ear => { const place = ear(), his = buttonbyEar(); return (...q) => { place(...q); his(...q); }; };
export const CLOAKS: Land = { score, ear: heard, effect: (k, type, t, n, far, i) => effect(k, type, t, n, far) || BUTTONBY.effect!(k, type, t, n, far, i), sounds: [...BUTTONBY.sounds, ['soft'], ['brush'], ['tick'], ['drum', 43], ['wood', 45], ...NOTES.flatMap(([n, a, b]) => Array.from({ length: Math.floor((b - a) / 3) + 1 }, (_, i) => [n, a + i * 3] as const))] };

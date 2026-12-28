/** The Staring Field. E flat, 4/4, a proud slow oom-pah: a village band that plays for a crowd with one thought.
 * By day it has a drum, a low brass and a tune of one single note, looked at from every chord. Each flower adds players: first the little reeds underneath, then the horn that knows the whole tune, then bells on top; night, wherever he stands in it, brings strings and glass. When faces turn round to him, the whole band stops for a beat to look as well.
 *   A  (0-7)    a fall of a fifth that leans up a step, and marches on
 *   B  (8-15)   chests out, over B minor
 *   C  (16-23)  the trio: they have forgotten the sun for a moment
 *   A' (24-31)  again, and home
 * Its events: `gaze` `tip`; `turn`, the great one gets up, comes from the ear. */
import type { Ear } from './audio';
import type { Land } from './audio-land';
import type { Score } from './audio-pieces';
import { chord, line, midi, spread, tune, type Chord } from './audio-score';

const UP = 1, rnd = (a: number, b: number) => a + Math.random() * (b - a), late = (t: number) => t + rnd(0, 0.009);
const ease = (a: number, b: number, x: number) => { const u = Math.max(0, Math.min(1, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
const H: Record<string, Chord> = {
  D: chord('D2', 'D F# A'), G: chord('G1', 'G B D A'), Bm: chord('B1', 'B D F# A'), Em: chord('E2', 'E G B D'), 'F#m': chord('F#1', 'F# A C# E'), A: chord('A1', 'A C# E'), A7: chord('A1', 'A C# E G'),
  'D/F#': chord('F#1', 'D F# A'), 'A/C#': chord('C#2', 'A C# E G'), 'E/G#': chord('G#1', 'E G# B D'), D7: chord('D2', 'D F# A C'),
};
const theTune = tune(`A5:4 D5:2 E5:2 | F#5:4 D5:4 | G5:3 A5:1 B5:4 | G5:3 F#5:1 E5:4 | A5:4 D5:2 E5:2 | D5:4 B5:4 | G5:2 F#5:2 E5:2 C#5:2 | D5:6 -:2
  | F#5:3 F#5:1 B5:4 | A5:3 F#5:1 C#5:4 | D5:3 G5:1 B5:4 | A5:4 F#5:4 | G5:3 G5:1 E5:4 | E5:2 B5:2 G#5:4 | A5:3 B5:1 C#6:4 | A5:6 -:2
  | -:2 B5:4 A5:2 | D5:4 G5:4 | -:2 A5:4 F#5:2 | D5:8 | -:2 G5:4 F#5:2 | B4:4 E5:4 | C#5:4 E5:2 G5:2 | F#5:6 -:2
  | A5:4 D5:2 E5:2 | F#5:4 A5:4 | B5:3 A5:1 G5:2 D5:2 | C#5:4 E5:4 | F#5:4 B5:2 A5:2 | G5:4 E5:4 | A5:2 G5:2 E5:2 C#5:2 | D5:6 -:2`, 8, UP);
const under = tune(`F#4:4 A4:4 | D4:4 F#4:4 | D4:8 | E4:4 C#4:4 | F#4:4 A4:4 | D4:4 F#4:4 | B3:4 C#4:4 | A3:8
  | D4:4 F#4:4 | C#4:4 A4:4 | G4:8 | D4:8 | B3:4 E4:4 | D4:4 E4:4 | E4:8 | C#4:4 G4:4
  | G4:8 | B3:8 | F#4:8 | A3:4 C4:4 | B3:8 | G4:8 | E4:8 | D4:8
  | F#4:4 A4:4 | D4:4 F#4:4 | G4:8 | E4:4 G4:4 | D4:8 | E4:4 B3:4 | C#4:4 E4:4 | F#4:8`, 8, UP);
/** How the one note is said, two bars long: patient, then sure of itself. */
const SAID: readonly (readonly [step: number, long: number])[][] = [[[0, 4], [4, 4]], [[0, 4], [4, 2], [6, 1], [7, 1]]], ONE = midi('A5') + UP;
/** The one thought, bent as little as the chord allows. */
const thought = (c: Chord) => { for (const d of [0, -1, 1, -2, 2]) if (c.pcs.indexOf((ONE + d) % 12) >= 0) return ONE + d; return ONE; };
const low = (c: Chord) => (c.bass < 33 ? c.bass + 12 : c.bass), fifth = (c: Chord, m: number) => (c.pcs.indexOf((m + 7) % 12) >= 0 ? (m + 7 > 47 ? m - 5 : m + 7) : m);
const nightOf = (p: { progress: number; dawn: number }) => ease(0.05, 0.6, Math.max(p.progress, p.dawn));

const score: Score = {
  bars: 32, steps: 8, step: 0.31, beat: 2, key: UP, trim: 0.95, melody: theTune, counter: under,
  dusk: line('D D G A D Bm A7 D  Bm F#m G D/F# Em E/G# A A7  G G D/F# D7 Em Em A7 D  D D/F# G A7 Bm Em A7 D', H, UP),
  mix: { pad: [0.5, 0.8], pluck: [0.62, 0.55], echo: [0.6, 0.35], bass: [0.6, 0], melody: [0.86, 0.2], perc: [0.6, 0.35], counter: [0.46, 0.35], sparkle: [0.42, 0.8] },
  pad: { low: 55, count: 4, attack: 0.5, release: 0.9, level: 0.1 },
  live: { room: p => 0.24 + 0.76 * nightOf(p), moods: [{}, { cue: 1 }, { cue: 2, progress: 1 }, { cue: 4, progress: 1 }] },
  levels(p) { const n = nightOf(p), k = p.dawn > 0.5 ? 4 : p.cue ?? 0; return { pad: 0.9 * n, pluck: 0.72 + 0.1 * n, echo: k >= 2 ? 0.75 + 0.25 * n : 0.8 * n, bass: 0.7 + 0.15 * n, melody: k >= 2 ? 0.5 - 0.2 * n : 0.8 - 0.45 * n, perc: 0.72, counter: k >= 1 ? 0.7 + 0.3 * n : 0, sparkle: k >= 3 ? 0.55 + 0.45 * n : 0.7 * n }; },
  play(h, s, t, { bar, pass, chord: c, step, on, cue = 0, dawn }) {
    const trio = bar >= 16 && bar < 24, root = low(c), k = dawn > 0.5 ? 4 : cue, v = rnd(0.93, 1.05), notes = spread(c, 57, 4);
    // Oom.
    if (s === 0 || s === 4) { const m = s ? fifth(c, root) : root; h.wind('bass', 1, 'horn', m, t, step * (trio ? 3 : 1.7), 0.62 * v); h.tine('bass', 1, 'bass', m, t, (s ? 0.5 : 0.62) * v, step * 2.2); h.hit('perc', 1, 38, t, (s ? 0.26 : 0.46) * v); }
    if (bar % 8 === 7 && s > 4) h.tine('bass', 1, 'bass', root + [0, 0, 0, 0, 0, 0, 2, 4][s], t, 0.4 * v, step); // a step up into the next line
    // Pah: three of them, never quite together.
    if (s === 2 || s === 6) { notes.slice(0, 3).forEach((m, i) => h.tine('pluck', i as 0 | 1 | 2, trio ? 'pizz' : 'bow', m, late(t) + i * 0.006, (s === 2 ? 0.4 : 0.34) * v, step * 0.9)); h.air('perc', 2, 'brush', t + 0.004, 0.4 * v, 1.05); }
    if (s % 2 && k >= 1) h.air('perc', 0, 'shaker', t, (s === 7 ? 0.24 : 0.13) * v, 0.92);
    if (k >= 3 && (s === 3 || s === 7) && !trio) h.tine('pluck', 2, 'pizz', notes[3], late(t), 0.24 * v);
    // The one thought. Once somebody has remembered the tune, it is only an afterbeat.
    if (on.melody > 0.02 && !trio) for (const [at, long] of SAID[bar % 2]) if (at === s) { const m = thought(c); h.tine('melody', 1, 'zither', m, late(t), (s === 0 ? 0.6 : 0.5) * v); h.tine('melody', 0, 'block', m - 12, late(t), (long > 1 ? 0.42 : 0.3) * v); }
    // The tune: hinted at on glass wherever it is night, whole on the horn from the second flower on.
    for (const [at, m, len] of theTune[bar]) if (at === s) {
      if (k >= 2) { h.wind('echo', 1, trio ? 'clarinet' : 'horn', m - 12, t, len * step * 0.94, 0.95); if (k >= 4 || trio) h.tine('echo', 2, 'kalimba', m, late(t), 0.34 * v); }
      else if (len >= 2) h.tine('echo', 1, 'bowl', m, late(t), 0.44 * v);
    }
    for (const [at, m, len] of under[bar]) if (at === s) h.wind('counter', 0, k >= 4 ? 'strings' : 'clarinet', m, t, len * step * 0.95, 0.85);
    // Bells: two seeds of light in a bar, and all of them at the ends of lines.
    if ((s * 5 + bar * 3 + pass) % 8 < (bar % 4 === 3 ? 3 : 1)) h.tine('sparkle', s % 2 ? 0 : 2, k >= 3 && s % 2 === 0 ? 'box' : 'glass', spread(c, 79, 5)[(s + bar) % 5], late(t), 0.3 * rnd(0.75, 1));
  },
};

/** What each new face adds, in D: the tune's first line, one note to a face. */
const FIRST = [81, 74, 76, 78, 83, 81, 86];
let faces = 0, gazed = -9, tipped = -9;
/** Hands the score the flowers that are awake, and hears the great one get up. */
const ear = (): Ear => { let had = 0; faces = 0; gazed = tipped = -9; return (s, _t, _x, _y, to) => { let n = 0; for (const g of s.glow) if (g > 0) n++; to.cue(n); if (n > had && s.glow[s.glow.length - 1] > 0 && s.woke[s.woke.length - 1] < 0.5) to.sound('turn', 0); if (n < had) faces = 0; had = n; }; };

export const STARE: Land = {
  score, ear,
  sounds: [...FIRST.flatMap(m => [['kalimba', m + UP], ['glass', m + UP + 12]] as const), ...[50, 57].map(m => ['pizz', m + UP] as const), ...[69, 74].map(m => ['bowl', m + UP] as const), ['block', 57 + UP], ['drum', 38], ['brush'], ['tick'], ['shaker']],
  effect(k, type, t, n, far) {
    const v = Math.max(0, 1 - 0.55 * far);
    switch (type as string) {
      case 'gaze': {
        // The band stops for one beat. Ten thousand necks, and somewhere among them a very small "oh".
        const twin = t - gazed < 0.4; if (t < gazed) gazed = -9; if (twin) { k.note('bowl', 74, t + 0.62, 0.22 * v); return true; } gazed = t; const at = k.grid(t, 2);
        k.hush(0.02, Math.max(0.3, at - t + 0.56), t); k.whoosh(380, 2300, 700, t, 0.62, 0.42 * v, 0.6); for (let j = 0; j < 9; j++) k.air(j % 3 ? 'tick' : 'brush', t + 0.03 + j * 0.052 + rnd(0, 0.02), (0.2 - 0.014 * j) * v, 0.55 + 0.07 * j);
        for (const [m, d] of [[57, 0], [62, 0.03], [66, 0.055]]) k.sing([[0, m + 2, 360, 800, 0], [0.12, m + 4, 520, 950, 0.8], [0.34, m, 440, 860, 0.5], [0.62, m, 340, 760, 0]], at + d, 0.7, 0.11 * v);
        k.note('bowl', 69, at + 0.02, 0.34 * v, 1.4); return true;
      }
      case 'tip': {
        // A stalk gives and comes back; each new face has the next note of the tune.
        if (t >= tipped && t - tipped < 0.12) return true; tipped = t; const m = FIRST[(n ? faces++ : Math.max(0, faces - 1)) % FIRST.length];
        k.tone(n ? 45 : 47, 55, t, 0.012, 0.22, 0.17 * v, 'triangle', 700); k.tone(55, 50, t + 0.17, 0.03, 0.26, 0.09 * v, 'triangle', 600); k.note('pizz', 50, t, 0.4 * v); k.air('brush', t, 0.16 * v, 0.7); k.whoosh(900, 1900, 1000, t, 0.2, 0.09 * v, 0.6);
        if (n) { k.note('kalimba', m, t + 0.05, 0.42 * v, 1.3); k.note('glass', m + 12, t + 0.09, 0.18 * v, 1.3); k.note('bowl', 69, t + 0.05, 0.14 * v); } else k.note('kalimba', m - 12, t + 0.04, 0.16 * v, 0.8); return true;
      }
      case 'turn': {
        // Something very big pulls its nose out of the ground, looks, and lays down its neck: a horn that yawns upwards, earth, then a wide chord.
        const at = k.grid(t + 0.95, 2); k.hush(0.05, at - t + 0.3, t); k.rub(-5, 4, t, 1.1, 1); k.whoosh(90, 700, 240, t, 1.2, 0.6, 0.6); k.drum(38, t, 0.5, 0.75);
        for (let j = 0; j < 12; j++) k.air(j % 3 ? 'tick' : 'brush', t + 0.05 + j * 0.075 + rnd(0, 0.03), 0.26 * (1 - j / 14), 0.4 + 0.03 * j);
        k.sing([[0, 38, 300, 700, 0], [0.3, 42, 420, 850, 0.7], [0.7, 50, 640, 1050, 1], [1.0, 57, 560, 980, 0.9], [1.5, 57, 420, 860, 0.5], [2.1, 50, 320, 720, 0]], t + 0.1, 0.8, 0.42);
        k.drum(38, at, 0.66, 0.8); k.drum(45, at + 0.31, 0.3, 0.8); k.whoosh(420, 240, 120, at, 0.7, 0.4, 0.6); for (const m of [38, 50, 57, 62, 66]) k.tone(m, m, at, 0.12, 2.2, 0.075, 'triangle', 1300);
        [74, 78, 81, 86, 90].forEach((m, j) => { k.note('kalimba', m, at + 0.08 + j * 0.09, 0.26); k.note('glass', m + 12 > 98 ? m : m + 12, at + 0.12 + j * 0.09, 0.14); }); return true;
      }
    }
    return false;
  },
};

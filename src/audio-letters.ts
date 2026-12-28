/**
 * "Yours, Everybody": an original piece written for this game. Somebody writes a letter by night, slowly, in F, 24 bars of 1.68 s; a pen scratches along.
 *   A  (0-7)    the game's rising fifth that leans back a step, as one begins a letter
 *   B  (8-15)   D minor: what one would rather not write, and then does
 *   A' (16-23)  the beginning again, and a greeting
 * It is one voice at a felt piano. **Every letter that is in the air adds a singing voice to it**, from the lowest up: whoever goes on hopping stands in the middle of a choir, whoever stands still hears it thin out until there is only the piano.
 * The flowers bring the rest: a harp that only ever runs upwards, a slow bass, a low answer, paper that rustles in time, glass.
 */
import type { Ear } from './audio';
import type { Land } from './audio-land';
import type { Kit } from './audio-noon-fx';
import type { Levels, Mood, Score } from './audio-pieces';
import { chord, line, spread, tune, type Chord } from './audio-score';
import type { TineName } from './audio-synth';
import { LETTERS_AT } from './levels/letters';

/** Written in D, heard in F. */
const UP = 3, rnd = (a: number, b: number) => a + Math.random() * (b - a), late = (t: number) => t + rnd(0, 0.012);
const H: Record<string, Chord> = { D: chord('D2', 'D F# A'), Bm: chord('B1', 'B D F# A'), G: chord('G1', 'G B D'), A: chord('A1', 'A C# E'), 'F#m': chord('F#1', 'F# A C#'), Em: chord('E2', 'E G B D'), 'D/F#': chord('F#1', 'D F# A'), A7: chord('A1', 'A C# E G'), D6: chord('D2', 'D F# A B'), Gd: chord('G1', 'G B D A'), Dd: chord('D2', 'D F# A E') };
const TUNE = tune(`D5:2 A5:3 G5:1 F#5:2 | D5:2 E5:2 F#5:4 | B4:2 D5:2 G5:3 F#5:1 | E5:6 -:2 | D5:2 A5:3 B5:1 A5:2 | F#5:2 A5:2 C#6:4 | B5:2 A5:1 G5:1 D5:4 | E5:6 -:2
  | F#5:3 E5:1 D5:4 | C#5:2 F#5:2 A5:4 | B5:3 A5:1 G5:4 | F#5:6 -:2 | G5:2 B5:2 E6:4 | D6:2 A5:2 F#5:4 | G5:2 A5:2 B5:2 D6:2 | C#6:6 -:2
  | D5:2 A5:3 G5:1 F#5:2 | D5:2 E5:2 F#5:4 | B4:2 D5:2 G5:3 F#5:1 | E5:6 -:2 | G5:2 B5:3 A5:1 G5:2 | E5:2 G5:2 C#5:4 | D5:8 | -:8`, 8, UP);
/** The one it is written to, much lower, in long notes. */
const LOW = tune(`F#3:4 A3:4 | D3:4 F#3:4 | G3:4 B3:4 | A3:4 C#4:4 | A3:4 F#3:4 | C#4:4 A3:4 | B3:4 D4:4 | C#4:4 A3:4
  | D4:4 B3:4 | A3:4 C#4:4 | B3:4 G3:4 | A3:4 F#3:4 | G3:4 B3:4 | A3:4 D4:4 | B3:4 G3:4 | A3:4 E3:4
  | F#3:4 A3:4 | D3:4 F#3:4 | G3:4 B3:4 | A3:4 C#4:4 | B3:4 G3:4 | A3:4 G3:4 | F#3:8 | A3:4 F#3:4`, 8, UP);
/** `Mood.cue`: ten for each flower awake, and one for each letter in the air, nine at most. */
const flowers = (p: Mood) => (p.dawn > 0 ? 8 : Math.floor((p.cue ?? 0) / 10)), aloft = (p: Mood) => (p.dawn > 0 ? 9 : (p.cue ?? 0) % 10), part = (n: number, a: number) => Math.max(0, Math.min(1, (n - a + 1) / 2));
/** The voices of the choir: how many letters it takes until each comes in, which it is, how high it lies in the chord, where it stands. */
const VOICES = [[1, 'alto', 0, 0], [2, 'rim', 3, 2], [3, 'strings', 1, 1], [4, 'glassy', 4, 0], [6, 'alto', 2, 2], [8, 'rim', 5, 1]] as const;
const score: Score = {
  bars: 24, steps: 8, step: 0.21, beat: 2, key: UP, trim: 1, melody: TUNE, counter: LOW, dusk: line('D Bm G A D F#m G A  Bm F#m G D Em D/F# G A  D Bm G A Em A7 D D', H, UP), dawn: line('Dd Bm Gd A D6 F#m Gd A  Bm F#m Gd D6 Em D/F# Gd A  Dd Bm Gd A Em A7 D6 Dd', H, UP),
  mix: { pad: [0.42, 0.8], pluck: [0.5, 0.7], echo: [0.5, 0.85], bass: [0.44, 0], melody: [0.72, 0.16], perc: [0.5, 0.6], counter: [0.42, 0.3], sparkle: [0.32, 0.9] },
  pad: { low: 55, count: 3, attack: 0.9, release: 1.4, level: 0.06 }, live: { room: () => 0.95, slow: 1.2, moods: [0, 12, 24, 36, 58, 89].map(cue => ({ cue })) },
  levels(p): Levels { const n = flowers(p), a = aloft(p); return { pad: 0.3 + 0.05 * n, pluck: 0.4 + 0.6 * part(n, 1), echo: a ? 0.62 + 0.04 * a : 0, bass: 0.45 + 0.55 * part(n, 2), melody: 0.95, perc: 0.7 + 0.04 * n, counter: 0.95 * part(n, 4), sparkle: Math.max(p.dawn, 0.9 * part(n, 6)) }; },
  play(h, s, t, p) {
    const { bar, chord: c, step, on } = p, n = flowers(p), a = aloft(p), low = c.bass < 31 ? c.bass + 12 : c.bass, fifth = c.pcs.includes((low + 7) % 12) ? low + 7 : low + 12, row = spread(c, 53, 7), middle = bar >= 8 && bar < 16;
    if (on.bass > 0.01) { if (s === 0) h.tine('bass', 1, 'bass', low, t, 0.46, step * 6); if (n > 2 && s === 5) h.tine('bass', 1, 'bass', fifth > 47 ? fifth - 12 : fifth, t, 0.28, step * 2.6); }
    if (on.melody > 0.01) for (const [at, m, len] of TUNE[bar]) if (at === s) { const v = rnd(0.9, 1.05) * (s ? 0.88 : 1), when = late(t); h.tine('melody', 1, 'felt', m, when, 0.62 * v); h.tine('melody', 0, 'felt', m - 12, when + 0.014, 0.17 * v); if (len > 3) h.tine('melody', 2, 'felt', spread(c, 58, 4)[(bar + s) % 4], when + 0.03, 0.15 * v); if (a > 4 && middle) h.wind('melody', 1, 'alto', m, when, len * step * 0.95, 0.34 * v); }
    // The harp only ever goes up.
    if (on.pluck > 0.01) { if (s % 2 === 0 || n > 4) h.tine('pluck', s % 4 < 2 ? 0 : 2, 'harp', row[n > 4 ? Math.min(6, s) : s / 2 + (bar % 2)] + (n > 6 && s === 7 ? 12 : 0), late(t), (n > 4 ? 0.24 : 0.28) * rnd(0.85, 1.1) * (1 - 0.03 * s)); }
    if (on.echo > 0.01 && s % 8 === 0) for (const [from, voice, up, pan] of VOICES) if (a >= from) { const m = spread(c, 58, 6)[up]; h.wind('echo', pan, voice, m, t + 0.03 * up, step * 8.3, voice === 'strings' ? 0.5 : voice === 'alto' ? 0.5 : 0.44); }
    if (on.counter > 0.01) for (const [at, m, len] of LOW[bar]) if (at === s) { h.wind('counter', 1, 'clarinet', m, t, step * len * 0.94, 0.72); h.tine('counter', 1, 'felt', m, t, 0.16); }
    if (on.perc > 0.01) {
      // A pen: two short strokes and a long one, never quite the same, and it stops to think at the end of a line. Then paper, turned over.
      if (bar % 4 < 3 && [0, 1, 3, 6].includes(s) && Math.random() < 0.9) h.air('perc', s < 4 ? 0 : 1, 'brush', late(t), 0.12 * rnd(0.7, 1.15), s === 3 ? 1.5 : 1.9); if (bar % 4 === 3 && s === 4) h.air('perc', 2, 'brush', t, 0.22, 0.6);
      if (n > 3 && s % 4 === 2) h.air('perc', 2, 'shaker', late(t), 0.1 * rnd(0.8, 1.1), 0.9); if (n > 5 && s % 8 === 0) h.hit('perc', 1, 43, t, 0.2);
    }
    if (on.sparkle > 0.01 && (s * 3 + bar * 5) % 8 < 2) h.tine('sparkle', s % 2 ? 0 : 2, 'glass', spread(c, 77, 4)[(s + bar) % 4], late(t), 0.22 * rnd(0.7, 1));
  },
};

const FIVE = (n: number) => 62 + 12 * Math.floor(n / 5) + [0, 2, 4, 7, 9][((n % 5) + 5) % 5];
/** On which letter in a row he is: each sounds a step higher than the one before, and after a pause it begins again below. */
let run = 0, last = -9;
function effect(k: Kit, type: string, t: number, _n: number, far: number): boolean {
  const v = 1 - 0.6 * far;
  switch (type) {
    // Paper takes his weight and springs back; then light runs into it, and it sings its note, which belongs to the chord just now.
    case 'posted': { run = t - last < 4 ? Math.min(run + 1, 9) : 0; last = t; const m = k.tone4(62, Math.min(7, run)); k.air('brush', t, 0.2 * v, 0.8); k.note('glass', m, t + 0.02, 0.2 * v, 1.6); k.note('bowl', m - 12, t, 0.17 * v, 1.8); k.whoosh(300, 1100, 700, t, 0.7, 0.13 * v, 0.7); return true; }
    // It lets go: a flutter, and it is lighter by one lantern.
    case 'letter-gone': for (let j = 0; j < 3; j++) k.air('brush', t + j * 0.05, (0.13 - 0.03 * j) * v, 1.2 + j * 0.2); k.whoosh(500, 1700, 900, t, 0.6, 0.12 * v, 0.7); k.note('glass', k.tone4(74, 2), t + 0.08, 0.07 * v, 1.2); return true;
    // A bird of paper opens, and is off.
    case 'patter': for (let j = 0; j < 7; j++) k.air('brush', t + j * 0.075 + rnd(0, 0.01), (0.17 - 0.02 * j) * v, 1.35 + 0.1 * (j % 2)); k.note('kalimba', FIVE(7), t + 0.03, 0.08 * v, 0.6); return true;
    // When the bell rings everything that still hangs there is posted. The bell itself is left to the others.
    case 'great': for (let j = 0; j < 16; j++) { k.note('harp', FIVE(j - 2), t + 0.1 + j * 0.09, 0.2, 2); if (j % 2) k.air('brush', t + 0.1 + j * 0.09, 0.09, 1.3); if (j > 7) k.note('glass', FIVE(j), t + 0.14 + j * 0.09, 0.08, 1.4); } k.whoosh(260, 1500, 700, t, 2.6, 0.2, 0.6); return true;
  }
  return false;
}
/** How long a letter goes on singing, in seconds, after it was posted. */
const SINGS = 9;
function ear(): Ear {
  let sent = 0, won = false; const up: number[] = [], off = LETTERS_AT.birds.map(() => false);
  return (s, t, x, y, to) => {
    const now = s.noon?.letter?.sent ?? 0; if (now < sent) { up.length = 0; off.fill(false); } for (let i = sent; i < now; i++) up.push(t); sent = now; while (up.length && t - up[0] > SINGS) up.shift();
    to.cue(s.blooms.filter(Boolean).length * 10 + Math.min(9, up.length));
    LETTERS_AT.birds.forEach(([bx, by], i) => { if (!off[i] && Math.abs(x - bx) < 2.3 && Math.abs(y - by) < 3) { off[i] = true; to.sound('patter', 1, bx); } });
    if (s.won && !won) to.sound('great', 1); won = s.won;
  };
}
const NOTES: [TineName, number, number][] = [['felt', 58, 88], ['harp', 53, 101], ['bass', 31, 50], ['glass', 74, 100], ['bowl', 50, 80]];
export const LETTERS: Land = { score, effect, ear, sounds: [['soft'], ['brush'], ['tick'], ['shaker'], ['drum', 43], ['kalimba', 78], ...NOTES.flatMap(([n, a, b]) => Array.from({ length: Math.floor((b - a) / 3) + 1 }, (_, i) => [n, a + i * 3] as const))] };

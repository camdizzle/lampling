/**
 * "Closed, Please Knock": an original piece written for this game. A brisk little march for people on tiptoe, in E flat, 24 bars of 2.08 s.
 *   A  (0-7)    the game's rising fifth, in short steps, and every fourth bar holds its breath: there the china answers
 *   B  (8-15)   minor, long notes: past the closed shops without a sound
 *   A' (16-23)  the first tune, and three knocks to end it
 * **The cups are the drums.** Without a flower there is hardly more than their feet and a bass. The flowers bring chords, a real drum, a clarinet, brushes, a second voice, a counter bell, a whistle.
 * Up on the umbrellas the street is far below: bass and drums stay down there, harp and glass go along. After the white hill has rung, everybody plays.
 */
import type { Ear } from './audio';
import { cupboardEffect, CUPBOARD_SOUNDS } from './audio-cupboard';
import type { Land } from './audio-land';
import type { Kit } from './audio-noon-fx';
import type { Levels, Mood, Score } from './audio-pieces';
import { chord, line, spread, tune, type Chord } from './audio-score';
import type { TineName } from './audio-synth';
import { AWNINGS, HANG, HANG_AT, HILL, UMBRELLAS } from './levels/market';

/** Written in D, heard in E flat. */
const UP = 1, rnd = (a: number, b: number) => a + Math.random() * (b - a), late = (t: number) => t + rnd(0, 0.008);
const H: Record<string, Chord> = { D: chord('D2', 'D F# A'), Dd: chord('D2', 'D F# A B'), G: chord('G1', 'G B D'), Gd: chord('G1', 'G B D A'), Em: chord('E2', 'E G B'), A: chord('A1', 'A C# E'), A7: chord('A1', 'A C# E G'), Bm: chord('B1', 'B D F#'), 'F#m': chord('F#1', 'F# A C#'), 'D/F#': chord('F#1', 'D F# A') };
const TUNE = tune(`D5:1 -:1 A5:1 -:1 G5:1 F#5:1 E5:1 F#5:1 | D5:1 -:1 B4:1 -:1 A4:2 -:2 | E5:1 -:1 B5:1 -:1 A5:1 G5:1 F#5:1 G5:1 | E5:1 -:1 C#5:1 -:1 A4:1 -:3
  | D5:1 -:1 A5:1 -:1 B5:1 A5:1 F#5:1 A5:1 | B5:1 -:1 D6:1 -:1 B5:2 -:2 | A5:1 G5:1 E5:1 F#5:1 G5:1 E5:1 C#5:1 E5:1 | D5:1 -:1 D5:1 -:5
  | B4:3 C#5:1 D5:2 F#5:2 | E5:3 D5:1 C#5:4 | G5:3 F#5:1 E5:2 D5:2 | F#5:6 -:2 | B5:3 A5:1 G5:2 B5:2 | A5:3 G5:1 F#5:2 D5:2 | E5:2 G5:2 B5:2 A5:1 G5:1 | A5:4 -:4
  | D5:1 -:1 A5:1 -:1 G5:1 F#5:1 E5:1 F#5:1 | D5:1 -:1 B4:1 -:1 A4:2 -:2 | E5:1 -:1 B5:1 -:1 A5:1 G5:1 F#5:1 G5:1 | E5:1 -:1 C#5:1 -:1 A4:1 -:3
  | D5:1 -:1 A5:1 -:1 D6:1 C#6:1 B5:1 A5:1 | B5:1 -:1 G5:1 -:1 E5:2 -:2 | A5:1 -:1 F#5:1 -:1 G5:1 E5:1 C#5:1 E5:1 | D5:1 -:1 D5:1 -:1 D5:1 -:3`, 8, UP);
/** The second voice, lower, which has seen all this before. */
const LOW = tune(`F#4:3 E4:1 D4:4 | F#4:2 G4:2 F#4:4 | G4:3 F#4:1 E4:4 | C#4:2 E4:2 C#4:2 -:2 | F#4:3 G4:1 F#4:4 | G4:2 B4:2 G4:4 | E4:4 C#4:4 | F#4:2 -:6
  | D4:4 B3:4 | C#4:4 A3:4 | B3:4 E4:4 | D4:4 B3:4 | D4:4 B3:4 | D4:4 A3:4 | B3:4 E4:4 | C#4:4 E4:4
  | F#4:3 E4:1 D4:4 | F#4:2 G4:2 F#4:4 | G4:3 F#4:1 E4:4 | C#4:2 E4:2 C#4:2 -:2 | D4:4 F#4:4 | E4:2 G4:2 B4:4 | C#4:4 E4:4 | F#4:2 F#4:2 F#4:2 -:2`, 8, UP);
/** `Mood.cue`: ten for each flower awake; and 1 on the umbrellas, 2 while the hill still rings. */
const flowers = (p: Mood) => (p.dawn > 0 ? 9 : Math.floor((p.cue ?? 0) / 10)), where = (p: Mood) => (p.dawn > 0 ? 2 : (p.cue ?? 0) % 10), part = (n: number, a: number) => Math.max(0, Math.min(1, (n - a + 1) / 1.5));
const score: Score = {
  bars: 24, steps: 8, step: 0.26, beat: 2, key: UP, trim: 1.2, melody: TUNE, counter: LOW, dusk: line('D D Em A D G A7 D  Bm F#m Em Bm G D/F# Em A  D D Em A D Em A7 D', H, UP), dawn: line('Dd D Em A Dd Gd A7 D  Bm F#m Em Bm Gd D/F# Em A  Dd D Em A Dd Em A7 Dd', H, UP),
  mix: { pad: [0.34, 0.8], pluck: [0.5, 0.6], echo: [0.42, 0.75], bass: [0.46, 0], melody: [0.62, 0.18], perc: [0.56, 0.7], counter: [0.42, 0.35], sparkle: [0.3, 0.8] },
  pad: { low: 54, count: 3, attack: 0.5, release: 0.9, level: 0.05 }, live: { room: p => (where(p) === 1 ? 0.95 : 0.55), slow: 0.8, moods: [0, 10, 21, 30, 40, 51, 62, 70, 82, 100].map(cue => ({ cue })) },
  levels(p): Levels { const n = flowers(p), high = where(p) === 1, all = where(p) === 2 ? 1 : 0; return { pad: high ? 0.7 : 0.1 * part(n, 6), pluck: high ? 0.9 : Math.max(all, part(n, 1)), echo: high ? 1 : 0.55 * part(n, 5), bass: high ? 0.2 : 0.75 + 0.25 * part(n, 2), melody: high ? 0.62 : 0.8 + 0.2 * part(n, 3), perc: high ? 0.35 : 0.85 + 0.15 * all, counter: high ? 0.3 : 0.95 * Math.max(all, part(n, 4)), sparkle: high ? 0.9 : Math.max(all * 0.7, 0.8 * part(n, 7)) }; },
  play(h, s, t, p) {
    const { bar, chord: c, step, on } = p, n = flowers(p), high = where(p) === 1, all = where(p) === 2, sly = bar >= 8 && bar < 16, low = c.bass < 32 ? c.bass + 12 : c.bass, fifth = c.pcs.includes((low + 7) % 12) ? low + 7 : low + 12, row = spread(c, 57, 6), hold = bar % 8 === 3 || bar % 8 === 7 && !sly;
    if (on.bass > 0.01) { if (s === 0) h.tine('bass', 1, 'bass', low, t, 0.5, step * (sly ? 3.4 : 1.5)); if (s === 4) h.tine('bass', 1, 'bass', fifth > 48 ? fifth - 12 : fifth, t, 0.4, step * (sly ? 3 : 1.4)); }
    if (on.melody > 0.01) for (const [at, m, len] of TUNE[bar]) if (at === s) { const v = rnd(0.9, 1.05) * (s % 4 ? 0.86 : 1), when = late(t); h.tine('melody', 1, high ? 'harp' : 'marimba', m, when, 0.56 * v, high ? 2 : undefined); h.tine('melody', 1, 'pizz', m - 12, when, 0.3 * v); if (n > 2 || all) h.wind('melody', 1, sly ? 'alto' : 'clarinet', m, when, step * len * (sly ? 0.95 : 0.55), 0.4 * v); if ((n > 7 || all) && !sly) h.wind('melody', 2, 'whistle', m + 12, when, step * len * 0.5, 0.16 * v); }
    if (on.pluck > 0.01) { if (s % 4 === 2) { h.tine('pluck', 0, 'pizz', row[1], late(t), 0.4); h.tine('pluck', 2, 'pizz', row[2], late(t), 0.36); if (n > 5 && !sly) h.tine('pluck', 1, 'lute', row[3], late(t) + 0.01, 0.16); } if (high) h.tine('pluck', s % 2 ? 0 : 2, 'harp', row[[0, 2, 4, 5, 4, 3, 2, 1][s]] + 12, late(t), 0.24, 2.2); else if (n > 5 && s % 2 === 1) h.tine('pluck', 2, 'pizz', row[s === 1 || s === 5 ? 3 : 4], late(t), 0.16); }
    if (on.echo > 0.01) { if (high && s % 8 === 0) h.wind('echo', 1, 'rim', row[2 + bar % 2] + 12, t, step * 8, 0.4); if (!high && s === 0) for (const [i, pan] of [[0, 0], [2, 2]] as const) h.wind('echo', pan, 'horn', row[i], t, step * (sly ? 7.4 : 1.1), 0.2); if (!high && s === 4 && !sly) h.wind('echo', 1, 'horn', row[1], t, step * 1.1, 0.18); }
    if (on.counter > 0.01) for (const [at, m, len] of LOW[bar]) if (at === s) { h.wind('counter', 0, 'clarinet', m - 12, t, step * len * 0.85, 0.62); h.tine('counter', 2, 'felt', m, t, 0.13); }
    if (on.perc > 0.01) {
      // Their feet: china on wood, left and right, never quite together. Where the tune holds its breath they answer it.
      const cup = (at: number, m: number, v: number, pan: 0 | 1 | 2) => { h.tine('perc', pan, 'block', m + UP, late(at), v, 0.35); h.tine('perc', pan, 'glass', m + 12 + UP, late(at), v * 0.32, 0.3); h.air('perc', pan, 'tick', late(at), v * 0.5, 1.7); };
      if (s % 2 === 0 || n > 4) cup(t, s % 4 === 0 ? 74 : s % 4 === 2 ? 81 : 78, (s % 4 === 0 ? 0.2 : 0.14) * (s % 2 ? 0.6 : 1) * (sly ? 0.7 : 1), s % 4 < 2 ? 0 : 2);
      if (hold && s >= 4) { cup(t, [81, 86, 83, 78][s - 4], 0.26, s % 2 ? 2 : 0); if (s !== 5) cup(t + step / 2, [78, 81, 81, 74][s - 4], 0.18, s % 2 ? 0 : 2); }
      if ((n > 1 || all) && !high) { if (s === 0 || s === 4 && !sly) h.hit('perc', 1, 43, t, s ? 0.26 : 0.34); if (n > 3 || all) { if (s % 4 === 2) h.air('perc', 1, 'brush', t, 0.3, 1.3); if (!sly && s === 7) { h.air('perc', 1, 'brush', t, 0.15, 1.5); h.air('perc', 1, 'brush', t + step / 2, 0.2, 1.5); } } }
      if (all) { cup(t, s % 2 ? 78 : 74, 0.24, 1); cup(t + step / 2, 81, 0.16, s % 2 ? 0 : 2); }
    }
    if (on.sparkle > 0.01) { if (high ? (s * 3 + bar * 5) % 8 < 2 : s === 4 && bar % 2 === 1) h.tine('sparkle', s % 2 ? 0 : 2, high ? 'glass' : 'desk', spread(c, 77, 4)[(s + bar) % 4], late(t), 0.2 * rnd(0.8, 1)); if (n > 8 && !high && bar % 8 === 0 && s === 0) h.tine('sparkle', 1, 'glass', spread(c, 84, 2)[0], t, 0.2); }
  },
};

const FIVE = (n: number) => 62 + 12 * Math.floor(n / 5) + [0, 2, 4, 7, 9][((n % 5) + 5) % 5];
function effect(k: Kit, type: string, t: number, n: number, far: number, i: number): boolean {
  const v = 1 - 0.6 * far;
  switch (type) {
    // They leave the ground together, and what they play while they are in the air is in time with the march.
    case 'clink': { const at = k.grid(t), g = at + 0.0001; cupboardEffect(k, type, t, n, i); for (let j = 0; j < 3; j++) { const m = [81, 78, 74][j], w = k.grid(g + 0.26 * j + 0.05); k.note('block', m, w, 0.13 + 0.015 * Math.min(6, n), 0.35); k.note('glass', m + 12, w, 0.05, 0.4); } return true; }
    // Cloth takes him, and gives him back a little.
    case 'raft': k.drum(45, t, 0.2 * v, 0.8, 0.25); k.whoosh(520, 260, 180, t, 0.3, 0.2 * v, 0.6); k.air('brush', t, 0.16 * v, 0.7); return true;
    // Silk, tight over its ribs: a small drum, each one a step higher than the last on the way to the hill.
    case 'tread': k.note('zither', FIVE(2 + n), t, 0.2 * v, 0.8); k.note('kalimba', FIVE(n - 3), t, 0.24 * v, 0.7); k.drum(50, t, 0.18 * v, 1.2, 0.2); k.whoosh(900, 1500, 500, t + 0.02, 0.22, 0.1 * v, 0.8); return true;
    // Somewhere down the street a cup has put its foot down.
    case 'patter': for (let j = 0; j < 2 + (n % 3); j++) { const at = t + j * 0.11 + rnd(0, 0.03); k.note('glass', FIVE(8 + ((n + j * 2) % 5)), at, 0.07 * v, 0.5); k.note('block', FIVE(6 + ((n + j) % 4)), at, 0.06 * v, 0.3); } return true;
    // The bell has rung: one after the other they are home, each on its hook, up the scale and down again and up.
    case 'great': for (let j = 0; j < HANG; j++) { const up = j % 14 < 8 ? j % 14 : 14 - (j % 14), at = t + HANG_AT(j); k.note('glass', FIVE(5 + up), at, 0.17, 0.9); k.note('block', FIVE(3 + up), at, 0.12, 0.3); k.note('desk', FIVE(up), at + 0.02, 0.05, 0.5); if (j % 7 === 0) k.air('tick', at, 0.14, 1.7); } [62, 69, 74, 78].forEach((m, j) => k.note('bowl', m, t + HANG_AT(HANG) + j * 0.09, 0.24, 2)); return true;
  }
  return cupboardEffect(k, type, t, n, i);
}
/** How long the whole street plays after the hill has rung, in seconds: until the end of the second bar. */
const RINGS = 5;
function ear(): Ear {
  let stood = true, vy = 0, won = false, rang = -99, next = 3, k = 0;
  return (s, t, x, y, to) => {
    if (s.grounded && !stood && vy < -4) { const u = UMBRELLAS.findIndex(([a, h]) => Math.abs(x - a) < 1.9 && Math.abs(s.y - h) < 0.15); if (u >= 0) to.sound('tread', u % 4 + (u > 3 ? 2 : 0)); else if (AWNINGS.some(([a, b, h]) => x > a - 0.4 && x < b + 0.4 && Math.abs(s.y - h) < 0.15)) to.sound('raft', 0); else if (Math.abs(x - HILL.x) < HILL.side[HILL.side.length - 1][0] + 0.5 && Math.abs(s.y - HILL.y) < 0.2) rang = t; }
    stood = s.grounded; vy = s.vy; if (t < rang) rang = -99;
    if (t > next) { next = t + 2.2 + ((k * 0.618) % 1) * 3.5; if (t - rang > RINGS && !s.won) to.sound('patter', k, x + (k % 2 ? 1 : -1) * (7 + ((k * 3) % 5))); k++; } else if (next > t + 9) next = t + 3;
    to.cue(s.blooms.filter(Boolean).length * 10 + (t - rang < RINGS ? 2 : y > 6 ? 1 : 0)); if (s.won && !won) to.sound('great', 1); won = s.won;
  };
}
const NOTES: [TineName, number, number][] = [['marimba', 68, 87], ['pizz', 55, 78], ['bass', 31, 50], ['glass', 74, 100], ['block', 74, 90], ['harp', 57, 100], ['zither', 62, 78], ['desk', 62, 90]];
export const MARKET: Land = { score, effect, ear, sounds: [...CUPBOARD_SOUNDS, ['soft'], ['brush'], ['tick'], ['drum', 43], ['drum', 45], ...NOTES.flatMap(([n, a, b]) => Array.from({ length: Math.floor((b - a) / 3) + 1 }, (_, i) => [n, a + i * 3] as const))] };

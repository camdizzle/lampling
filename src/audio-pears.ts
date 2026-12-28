/**
 * Music and sounds of `pears`. "Waltz for the Inside of a Pear": an original piece written for this game, C minor and E flat, 32 bars of 1.2 s.
 *   A  (0-15)   a tune that swings like something on a stalk: down, up, and a long breath at the top
 *   B  (16-31)  E flat major: the light falls in from above, and in the last two bars it shuts again
 * Outside the glass nobody plays the waltz. A glass harmonica has only its long notes, over a drone, as if one heard it through the wood.
 * Inside it is all there, at once and quick: plucked bass, box, little wooden steps. Both run in the same time, so stepping in is only a door that opens.
 * Every two flowers bring a part that is heard on both sides: a low string, a harp, a clarinet, a second box, high glass.
 * Every pear has its note, and whatever the glass bumps into rings in the chord that is just being played, on the next step of the waltz: he plays along.
 */
import type { Ear } from './audio';
import type { Land } from './audio-land';
import type { Kit } from './audio-noon-fx';
import type { Levels, Mood, Score } from './audio-pieces';
import { chord, line, spread, tune, type Chord } from './audio-score';
import type { TineName } from './audio-synth';
import { level } from './level';

const UP = 1, rnd = (a: number, b: number) => a + Math.random() * (b - a), late = (t: number) => t + rnd(0, 0.007);
const H: Record<string, Chord> = { Bm: chord('B1', 'B D F#'), 'Bm/D': chord('D2', 'B D F#'), G: chord('G1', 'G B D'), Em: chord('E2', 'E G B'), 'F#7': chord('F#1', 'F# A# C# E'), D: chord('D2', 'D F# A'), A: chord('A1', 'A C# E'), 'A/C#': chord('C#2', 'A C# E'), 'F#m': chord('F#1', 'F# A C#'), Bm7: chord('B1', 'B D F# A'), G9: chord('G1', 'G B D A'), Em7: chord('E2', 'E G B D'), D6: chord('D2', 'D F# A B') };
const TUNE = tune(`F#5:1 D5:1 F#5:1 B5:3 | F#5:1 D5:1 B4:1 F#5:3 | G5:1 D5:1 G5:1 B5:3 | B5:1 G5:1 D5:4 | E5:1 B4:1 E5:1 G5:3 | F#5:1 E5:1 G5:1 B5:3 | C#5:1 E5:1 F#5:1 A#5:3 | F#5:4 -:2
  | F#5:1 D5:1 F#5:1 B5:3 | A5:1 F#5:1 A5:1 D6:3 | B5:1 G5:1 B5:1 D6:3 | C#6:1 A5:1 E5:1 C#5:3 | D5:1 F#5:1 A5:1 F#5:3 | G5:2 B4:1 E5:3 | F#5:1 A#4:1 C#5:1 E5:3 | D5:1 C#5:1 B4:4
  | A5:3 F#5:3 | D5:2 E5:1 F#5:3 | E5:3 C#5:3 | A4:2 C#5:1 E5:3 | D5:3 F#5:3 | B5:2 A5:1 F#5:3 | A5:3 C#5:3 | F#5:5 -:1
  | G5:2 B5:1 D6:3 | A5:2 F#5:1 D5:3 | E5:2 G5:1 B5:3 | F#5:2 D5:1 B4:3 | D5:1 G5:1 B5:1 G5:3 | G5:1 E5:1 G5:1 B5:3 | A#5:1 C#6:1 A#5:1 F#5:3 | E5:1 C#5:1 A#4:1 F#4:3`, 6, UP);
/** What the clarinet has to say to it, from below, in the rests. */
const LOW = tune(`B3:6 | -:3 D4:1 B3:1 F#3:1 | B3:6 | -:3 B3:1 D4:1 G4:1 | E4:3 B3:3 | G3:6 | F#3:6 | -:1 C#4:1 E4:1 F#4:1 E4:1 C#4:1
  | B3:6 | D4:3 F#3:3 | G3:3 B3:3 | A3:3 C#4:3 | F#3:3 A3:3 | G3:3 E4:3 | F#3:3 C#4:3 | B3:3 F#3:3
  | D4:3 A3:3 | F#3:6 | C#4:3 A3:3 | E4:3 C#4:3 | B3:6 | D4:6 | C#4:3 A3:3 | F#3:3 A3:1 C#4:1 F#4:1
  | G3:3 B3:3 | A3:3 D4:3 | G3:3 E4:3 | D4:3 F#3:3 | G3:3 D4:3 | E4:3 B3:3 | C#4:3 E4:3 | F#3:6`, 6, UP);
const DUSK = line('Bm Bm G G Em Em F#7 F#7  Bm D G A D Em F#7 Bm  D D A/C# A Bm Bm F#m F#m  G D Em Bm/D G Em F#7 F#7', H, UP), DAWN = line('Bm7 Bm7 G9 G9 Em7 Em7 F#7 F#7  Bm7 D6 G9 A D6 Em7 F#7 Bm7  D6 D6 A/C# A Bm7 Bm7 F#m F#m  G9 D6 Em7 Bm/D G9 Em7 F#7 F#7', H, UP);
/** Outside: only the notes on which the tune comes to rest, one in two bars. */
const LONG = TUNE.map((bar, i) => { const l = bar.filter(q => q[2] >= 3); return i % 2 === 0 && l.length ? l[l.length - 1][1] : 0; });

/** The ear's number: flowers that are awake, and 16 more inside the glass. */
const flowers = (p: Mood) => (p.dawn > 0 ? 10 : (p.cue ?? 0) % 16), inside = (p: Mood) => p.dawn > 0 || (p.cue ?? 0) >= 16, part = (n: number, from: number) => Math.max(0, Math.min(1, (n - from + 1) / 2));
const waltz: Score = {
  bars: 32, steps: 6, step: 0.2, beat: 3, key: UP, trim: 1.04, melody: TUNE, counter: LOW, dusk: DUSK, dawn: DAWN,
  mix: { pad: [0.5, 0.9], pluck: [0.54, 0.6], echo: [0.5, 0.8], bass: [0.5, 0], melody: [0.76, 0.2], perc: [0.44, 0.7], counter: [0.5, 0.4], sparkle: [0.36, 0.9] },
  pad: { low: 50, count: 4, attack: 1.2, release: 1.6, level: 0.1 }, live: { room: p => (inside(p) ? 0.55 : 1.35), slow: 0.55, moods: [0, 1, 3, 5, 7, 10].flatMap(cue => [{ cue }, { cue: cue + 16 }]) },
  levels(p): Levels { const n = flowers(p); return inside(p) ? { pad: 0.45, pluck: 0.95, echo: 0, bass: 0.95, melody: 1, perc: 0.75, counter: 0.9 * part(n, 5), sparkle: 0.3 + 0.7 * part(n, 9) } : { pad: 0.95, pluck: 0.55 * part(n, 3), echo: 1, bass: 0.35 + 0.35 * part(n, 1), melody: 0, perc: 0, counter: 0.62 * part(n, 5), sparkle: 0.35 + 0.4 * part(n, 9) }; },
  play(h, s, t, p) {
    const { bar, pass, chord: c, step, on } = p, n = flowers(p), in01 = inside(p), four = spread(c, 54, 5), low = c.bass < 34 ? c.bass + 12 : c.bass, fifth = c.pcs.includes((low + 7) % 12) ? low + 7 : low + 12, bright = bar >= 16 && bar < 30;
    // Outside: the rim of a glass, one long note, and its answer from the other side of the wood.
    if (on.echo > 0.02) { if (s === 0 && LONG[bar]) h.wind('echo', 0, 'rim', LONG[bar], late(t), step * 9.4, 0.85); if (s === 3 && bar % 2 === 1) h.wind('echo', 2, 'rim', four[bar % 4 === 1 ? 2 : 3] + 12, late(t), step * 6.5, 0.42); if (bar % 4 === 2 && s === 2) h.tine('echo', 1, 'bowl', four[3] + 12, late(t), 0.24); if (n > 6 && s === 0 && LONG[bar] && c.pcs.includes((LONG[bar] + 9 + 12) % 12)) h.wind('echo', 1, 'rim', LONG[bar] - 3, late(t), step * 9, 0.34); }
    if (on.bass > 0.01) { if (in01) { if (s === 0) h.tine('bass', 1, 'bass', bar % 2 ? fifth > 46 ? fifth - 12 : fifth : low, t, 0.54, step * 2.8); if (s === 0) h.tine('bass', 1, 'pizz', low + 12, t, 0.26); if (s === 3 && bar % 4 === 3) h.tine('bass', 1, 'bass', low, t, 0.3, step * 2); } else if (s === 0 && bar % 2 === 0) h.tine('bass', 1, 'bass', low, t, 0.5, step * 11); }
    if (on.pluck > 0.01) {
      if (in01) { if (s === 1 || s === 2 || s === 4 || s === 5) { const hi = s > 2 ? 1 : 0; h.tine('pluck', s % 3 === 1 ? 0 : 2, 'pizz', four[1 + hi], late(t), (s % 3 === 1 ? 0.32 : 0.24) * rnd(0.92, 1.06)); h.tine('pluck', s % 3 === 1 ? 0 : 2, 'pizz', four[2 + hi], late(t) + 0.008, 0.2); } if (n > 2 && bright) h.tine('pluck', s % 2 ? 2 : 0, 'harp', four[[0, 2, 4, 3, 4, 2][s]] + 12, late(t), 0.15); }
      else if (bar % 2 === 0) { const row = [0, 1, 2, 3, 4, 3]; h.tine('pluck', s % 2 ? 2 : 0, 'harp', four[row[s]] + (bar % 4 ? 12 : 0), late(t) + rnd(0, 0.02), 0.24 - 0.02 * s); }
    }
    if (on.melody > 0.01) for (const [at, m, len] of TUNE[bar]) if (at === s) { const v = rnd(0.93, 1.05) * (len > 2 ? 1 : 0.88), when = late(t); h.tine('melody', 1, 'box', m + 12, when, 0.4 * v); h.tine('melody', 0, 'kalimba', m, when + 0.004, 0.42 * v); if (n > 6 && c.pcs.includes((m + 9 + 12) % 12) && len > 1) h.tine('melody', 2, 'box', m + 9, when + 0.012, 0.22 * v); if (n > 7 && len > 2) h.wind('melody', 2, 'strings', m, when, len * step, 0.34 * v); }
    if (on.counter > 0.01) for (const [at, m, len] of LOW[bar]) if (at === s && (in01 || len > 2)) h.wind('counter', in01 ? 0 : 2, in01 ? 'clarinet' : 'strings', m + (m < 56 ? 12 : 0), late(t), len * step * (in01 ? 0.86 : 1.1), in01 ? 0.6 : 0.5);
    // Two small feet that turn about on a glass floor.
    if (on.perc > 0.01) { if (s === 0) h.tine('perc', 1, 'block', 62 + UP, t, 0.16); if (s === 2 || s === 5) h.air('perc', s === 2 ? 0 : 2, 'tick', late(t), 0.13 * rnd(0.8, 1.1), 1.15); if (n > 4 && s % 3) h.air('perc', 1, 'shaker', late(t), 0.08, 1.1); if (bar % 8 === 7 && s > 2) h.tine('perc', s % 2 ? 0 : 2, 'glass', four[s - 1] + 24, late(t), 0.1); }
    if (on.sparkle > 0.01 && (s * 5 + bar * 7 + pass) % (in01 ? 11 : 17) === 0) h.tine('sparkle', s % 2 ? 0 : 2, 'glass', spread(c, 79, 4)[(s + bar) % 4], late(t), 0.22 * rnd(0.7, 1));
  },
};

/** The note of each pear, in D: the glade is a scale from below, every other tree a chord. */
const NOTE = [66, 62, 64, 69, 71, 62, 66, 69, 74, 78, 81, 59, 66, 74];
const clang = (k: Kit, m: number, t: number, v: number, len = 1.6) => { k.note('glass', m, t, 0.34 * v, len); k.note('bowl', m, t + 0.01, 0.26 * v, len); k.note('glass', m + 12, t + 0.004, 0.1 * v, len * 0.6); };
function effect(k: Kit, type: string, t: number, n: number, far: number, i: number): boolean {
  const v = 1 - 0.75 * far;
  switch (type) {
    case 'glass-in': { // A hollow tock as it comes off its stalk, its own note, and the chord it stands in.
      const m = NOTE[i] ?? 66; k.note('wood', 57, t, 0.3 * v, 0.4); k.drop(m, t + 0.03, 0.2 * v); clang(k, m, t + 0.03, v); [1, 2, 3].forEach(j => k.note('glass', k.tone4(m, j), t + 0.1 + j * 0.08, (0.15 - j * 0.025) * v, 1.2)); k.whoosh(260, 760, 480, t, 0.5, 0.13 * v, 0.7); return true;
    }
    case 'glass-bump': { // On the step of the waltz, in the chord of the moment; a hard one higher up and with its octave.
      const at = k.grid(t), m = k.tone4(NOTE[i] ?? 66, n > 0.6 ? 2 : n > 0.35 ? 1 : 0); clang(k, m, at, (0.42 + 0.6 * n) * v, 1.1 + n * 0.5); k.note('block', 62, at, (0.05 + 0.1 * n) * v, 0.3); return true;
    }
    case 'glass-pop': { // It does not break, it opens: a ring that runs apart. At the surface the water jumps with it.
      const m = NOTE[i] ?? 66; clang(k, m + 12, t, 1.25 * v, 0.9); [0, 1, 2, 3, 4].forEach(j => k.note('glass', k.tone4(74, 4 - j) + (j % 2 ? 12 : 0), t + 0.03 + j * 0.045 + rnd(0, 0.012), (0.23 - j * 0.027) * v, 0.8)); k.air('brush', t, 0.12 * v, 1.5);
      if (n) { k.whoosh(420, 1900, 700, t, 0.45, 0.3 * v, 0.8); [66, 71, 74].forEach((q, j) => k.drop(q, t + 0.05 + j * 0.06, (0.18 - j * 0.04) * v)); } else k.whoosh(900, 420, 240, t, 0.4, 0.14 * v, 0.7); return true;
    }
    case 'blossom': { // The whole tree opens.
      k.hush(0.6, 1.6, t); const b = k.grid(t, 3); [0, 1, 2, 3, 4, 5, 6].forEach(j => { k.note('harp', k.tone4(62, j), b + j * 0.075, (0.26 - j * 0.016) * v); if (j % 2 === 0) k.note('bowl', k.tone4(62, j), b + j * 0.075, 0.16 * v, 2.2); }); [0, 1, 2].forEach(j => k.note('glass', k.tone4(86, j), b + 0.62 + j * 0.12, (0.11 - j * 0.02) * v, 2)); k.whoosh(300, 1300, 700, b, 1.6, 0.14 * v, 0.5); return true;
    }
    case 'puff': // Glass through a curtain: dry strands that slide off it.
      [0, 1, 2, 3].forEach(j => k.air('brush', t + j * 0.06 + rnd(0, 0.02), (0.17 - 0.03 * j) * v, 1.2 + 0.15 * j)); return true;
    case 'touch': // The pips have seen him.
      [0, 1, 2, 3, 4].forEach(j => k.note('kalimba', k.tone4(78, [0, 2, 1, 3, 2][j]), t + j * 0.05 + rnd(0, 0.02), 0.05 * v, 0.3)); return true;
    case 'murmur': // Somebody sleeps in a tree.
      k.whoosh(170, 330, 210, t, 1, 0.17 * v, 0.9); for (let j = 0; j < 5; j++) k.tone(41, 40, t + 0.14 + j * 0.1, 0.012, 0.06, 0.04 * v * (0.6 + j * 0.1), 'triangle', 420); k.whoosh(420, 260, 130, t + 1.4, 1.2, 0.12 * v, 0.7); return true;
    case 'win': { // The bell, and then every pear of the glade from the lowest to the highest, one after another, all still ringing.
      k.hush(0.06, 6.4, t); for (const [m, a] of [[47, 0.8], [59, 0.34], [54, 0.14]] as const) k.note('bell', m, t, a); k.whoosh(260, 1100, 420, t + 0.1, 2, 0.18, 0.5); const row = [59, 62, 66, 71, 74, 78, 83]; row.forEach((m, j) => clang(k, m, t + 1.2 + j * 0.3, 0.7 - j * 0.03, 2.8)); for (const m of [47, 54, 59, 62, 66]) k.tone(m, m, t + 3.2, 0.5, 3.6, 0.055, 'triangle', 1000); [83, 86, 90].forEach((m, j) => k.note('glass', m, t + 3.7 + j * 0.24, 0.12 - j * 0.02)); return true;
    }
  }
  return false;
}
const SLEEPS = [[124.3, -3.4], [58.8, 3.2], [112.4, -1.2], [145, 9.4]] as const, SHOALS = [[24, 6], [36, -1.6], [73.6, 7.6], [121, 1.4], [154.6, 0.6]] as const;
function ear(): Ear {
  let soft = -1, snore = 2, shoal = -1, seen = 0, last = 0;
  return (s, t, x, y, to) => {
    const inGlass = (s.noon?.globe?.in ?? -1) >= 0; to.cue(s.blooms.filter(Boolean).length + (inGlass ? 16 : 0));
    const c = inGlass ? level.thorns.findIndex(h => h.soft && x > h.x - 0.9 && x < h.x + h.w + 0.9 && y + 0.5 > h.y - 0.9 && y + 0.5 < h.y + h.h + 0.9) : -1; if (c >= 0 && c !== soft) to.sound('puff', 0); soft = c;
    if (t < last) { snore = t + 2; seen = t; shoal = -1; } last = t; if (t > snore) { const q = SLEEPS.find(([a, b]) => Math.hypot(a - x, b - y) < 9); if (q) { to.sound('murmur', 0, q[0]); snore = t + 4.4; } }
    const h = SHOALS.findIndex(([a, b]) => Math.hypot(a - x, b - y) < 5.5); if (h >= 0 && h !== shoal && t > seen + 3) { to.sound('touch', 0, SHOALS[h][0]); seen = t; } if (h >= 0) shoal = h;
  };
}
const NOTES: [TineName, number, number][] = [['glass', 59, 98], ['bowl', 59, 83], ['box', 66, 87], ['kalimba', 59, 84], ['pizz', 47, 72], ['harp', 54, 86], ['bass', 30, 47], ['block', 62, 63], ['wood', 57, 57], ['bell', 47, 59]];
export const PEARS: Land = { score: waltz, effect, ear, sounds: [['tick'], ['brush'], ['shaker'], ['soft'], ...NOTES.flatMap(([n, a, b]) => Array.from({ length: Math.floor((b - a) / 3) + 1 }, (_, i) => [n, a + i * 3] as const))] };

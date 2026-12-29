/**
 * World 2, The Long Noon. All original and written for this game. The first world's idea, a rising fifth that leans back a step, is turned over here:
 * a fall of a fifth that leans up a step. By day each piece is dry and bare; night, wherever the hero stands in it, fills in what was missing within a second.
 *   reef    D flat, 5/4, two beats and a bit apart    a wooden bar plays every other note of a tune; low bells know the rest
 *   hours   F, 3/4, one beat to a bar                 six bars to a turn of the wheel: wooden bars and a plucked string that run; night brings the ground under them
 *   flats   B, 4/4                                    one tune on two voices, plucked by day, glass by night and upside down; the bell plays both
 *   legs    A, 6/8                                    a lullaby in too much of a hurry; each flower sings its next line at the right speed
 *   vigil   A, 6/8                                    the same lullaby at 132, 108, 84, then 60 beats a minute, once for each touch
 *   stare   E flat, 4/4                               a village band with one thought; each flower adds players
 *   sheep   F, 6/8                                    a lullaby that counts, and always breaks off one note before its end
 *   folds   E minor, 3/4                              a brisk housekeeping waltz; every night that lands plays two bars of its own
 *   folderol  E minor, 3/4                            the same waltz in a hurry, quicker with each night she loses
 *   stones  F, 4/4                                    a tune that cannot remember itself, whole only while a heap is up
 *   toes    A minor, 3/4                              a courtly little dance that stops dead whenever a shadow crouches
 *   paper   C, a slow waltz (audio-paper.ts)         the board: by day one dry string, and every pool of night adds the voice of its place
 *   drowsy, dreams, spare                             the same waltz at home, in its three houses (audio-drowsy.ts, audio-dreams.ts, audio-spare.ts)
 * Tunes are written in D (the Flats in F) and moved by `up`, so they can be read beside the effects, which are written in D as well.
 */
import { FOLDEROL } from './audio-folderol';
import { FOLDS } from './audio-folds';
import type { Land } from './audio-land';
import { PAPER } from './audio-paper';
import { SHEEP } from './audio-sheep';
import { LANDS_THREE } from './audio-three';
import { LANDS_FIVE } from './audio-five';
import { LANDS_SEVEN } from './audio-seven';
import { LANDS_EIGHT } from './audio-eight';
import { LANDS_SIX } from './audio-six';
import { LANDS_FOUR } from './audio-four';
import { STARE } from './audio-stare';
import { STONES } from './audio-stones';
import { TOES } from './audio-toes';
import { chord, line, midi, spread, tune, type Chord, type Note } from './audio-score';
import { HOUSE_SCORES } from './audio-house';
import { SCORES, type Levels, type Mood, type Score } from './audio-pieces';
import { downs } from './audio-downs';
import { sorting } from './audio-sorting';
import { fall } from './audio-fall';
import { hats, hauler } from './audio-hauler';
import { tallow } from './audio-tallow';

const rnd = (a: number, b: number) => a + Math.random() * (b - a);
const late = (t: number) => t + rnd(0, 0.009);
const ease = (a: number, b: number, x: number) => { const u = Math.max(0, Math.min(1, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
/** The chord's bass, never under a small speaker's reach. */
const low = (c: Chord, floor = 33) => { let m = c.bass; while (m < floor) m += 12; return m; };
const fifth = (c: Chord, m: number) => m + (c.pcs.indexOf((m + 7) % 12) >= 0 ? 7 : 12);
const nightOf = (p: Pick<Mood, 'progress' | 'dawn'>) => ease(0.05, 0.62, Math.max(p.progress, p.dawn));

const HD: Record<string, Chord> = {
  D: chord('D2', 'D F# A E'), G: chord('G1', 'G B D F#'), 'D/F#': chord('F#1', 'D F# A E'), Bm: chord('B1', 'B D F# A'), Em: chord('E2', 'E G B D'), 'F#m': chord('F#1', 'F# A C# E'),
  A: chord('A1', 'A C# E B'), A7: chord('A1', 'A C# E G'), Asus: chord('A1', 'A D E B'), 'A/C#': chord('C#2', 'A C# E B'), C: chord('C2', 'C E G D'),
};

/** Splits a tune whose night notes are marked with a star: what the day still knows, and what it has forgotten. */
function shared(s: string, steps: number, up: number): { whole: Note[][]; day: Note[][]; night: Note[][] } {
  const whole = tune(s.replace(/\*/g, ''), steps, up), marks = s.split('|').map(bar => bar.trim().split(/\s+/).filter(k => k[0] !== '-').map(k => k.indexOf('*') > 0));
  return { whole, day: whole.map((b, i) => b.filter((_, k) => !marks[i][k])), night: whole.map((b, i) => b.filter((_, k) => marks[i][k])) };
}

// ---------------------------------------------------------------- reef: 32 bars of 5/4, counted in eighths, leaning three beats and two
const REEF_UP = -1;
const RA = `D5:3 A5:3 G5*:2 B5*:2 | A5:4 F#5*:2 E5:4 | G5:3 F#5*:3 E5*:2 B4:2 | C#5:4 D5*:2 E5*:4 | D5:3 A5:3 B5*:2 A5*:2 | F#5:4 D5*:2 B4*:2 D5*:2`;
const reefTune = shared(`${RA} | E5:3 G5*:3 F#5:2 E5*:2 | E5:4 C#5*:2 A4:4
  | F#5:3 B5:3 A5*:2 F#5*:2 | A5:4 E5*:2 C#5*:4 | B4*:2 D5:4 G5:2 A5*:2 | F#5:6 E5*:2 D5*:2 | G5:3 B5:3 C#6*:2 D6*:2 | D6:4 B5*:2 A5*:2 G5:2 | E5*:2 A5:4 G5*:2 E5:2 | C#5:4 E5*:2 A4:4
  | -:4 D6:6 | -:4 B5*:3 A5*:3 | -:4 A5:6 | -:4 F#5*:3 D5*:3 | -:4 G5:6 | -:4 E5*:3 G5*:3 | B5:6 G5*:4 | A5:4 E5*:2 C#5*:4
  | ${RA} | E5:3 G5*:3 E5*:2 C#5:2 | D5:6 A4*:2 B4*:2`, 10, REEF_UP);
const RCA = `D4:6 B3:4 | D4:10 | B3:6 G3:4 | A3:10 | B3:6 D4:4 | D4:10`;
const reefCounter = tune(`${RCA} | B3:6 E4:4 | C#4:10 | D4:10 | C#4:10 | D4:6 B3:4 | A3:10 | B3:6 E4:4 | D4:10 | C#4:6 E4:4 | E4:6 C#4:4
  | B3:10 | D4:10 | D4:10 | A3:10 | E4:10 | C4:10 | B3:10 | E4:10 | ${RCA} | C#4:6 E4:4 | D4:6 F#4:4`, 10, REEF_UP);
/** Small fish: a slow figure in five that never lands with the tune. */
const FISH = [[0, -1, 2, -1, 4, 3, -1, 5, -1, 2], [0, -1, 3, -1, 2, -1, 4, -1, 5, 3], [0, -1, 2, 4, -1, 3, -1, 5, -1, 4]];
const reef: Score = {
  bars: 32, steps: 10, step: 0.272, beat: 2, key: REEF_UP, trim: 1, melody: reefTune.whole, counter: reefCounter,
  dusk: line(`G D/F# Em A G D Em A/C#  Bm F#m G D Em G A7 A  G G D/F# D/F# C C Em A  G D/F# Em A G D A7 D`, HD, REEF_UP),
  mix: { pad: [0.56, 0.8], pluck: [0.44, 0.6], echo: [0.64, 0.3], bass: [0.42, 0], melody: [1.08, 0.25], perc: [0.74, 0.4], counter: [0.35, 0.35], sparkle: [0.45, 0.8] },
  pad: { low: 54, count: 4, attack: 1, release: 1.4, level: 0.11 },
  live: { room: p => mix(0.22, 1, nightOf(p)), moods: [{ progress: 1 }] },
  levels(p) { const n = nightOf(p); return { pad: 0.34 + 0.66 * n, pluck: n, echo: n, bass: n, melody: 1 - 0.4 * n, perc: 1 - 0.5 * n, counter: n, sparkle: n }; },
  play(h, s, t, { bar, pass, chord, step, on }) {
    const breath = bar >= 16 && bar < 24, root = low(chord), dark = on.bass > 0.02;
    // By day: one wooden bar, and a dry knock from somewhere lower.
    for (const [at, m, len] of reefTune.day[bar]) if (at === s) {
      const v = (s === 0 ? 0.74 : 0.64) * rnd(0.92, 1.06);
      h.tine('melody', 1, 'block', m, late(t), v); h.tine('melody', 0, 'block', m - 12, late(t), v * 0.34); if (dark && len >= 3) h.tine('echo', 1, 'glass', m, late(t), v * 0.26);
    }
    if (s === 0 && bar % 2 === 0) h.tine('perc', 0, 'block', root + 12, late(t), 0.6 * rnd(0.9, 1.05));
    if (s === 6 && bar % 4 === 1) h.tine('perc', 2, 'block', fifth(chord, root) + 12, late(t), 0.4 * rnd(0.9, 1.05));
    if (s === 6 && !breath) h.air('perc', 2, 'tick', t, 0.3 * rnd(0.85, 1.1), 0.62); if (bar % 4 === 3 && s === 8) h.air('perc', 0, 'tick', t, 0.2, 0.74);
    if (!dark) return;
    // By night: the notes it forgot.
    for (const [at, m, len] of reefTune.night[bar]) if (at === s) { const v = rnd(0.93, 1.05); h.tine('echo', 1, 'bell', m - 12, late(t), 0.5 * v); h.tine('echo', 2, 'bowl', m, late(t), (len > 2 ? 0.46 : 0.38) * v); }
    if (s === 0) h.tine('bass', 1, 'bass', root, t, 0.6, step * 5.8); if (s === 6) h.tine('bass', 1, 'bass', bar % 2 ? root : fifth(chord, root), t, 0.42, step * 3.8);
    const row = FISH[(bar + pass) % 3]; if (row[s] >= 0 && !(breath && s % 4)) h.tine('pluck', s % 3 as 0 | 1 | 2, 'kalimba', spread(chord, 60, 6)[row[s]], late(t), 0.3 * rnd(0.8, 1.1));
    for (const [at, m, len] of reefCounter[bar]) if (at === s) h.wind('counter', 0, 'rim', m, t, len * step);
    if (s === 0) h.hit('perc', 1, 38, t, 0.5 * rnd(0.9, 1.05));
    // The sea, remembered: one long swell every other bar.
    if (s === 0 && bar % 2 === 0) h.air('sparkle', bar % 4 ? 0 : 2, 'surf', t, 0.5, rnd(0.92, 1.05));
    if ((s * 3 + bar * 7) % 10 < 1) h.tine('sparkle', s % 2 ? 0 : 2, 'glass', spread(chord, 81, 4)[(s + bar) % 4], late(t), 0.26 * rnd(0.7, 1));
  },
};

// ---------------------------------------------------------------- hours: 80 quick bars of 3/4, a bar to a beat. Written in D, sounding in F.
/**
 * The wheel of night is 14 across, so it turns once in 44 units; at its own pace that is six bars, and each of its twelve ticks is half a bar: twos against the tune's threes.
 *   A  (0-15)   a fall of a fifth that leans up a step and springs back, then the same a step higher
 *   B  (16-31)  off the beat, climbing
 *   C  (32-47)  the trestles' phrase, a bar to a note, over the running string
 *   A  (48-63)  again, with a wider middle
 *   D  (64-79)  the spring in four steps up, and three beats a bar all the way down
 */
const HOURS_UP = 3;
/** What a row of trestles sings as it kneels, in D: three nods, each lower than the last; the middle one is the tune's own fall of a fifth. */
export const NODS = [86, 81, 83, 76, 78, 74] as const;
/** Seconds for one eighth at the wheel's first pace, and how the later legs quicken it. */
const EIGHTH = 2 * Math.PI * 7 / 7 / 36, LEGS = [1, 7 / 7.4, 7 / 7.7, 7 / 8];
const HW: Record<string, Chord> = { ...HD, 'E/G#': chord('G#1', 'E G# B F#') };
const hoursTune = tune(`A5:1 D5:1 E5:1 A5:3 | B5:1 E5:1 F#5:1 B5:3 | A5:2 F#5:2 E5:2 | D5:3 E5:1 F#5:2 | G5:1 D5:1 E5:1 G5:3 | F#5:2 A5:1 B5:3 | A5:2 G5:2 E5:2 | E5:3 C#5:2 -:1
  | A5:1 D5:1 E5:1 A5:3 | B5:1 E5:1 F#5:1 B5:3 | D6:2 B5:2 A5:2 | F#5:3 E5:1 F#5:2 | G5:1 D5:1 E5:1 B5:3 | A5:2 F#5:1 E5:3 | F#5:2 E5:2 C#5:2 | D5:5 -:1
  | -:1 B4:1 D5:1 E5:1 G5:2 | F#5:2 E5:1 D5:3 | -:1 C#5:1 E5:1 F#5:1 A5:2 | B5:3 A5:3 | -:1 D5:1 F#5:1 G5:1 B5:2 | A5:2 F#5:1 D5:3 | E5:2 G5:2 B5:2 | C#6:3 A5:3
  | -:1 B5:1 A5:1 G5:1 B5:2 | D6:3 B5:3 | -:1 B5:1 G#5:1 F#5:1 B5:2 | C#6:3 B5:3 | D6:2 A5:1 F#5:3 | B5:2 G5:1 E5:3 | F#5:1 G5:1 A5:1 C#5:3 | E5:5 -:1
  | D6:6 | A5:6 | B5:6 | E5:6 | F#5:6 | D5:6 | -:2 E5:2 G5:2 | F#5:3 E5:3
  | D6:6 | A5:6 | B5:6 | F#5:6 | G5:6 | B5:4 A5:2 | E5:6 | C#5:3 E5:3
  | A5:1 D5:1 E5:1 A5:3 | B5:1 E5:1 F#5:1 B5:3 | A5:2 F#5:2 E5:2 | D5:3 F#5:1 A5:2 | B5:1 G5:1 A5:1 D6:3 | C#6:2 A5:1 B5:3 | G5:2 F#5:1 E5:3 | C#5:3 E5:3
  | A5:1 D5:1 E5:1 A5:3 | B5:1 E5:1 F#5:1 B5:3 | D6:2 B5:2 A5:2 | F#5:3 A5:3 | G5:1 D5:1 E5:1 B5:3 | A5:2 F#5:1 E5:3 | F#5:2 E5:2 C#5:2 | D5:5 -:1
  | F#5:1 B4:1 C#5:1 F#5:3 | A5:1 D5:1 E5:1 A5:3 | B5:1 E5:1 F#5:1 B5:3 | C#6:1 F#5:1 G#5:1 C#6:3 | D6:4 A5:2 | B5:4 F#5:2 | G5:4 E5:2 | A5:5 -:1
  | D6:2 A5:2 C#6:2 | B5:2 F#5:2 A5:2 | G5:2 D5:2 F#5:2 | E5:3 F#5:1 G5:2 | A5:1 D5:1 E5:1 A5:3 | B5:1 E5:1 F#5:1 B5:3 | A5:2 G5:2 E5:2 | C#5:3 E5:3`, 6, HOURS_UP);
const hoursUnder = tune(`F#4:6 | G#4:6 | F#4:6 | F#4:3 D4:3 | D4:6 | F#4:3 D4:3 | B3:6 | C#4:3 E4:3
  | F#4:6 | G#4:6 | G4:6 | F#4:3 D4:3 | B3:6 | D4:6 | C#4:3 E4:3 | D4:6
  | D4:6 | B3:6 | C#4:6 | E4:6 | D4:6 | F#4:6 | B3:3 D4:3 | E4:6
  | D4:6 | G4:6 | E4:6 | C#4:6 | D4:6 | B3:6 | C#4:6 | C#4:3 E4:3
  | G4:3 D4:3 | F#4:6 | G4:3 E4:3 | E4:6 | D4:3 F#4:3 | B3:6 | G4:6 | E4:3 C#4:3
  | F#4:3 D4:3 | C#4:3 E4:3 | D4:6 | A4:6 | B3:3 E4:3 | D4:6 | D4:6 | E4:3 C#4:3
  | F#4:6 | G#4:6 | F#4:6 | F#4:3 D4:3 | G4:3 B4:3 | A4:3 F#4:3 | B3:6 | E4:3 C#4:3
  | F#4:6 | G#4:6 | G4:6 | F#4:3 D4:3 | B3:6 | D4:6 | C#4:3 E4:3 | D4:6
  | D4:6 | F#4:6 | G4:6 | A4:6 | G4:6 | F#4:6 | B3:6 | C#4:3 E4:3
  | F#4:6 | D4:6 | B3:6 | C#4:6 | F#4:6 | G#4:6 | G4:6 | E4:6`, 6, HOURS_UP);
/** The string's two ways of filling a bar, threes and twos by turns; -1 rests. By night the rests are filled. */
const STRING = [[0, -1, 3, 1, -1, 4], [0, -1, 2, -1, 4, -1], [0, -1, 2, 1, -1, 3], [0, -1, 4, -1, 3, -1]], FILL = [[0, 2, 3, 1, 5, 4], [0, 3, 2, 5, 4, 1], [0, 4, 2, 1, 5, 3], [0, 1, 4, 2, 3, 5]];
const hours: Score = {
  bars: 80, steps: 6, step: EIGHTH, beat: 2, key: HOURS_UP, trim: 0.88, melody: hoursTune, counter: hoursUnder,
  dusk: line(`D E/G# D/F# Bm G D Em A/C#  D E/G# G D/F# Em D/F# A D  G G A A Bm D/F# Em A  G G E/G# A Bm Em A A
    G D/F# Em A/C# D G Em A  Bm F#m G D/F# Em G Asus A  D E/G# D/F# Bm G D/F# Em A  D E/G# G D/F# Em D/F# A D  Bm D/F# Em A/C# G Bm Em A  D/F# G Em A7 D/F# E/G# A7 A`, HW, HOURS_UP),
  mix: { pad: [0.56, 0.8], pluck: [0.6, 0.55], echo: [0.52, 0.35], bass: [0.46, 0], melody: [1, 0.3], perc: [0.6, 0.4], counter: [0.36, 0.3], sparkle: [0.38, 0.8] },
  pad: { low: 54, count: 4, attack: 0.3, release: 0.7, level: 0.11 },
  live: { room: p => mix(0.25, 1, nightOf(p)), moods: [{}, { progress: 1 }] },
  // `heat` is the leg the wheel is on: its pace is the band's.
  pace: ({ heat }) => LEGS[Math.min(3, heat)],
  levels(p) { const n = nightOf(p); return { pad: n, pluck: 0.8 + 0.05 * n, echo: n, bass: n, melody: 0.8 - 0.15 * n, perc: n, counter: n, sparkle: n }; },
  play(h, s, t, { bar, pass, chord, step, on }) {
    const slow = bar >= 32 && bar < 48, root = low(chord), dark = on.bass > 0.02, twos = s % 3 === 0, threes = s % 2 === 0, k = (bar + (bar >> 3) + pass) % 4, notes = spread(chord, 57, 6);
    for (const [at, m, len] of hoursTune[bar]) {
      if (at === s) {
        const v = (s === 0 ? 0.68 : len > 1 ? 0.62 : 0.5) * rnd(0.93, 1.05), when = late(t);
        h.tine('melody', 1, 'block', m, when, v); h.tine('melody', 0, 'marimba', m - 12, when, v * (slow ? 0.6 : 0.42));
        if (dark && len >= 2) { h.tine('echo', 1, 'kalimba', m - 12, when, 0.44 * v); h.tine('echo', 2, 'bowl', m, when, (slow ? 0.62 : 0.4) * v); }
      } else if (len >= 4 && s > at && s < at + len) h.tine('melody', s % 2 ? 2 : 0, 'block', s % 2 ? m - 12 : m, late(t), 0.2 * (1 - 0.09 * (s - at)) * rnd(0.85, 1.1)); // two sticks keep a long note rolling
    }
    // The string never stops running.
    const row = STRING[k], n = row[s] >= 0 ? row[s] : dark || slow ? FILL[k][s] : -1, lean = k % 2 ? threes : twos;
    if (n >= 0) h.tine('pluck', s % 3 as 0 | 1 | 2, 'lute', notes[n], late(t), (s === 0 ? 0.52 : lean ? 0.42 : 0.24) * rnd(0.88, 1.08), step * (lean ? 2.4 : 1.4));
    if (s === 0 && !(dark && bar % 2)) h.tine('pluck', 1, 'pizz', root + 12, t, 0.5 * rnd(0.92, 1.05));
    if (!dark) return;
    if (s === 0) h.tine('bass', 1, 'bass', root, t, 0.62, step * (k % 2 ? 3.6 : 2.7)); if (s === (k % 2 ? 4 : 3)) h.tine('bass', 1, 'bass', bar % 2 ? root : fifth(chord, root), t, 0.42, step * 1.8);
    if (s === 0) h.hit('perc', 1, 45, t, 0.5 * rnd(0.9, 1.06)); if (bar % 8 === 7 && s > 3) h.hit('perc', 1, s === 4 ? 50 : 54, t, 0.3 * rnd(0.9, 1.05));
    if (s === 2 || s === 4) h.air('perc', s === 2 ? 0 : 2, 'brush', t + 0.004, (s === 2 ? 0.44 : 0.34) * rnd(0.88, 1.1), rnd(1.15, 1.3)); if (s % 2) h.air('perc', 1, 'brush', t, 0.13 * rnd(0.8, 1.15), rnd(1.7, 1.9));
    for (const [at, m, len] of hoursUnder[bar]) if (at === s) h.wind('counter', 0, slow ? 'strings' : 'clarinet', m, t, len * step * 0.97, 0.9);
    if ((s * 5 + bar * 3) % 12 < 1) h.tine('sparkle', s % 2 ? 0 : 2, 'glass', spread(chord, 81, 4)[(s + bar) % 4], late(t), 0.26 * rnd(0.7, 1));
  },
};

// ---------------------------------------------------------------- flats: 32 bars of 4/4. Written in F, sounding in B.
/**
 * The tune uses only F G A C D. Those five notes are the same read upwards or downwards from G, so its reflection about G5 is made of the same five
 * (C and D change places, F and A change places) and neither voice can ever leave the harmony. Every phrase comes to rest on G, where the two meet.
 * The day's chords are minor where the night's are major. `both` holds the two together, for the bell.
 */
const FLATS_UP = -6, LINE = midi('G5');
const HF: Record<string, Chord> = {
  F: chord('F1', 'F A C D'), 'F/A': chord('A1', 'F A C D'), Dm: chord('D2', 'D F A C'), 'Dm/F': chord('F1', 'D F A C'), Bb: chord('Bb1', 'Bb D F C'), Gm: chord('G1', 'G Bb D F'),
  Am: chord('A1', 'A C E G'), C: chord('C2', 'C E G D'), 'C/E': chord('E2', 'C E G D'), Cs: chord('C2', 'C F G D'),
};
const FA = `D5:3 A5:3 G5:2 | F5:4 G5:2 A5:2 | C6:3 A5:3 G5:2 | A5:6 -:2 | D5:3 A5:3 C6:2 | D6:4 C6:2 A5:2`;
const byDay = tune(`${FA} | G5:3 A5:3 F5:2 | G5:6 -:2
  | C6:4 D6:4 | A5:5 -:3 | G5:2 A5:2 C6:4 | D6:3 C6:1 A5:4 | F5:2 A5:2 D6:4 | C6:3 A5:3 G5:2 | F5:3 G5:3 D5:2 | G5:6 -:2
  | -:2 D6:6 | -:4 A5:4 | -:2 C6:6 | -:4 G5:4 | -:2 A5:3 F5:3 | D5:8 | F5:2 G5:2 A5:4 | G5:6 -:2
  | ${FA} | D5:3 G5:3 C6:2 | A5:6 -:2`, 8);
const byNight = byDay.map(b => b.map(([at, m, len]): Note => [at, 2 * LINE - m, len]));
const sink = (b: Note[][]) => b.map(k => k.map(([at, m, len]): Note => [at, m + FLATS_UP, len]));
const flatsDay = sink(byDay), flatsNight = sink(byNight);
const FLATS_DAY = line(`Dm Bb F/A Dm Dm Bb Gm C  Bb F C/E Dm Dm/F Am Bb C  Bb F/A F C/E Dm Gm F C  Dm Bb F/A Dm Dm Bb Gm F`, HF, FLATS_UP);
const FLATS_NIGHT = line(`F Dm Bb F F/A Dm Cs Gm  Dm Bb Gm F F/A Bb Am C  F Bb Dm C F Am Dm C  F Dm Bb F F/A Dm C F`, HF, FLATS_UP);
const FLATS_BOTH = line(`F F Bb F/A Dm Bb Gm C  Bb F Gm Dm F/A Bb Dm C  Bb F/A Dm C F Bb Dm C  F F Bb F/A Dm Bb Cs F`, HF, FLATS_UP);
const RIPPLE = [[0, -1, 2, 3, -1, 4, -1, 3], [0, -1, 3, -1, 4, 2, -1, 5], [0, 2, -1, 4, -1, 3, 5, -1]];
const flats: Score = {
  bars: 32, steps: 8, step: 0.3, beat: 2, key: -3, trim: 1, melody: flatsDay, counter: flatsNight, dusk: FLATS_DAY, dawn: FLATS_BOTH,
  mix: { pad: [0.62, 0.8], pluck: [0.6, 0.5], echo: [0.6, 0.25], bass: [0.44, 0], melody: [1.02, 0.2], perc: [0.5, 0.5], counter: [0.4, 0.3], sparkle: [0.36, 0.8] },
  pad: { low: 54, count: 4, attack: 0.8, release: 1.1, level: 0.11 },
  live: { room: p => mix(0.25, 1, p.side ? 1 : nightOf(p)), moods: [{}, { side: 1, progress: 1 }, { progress: 1, dawn: 1 }] },
  harmony: p => p.dawn > 0.5 ? FLATS_BOTH : p.side ? FLATS_NIGHT : FLATS_DAY,
  levels(p) {
    const n = p.side ? 1 : nightOf(p), both = p.dawn > 0.5;
    return { pad: 0.36 + 0.64 * n, pluck: 1 - 0.2 * n, echo: both ? 0.8 : p.side, bass: n, melody: both ? 0.66 : p.side ? 0 : 1 - 0.25 * n, perc: n, counter: n, sparkle: n };
  },
  play(h, s, t, { bar, pass, chord, step, on, side, dawn }) {
    const both = dawn > 0.5, breath = bar >= 16 && bar < 24, root = low(chord), dark = on.bass > 0.02, notes = spread(chord, 54, 6);
    // Both voices always play; which is heard is only a matter of level, so a crossing swaps them in the middle of a note.
    for (const [at, m, len] of flatsDay[bar]) if (at === s) {
      const v = (s === 0 ? 0.7 : 0.6) * rnd(0.93, 1.05), when = late(t), at8 = both ? m - 12 : m;
      h.tine('melody', 1, 'zither', at8, when, v); h.tine('melody', 0, 'pizz', at8 - (both ? 0 : 12), when, v * 0.4); if (len >= 5) h.tine('melody', 2, 'zither', at8, when + step * 3, v * 0.2);
    }
    for (const [at, m, len] of flatsNight[bar]) if (at === s) {
      const v = rnd(0.94, 1.05), when = late(t);
      h.wind('echo', 1, 'glassy', m, when, len * step * 0.92, v); h.tine('echo', 1, 'glass', m, when, 0.34 * v); if (len >= 4) h.tine('echo', 2, 'glass', m + 12, when + step * 2, 0.1 * v);
    }
    if (side || dark) {
      const row = RIPPLE[(bar + (bar >> 2) + pass) % 3]; if (row[s] >= 0 && !(breath && s % 4 === 3)) h.tine('pluck', s % 3 as 0 | 1 | 2, 'bowl', notes[row[s]], late(t), (s === 0 ? 0.4 : 0.3) * rnd(0.85, 1.1));
    } else {
      if (s === 0) h.tine('pluck', 0, 'zither', root + 12, late(t), 0.52 * rnd(0.9, 1.05), step * 5); if (s === 5 && bar % 2) h.tine('pluck', 2, 'zither', fifth(chord, root + 12), late(t), 0.34 * rnd(0.9, 1.05), step * 3);
      if (s === 6 && bar % 4 === 3) h.tine('pluck', 1, 'zither', notes[3], late(t), 0.24);
    }
    if (!dark) return;
    if (s === 0) h.tine('bass', 1, 'bass', root, t, 0.6, step * 5.6); if (s === 6) h.tine('bass', 1, 'bass', bar % 2 ? root : fifth(chord, root), t, 0.36, step * 1.9);
    if (s === 0) h.wind('counter', 0, 'strings', notes[bar % 2], t, step * 7.6, 0.7);
    if (s === (bar * 5 + 3) % 8) h.air('perc', s % 2 ? 0 : 2, 'drop', t, 0.24 * rnd(0.8, 1.1), 2 ** ((spread(chord, 79, 4)[bar % 4] - 84) / 12));
    if (s === 0 && !breath) h.hit('perc', 1, 38, t, 0.5 * rnd(0.9, 1.05));
    if ((s * 5 + bar * 3) % 8 < 1) h.tine('sparkle', s % 2 ? 0 : 2, 'glass', spread(chord, 82, 4)[(s + bar) % 4], late(t), 0.24 * rnd(0.7, 1));
  },
};

// ---------------------------------------------------------------- the lullaby: sixteen bars of 6/8, four lines. Written in D, sounding in A.
const SONG_UP = -5;
const SONG = `A5:3 D5:2 E5:1 | G5:3 F#5:3 | E5:2 D5:1 B4:2 D5:1 | E5:6 | A5:3 D5:2 E5:1 | G5:3 B5:3 | A5:2 G5:1 F#5:2 E5:1 | D5:6
  | B5:3 D6:2 B5:1 | A5:3 F#5:3 | G5:2 F#5:1 E5:2 G5:1 | C#5:3 E5:3 | A5:3 D5:2 E5:1 | G5:3 B5:3 | A5:2 F#5:1 E5:2 C#5:1 | D5:6`;
const SONG_UNDER = `F#4:6 | D4:6 | B3:6 | C#4:6 | D4:6 | D4:3 G4:3 | G4:3 E4:3 | F#4:6 | G4:6 | F#4:6 | E4:6 | E4:3 C#4:3 | D4:3 F#4:3 | D4:3 G4:3 | G4:3 E4:3 | F#4:6`;
const SONG_CHORDS = 'D G Em A D/F# Em A7 D  G D/F# Em A D/F# Em A7 D';
const songTune = tune(SONG, 6, SONG_UP), songUnder = tune(SONG_UNDER, 6, SONG_UP), songChords = line(SONG_CHORDS, HD, SONG_UP);
/** Sixty beats a minute, a beat being three steps. */
const REST = 1 / 3, bpm = (n: number) => 60 / n;

// ---------------------------------------------------------------- legs: 40 bars. The song, eight bars of pacing up and down, the song again.
const legsTune = [...songTune, ...tune(`-:3 F#5:2 B5:1 | A5:3 F#5:3 | -:3 D5:2 G5:1 | F#5:6 | -:3 E5:2 G5:1 | F#5:2 E5:1 D5:3 | B4:3 D5:3 | E5:5 -:1`, 6, SONG_UP), ...songTune];
const legsUnder = [...songUnder, ...tune(`D4:6 | C#4:6 | B3:6 | A3:6 | B3:6 | D4:6 | D4:3 B3:3 | C#4:6`, 6, SONG_UP), ...songUnder];
const HURRY = 118;
/** Restless feet: twos against the tune's threes every other bar. */
const FEET = [[0.62, 0.3, 0.4, 0.52, 0.3, 0.4], [0.62, 0.3, 0.52, 0.3, 0.52, 0.3]];
const legs: Score = {
  bars: 40, steps: 6, step: REST, beat: 3, key: SONG_UP, trim: 1, melody: legsTune, counter: legsUnder, dusk: [...songChords, ...line('Bm F#m G D Em Bm G A/C#', HD, SONG_UP), ...songChords],
  mix: { pad: [0.62, 0.8], pluck: [0.5, 0.45], echo: [0.5, 0.4], bass: [0.46, 0], melody: [0.84, 0.25], perc: [0.5, 0.45], counter: [0.42, 0.3], sparkle: [0.36, 0.7] },
  pad: { low: 54, count: 4, attack: 0.4, release: 0.9, level: 0.11 },
  live: { room: p => mix(0.25, 1, p.slow > 0 ? 1 : nightOf(p)), moods: [{}, { progress: 1 }, { progress: 1, slow: 2 }] },
  // Four bars at rest after a flower, then it gathers speed again over the next four.
  pace: ({ slow }) => bpm(slow > 0 ? 60 : mix(60, HURRY, Math.min(1, (1 - slow) / 4))),
  levels(p) { const n = Math.max(nightOf(p), p.slow > 0 ? 0.8 : 0); return { pad: 0.14 + 0.7 * n, pluck: 1 - 0.6 * n, echo: 0.85 * n, bass: 0.9 * n, melody: 1 - 0.2 * n, perc: 1 - 0.5 * n, counter: n, sparkle: n }; },
  play(h, s, t, { bar, pass, chord, step, on, slow }) {
    const root = low(chord), dark = on.bass > 0.02, rest = slow > 0, pacing = bar >= 16 && bar < 24, drone = s % 3 === 1 ? 52 : 45;
    for (const [at, m, len] of legsTune[bar]) if (at === s) {
      const v = (s === 0 ? 0.62 : 0.52) * rnd(0.94, 1.05), when = late(t);
      if (rest) { h.tine('melody', 1, 'box', m, when, v * 0.95); h.tine('melody', 0, 'bowl', m, when, v * 0.7); if (len >= 3) h.tine('melody', 2, 'glass', m + 12, when + step, v * 0.16); }
      else { h.tine('melody', 1, 'pizz', m + 12, when, v * 1.25); h.tine('melody', 2, 'box', m + 12, when, v * (pass % 2 ? 0.34 : 0.5)); h.tine('melody', 0, 'zither', m, when, v * (bar >= 24 ? 0.55 : 0.3)); }
    }
    // The drone: always the same two notes, never still, except while a flower sings.
    if (!rest) h.tine('pluck', s % 2 ? 2 : 0, 'bow', drone, t + rnd(0, 0.005), FEET[pacing ? 1 : bar % 2][s] * rnd(0.9, 1.08));
    else if (s % 3 === 0) h.tine('pluck', s ? 2 : 0, 'pluck', s ? fifth(chord, root + 12) : root + 12, t, 0.4);
    if (!rest) { if (s === 0 || s === 3) h.air('perc', s ? 2 : 0, 'tick', t, s ? 0.2 : 0.3, s ? 0.9 : 1.15); if (bar % 4 === 3 && s > 3) h.air('perc', 1, 'tick', t, 0.18, 1.2); }
    if (!dark) return;
    const notes = spread(chord, 57, 6);
    if (rest && s) h.tine('echo', s % 3 as 0 | 1 | 2, 'pluck', notes[[0, 1, 2, 4, 3, 2][s]], late(t), 0.28 * rnd(0.85, 1.1)); if (!rest && s % 3 === 1) h.tine('echo', 0, 'lute', notes[s === 1 ? 2 : 3], late(t), 0.3 * rnd(0.85, 1.1));
    if (s === 0) h.tine('bass', 1, 'bass', root, t, 0.58, step * 5.6);
    for (const [at, m, len] of legsUnder[bar]) if (at === s) h.wind('counter', 0, rest ? 'strings' : 'clarinet', m, t, len * step * 0.96, 0.9);
    if (s === 0 && rest) h.tine('sparkle', 1, 'bell', low(chord, 45), t, 0.34); if ((s * 5 + bar) % 6 < 1) h.tine('sparkle', s % 2 ? 0 : 2, 'glass', spread(chord, 81, 3)[(s + bar) % 3], late(t), 0.26 * rnd(0.7, 1));
  },
};

// ---------------------------------------------------------------- vigil: the lullaby, four times slower to learn that it is one
const BEATS = [132, 108, 84, 60];
const vigil: Score = {
  bars: 16, steps: 6, step: REST, beat: 3, key: SONG_UP, trim: 1, melody: songTune, counter: songUnder, dusk: songChords,
  mix: { pad: [0.58, 0.8], pluck: [0.56, 0.5], echo: [0.56, 0.45], bass: [0.44, 0], melody: [0.82, 0.22], perc: [0.52, 0.35], counter: [0.42, 0.35], sparkle: [0.36, 0.7] },
  pad: { low: 54, count: 4, attack: 0.35, release: 0.8, level: 0.115 },
  live: { room: p => [0.35, 0.6, 0.85, 1.1][p.heat], moods: [{}, { heat: 1 }, { heat: 2 }, { heat: 3 }, { heat: 3, pass: 1 }] },
  pace: ({ heat }) => bpm(BEATS[heat]),
  levels({ heat }) { return ([
    { pad: 0.35, pluck: 1, echo: 0, bass: 0.7, melody: 1, perc: 1, counter: 0, sparkle: 0.7 }, { pad: 0.6, pluck: 0.85, echo: 0.7, bass: 0.9, melody: 1, perc: 0.7, counter: 0.6, sparkle: 0.4 },
    { pad: 0.8, pluck: 0.5, echo: 0.8, bass: 0.95, melody: 0.7, perc: 0.35, counter: 0.75, sparkle: 0.4 }, { pad: 0.85, pluck: 0.4, echo: 0.85, bass: 0.95, melody: 0.78, perc: 0, counter: 0.8, sparkle: 0.5 }] satisfies Levels[])[heat]; },
  play(h, s, t, { bar, pass, chord, step, heat }) {
    const root = low(chord), notes = spread(chord, 57, 6), tender = heat === 3 && pass % 2 === 1 && bar < 8;
    for (const [at, m, len] of songTune[bar]) if (at === s) {
      const v = (s === 0 ? 0.6 : 0.52) * rnd(0.95, 1.05), when = late(t), dur = len * step;
      if (heat === 0) { h.tine('melody', 1, 'pizz', m + 12, when, v * 1.1); h.tine('melody', 2, 'box', m + 12, when, v * 0.75); h.tine('melody', 0, 'zither', m, when, v * 0.6); }
      else if (heat === 1) { h.tine('melody', 1, 'zither', m + 12, when, v * 0.5); h.tine('melody', 0, 'kalimba', m, when, v * 0.9); h.wind('melody', 1, 'pipe', m, when, dur * 0.92, 0.5); }
      else if (heat === 2) { h.wind('melody', 1, 'clarinet', m, when, dur * 0.95, 0.7); h.tine('melody', 0, 'bowl', m, when, v * 0.7); h.tine('melody', 2, 'box', m, when, v * 0.35); }
      else { h.tine('melody', 1, 'box', m, when, v * (tender ? 0.6 : 0.95)); h.tine('melody', 0, 'bowl', m, when, v * 0.8); if (tender) h.wind('melody', 2, 'strings', m, when, dur, 0.7); if (len >= 3) h.tine('melody', 2, 'glass', m + 12, when + step, v * 0.16); }
    }
    // Feet that cannot keep still, then fewer of them, then only a cradle.
    if (heat < 2) h.tine('pluck', s % 2 ? 2 : 0, 'bow', s % 3 === 1 ? 52 : 45, t + rnd(0, 0.004), FEET[bar % 2][s] * (heat ? 0.8 : 1) * rnd(0.92, 1.07)); else if (s % 3 === 0) h.tine('pluck', s ? 2 : 0, 'pluck', s ? fifth(chord, root + 12) : root + 12, t, 0.42);
    if (heat && s) h.tine('echo', s % 3 as 0 | 1 | 2, heat === 1 ? 'lute' : 'pluck', notes[[0, 1, 2, 4, 3, 2][s]], late(t), (heat === 1 && s % 3 ? 0.24 : 0.32) * rnd(0.85, 1.1));
    if (s === 0) h.tine('bass', 1, 'bass', root, t, 0.6, step * (heat ? 5.6 : 2.7)); if (s === 3 && heat < 2) h.tine('bass', 1, 'bass', fifth(chord, root), t, 0.42, step * 2);
    if (heat) for (const [at, m, len] of songUnder[bar]) if (at === s) h.wind('counter', 0, heat === 1 ? 'clarinet' : 'strings', m, t, len * step, 0.9);
    if (heat < 3) { const hit = s === 0 ? [38, 0.66] : s === 3 ? [45, 0.4] : s === 5 && !heat ? [50, 0.26] : null; if (hit) h.hit('perc', 1, hit[0], t, hit[1] * rnd(0.92, 1.06)); if (heat < 2) h.air('perc', 2, 'shaker', t, (s % 3 ? 0.2 : 0.34) * rnd(0.85, 1.1), 1.1); }
    if (heat === 3 && s === 0 && bar % 2 === 0) h.tine('sparkle', 1, 'bell', low(chord, 45), t, 0.36);
    if ((s * 5 + bar) % 6 < (heat ? 1 : 2)) h.tine('sparkle', s % 2 ? 0 : 2, heat ? 'glass' : 'box', spread(chord, 81, 3)[(s + bar) % 3], late(t), 0.26 * rnd(0.7, 1));
  },
};

/** The places that came with World 2's board, each with everything of its own in one file. */
export const LANDS_TWO: Record<string, Land> = { stare: STARE, sheep: SHEEP, folds: FOLDS, folderol: FOLDEROL, stones: STONES, toes: TOES };
export const NOON: Record<string, Score> = { reef, hours, flats, legs, vigil, paper: PAPER, ...Object.fromEntries(Object.entries(LANDS_TWO).map(([id, l]) => [id, l.score])), ...Object.fromEntries(Object.entries({ ...LANDS_THREE, ...LANDS_FOUR, ...LANDS_FIVE, ...LANDS_SIX, ...LANDS_SEVEN, ...LANDS_EIGHT }).map(([id, l]) => [id, l.score])) };
/** Every piece in the game. */
export const BOOK: Record<string, Score> = { ...SCORES, downs, sorting, fall, hauler, tallow, hats, ...HOUSE_SCORES, ...NOON };

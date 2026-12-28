/** World 4, "The Tall Morning": the music of its nine places. All original.
 * They share one tune, "One Note Taller" (`TALLER`): it always sets out in the same way, and each time it gets one note further up than the time before: F, G, A, B, C and D. Nobody has told it to stop.
 *   grass    the tune itself, on feet: lute, plucked bass, pipe
 *   dew      "Round Water", in six: harp and glass, and one note that is a little too high, as in a drop
 *   pots     "The Heavier Goes Down", swung: whenever the clarinet goes up, the bass goes down
 *   comb     "Keep Your Voice Down": bows that hum, and a box
 *   roots    "Under Everything", in seven, because nobody down there has counted
 *   clocks   "Blow, and Count": a waltz with a clock in it, for flute and harp
 *   weather  "She Is In, He Is Out": the same eight bars for rain and for sun, and the little house decides which
 *   sizes    "Far Too Big, Far Too Small": two bars for the horn, and the same again for a whistle, twice as quick
 *   tobias   "Mind the Foot": the tune very slowly, for something very large that means well
 * In all of them the players come one after another as the flowers wake (`grown`). The encounters are in audio-tall-bouts.ts, the common sounds in audio-tall-fx.ts. Everything is written in D. */
import type { Levels, Mood, Score } from './audio-pieces';
import { chord, line, spread, tune, type Chord, type Note } from './audio-score';

export const rnd = (a: number, b: number) => a + Math.random() * (b - a), late = (t: number) => t + rnd(0, 0.009);
export const H: Record<string, Chord> = {
  D: chord('D2', 'D F# A'), D6: chord('D2', 'D F# A B'), Dj: chord('D2', 'D F# A C#'), 'D/F#': chord('F#1', 'D F# A'), G: chord('G1', 'G B D'), Gj: chord('G1', 'G B D F#'), 'G/B': chord('B1', 'G B D'), Em: chord('E2', 'E G B'), Em7: chord('E2', 'E G B D'), 'F#m': chord('F#1', 'F# A C#'),
  A: chord('A1', 'A C# E'), A7: chord('A1', 'A C# E G'), As: chord('A1', 'A D E'), 'A/C#': chord('C#2', 'A C# E'), Bm: chord('B1', 'B D F#'), 'Bm/A': chord('A1', 'B D F#'), 'E/D': chord('D2', 'E G# B'), E: chord('E2', 'E G# B'), E7: chord('E2', 'E G# B D'), 'F#': chord('F#1', 'F# A# C#'), 'F#7': chord('F#1', 'F# A# C# E'), Bb: chord('Bb1', 'Bb D F'), C: chord('C2', 'C E G'), Gm: chord('G1', 'G Bb D'),
};
const none: Levels = { pad: 0, pluck: 0, echo: 0, bass: 0, melody: 0, perc: 0, counter: 0, sparkle: 0 };
export const on = (l: Partial<Levels>): Levels => ({ ...none, ...l });
/** How far a layer has come in, when the first flower has it at `a` and it is all there at `b`. */
const come = (p: number, a: number, b: number) => { const u = Math.max(0, Math.min(1, (p - a) / (b - a))); return u * u * (3 - 2 * u); };
/** Everybody waits for a flower: from `few`, the players who are there at the start, to `all`. */
export const grown = (few: Partial<Levels>, all: Partial<Levels>, order: Partial<Record<keyof Levels, readonly [number, number]>> = {}) => (p: Mood): Levels => {
  const a = on(few), b = on(all); for (const k in b) { const l = k as keyof Levels, [x, y] = order[l] ?? [0, 0.8]; a[l] += (b[l] - a[l]) * (p.dawn > 0 ? 1 : come(p.progress, x, y)); } if (p.dawn > 0) a.perc *= 0.4; return a;
};
/** The moods whose sounds have to be ready. */
export const GROWN: Partial<Mood>[] = [{}, { progress: 1 }];
/** The bass of a chord where a bass can be heard, and what lies a fifth above it. */
export const root = (c: Chord, from = 31) => { let m = c.bass; while (m < from) m += 12; return m; };
export const fifth = (c: Chord, r: number) => (c.pcs.includes((r + 7) % 12) ? r + 7 : r + 12);
const starts = (bar: readonly Note[], s: number) => bar.filter(q => q[0] === s);

/** One note taller each time. */
export const TALLER = `D5:2 A4:1 D5:1 F#5:4 | E5:3 D5:1 B4:4 | D5:2 A4:1 D5:1 G5:4 | F#5:3 E5:1 C#5:2 A4:2
  | D5:2 A4:1 D5:1 A5:4 | B5:3 A5:1 F#5:2 D5:2 | E5:2 F#5:1 G5:1 F#5:2 E5:2 | A4:6 -:2
  | D5:2 A4:1 D5:1 B5:4 | A5:3 F#5:1 D5:4 | E5:2 B4:1 E5:1 C#6:4 | B5:3 A5:1 F#5:4
  | D5:2 A4:1 D5:1 D6:4 | C#6:2 B5:1 A5:1 F#5:2 E5:2 | G5:2 F#5:1 E5:1 F#5:2 C#5:2 | D5:6 -:2`;
export const TALLER_CHORDS = 'D G Em7 A D/F# G Em7 A G D A Bm G D/F# As D', TALLER_LOW = `F#4:4 A3:4 | B3:8 | B3:4 D4:4 | C#4:4 E4:4 | A3:4 D4:4 | D4:8 | G3:4 B3:4 | C#4:4 E4:4 | D4:8 | F#4:4 A3:4 | C#4:8 | D4:4 B3:4 | G3:4 B3:4 | A3:4 D4:4 | D4:4 C#4:4 | A3:8`;

const grass: Score = {
  bars: 24, steps: 8, step: 0.243, beat: 2, key: 2, trim: 1, melody: tune(`${TALLER} | A5:2 F#5:1 A5:1 G5:2 E5:2 | F#5:3 G5:1 A5:4 | B5:2 G5:1 B5:1 A5:2 F#5:2 | E5:6 -:2 | D5:1 E5:1 F#5:2 -:2 A5:2 | B5:2 A5:1 G5:1 F#5:2 D5:2 | E5:2 G5:2 F#5:1 E5:1 C#5:2 | A4:2 B4:2 C#5:4`),
  counter: tune(`${TALLER_LOW} | C#4:4 E4:4 | D4:4 F#4:4 | G4:4 D4:4 | C#4:4 A3:4 | F#4:8 | D4:8 | B3:4 G3:4 | E4:4 C#4:4`), dusk: line(`${TALLER_CHORDS} A D G A Bm G Em7 A7`, H),
  mix: { pad: [0.42, 0.8], pluck: [0.5, 0.55], echo: [0.42, 0.7], bass: [0.56, 0], melody: [0.72, 0.14], perc: [0.5, 0.45], counter: [0.42, 0.4], sparkle: [0.34, 0.8] }, pad: { low: 54, count: 4, attack: 0.7, release: 1.1, level: 0.09 },
  live: { room: () => 0.5, moods: GROWN, slow: 0.7 },
  levels: grown({ pad: 0.5, pluck: 0.9, bass: 0.9, melody: 0.95, perc: 0.35 }, { pad: 0.8, pluck: 1, echo: 0.9, bass: 1, melody: 1, perc: 1, counter: 0.9, sparkle: 0.8 }, { perc: [0, 0.4], echo: [0.15, 0.5], counter: [0.35, 0.8] }),
  play(h, s, t, { bar, pass, chord: c, step, on: o }) {
    const r = root(c), n = spread(c, 57, 5), b = bar >= 16;
    if (s === 0) h.tine('bass', 1, 'pizz', r + (r < 36 ? 12 : 0), t, 0.62); if (s === 0) h.tine('bass', 1, 'bass', r, t, 0.36, step * 2.6); if (s === 4) h.tine('bass', 1, 'pizz', fifth(c, r) + (r < 36 ? 0 : -12 + 12), t, 0.42); if (s === 7 && bar % 4 === 3) h.tine('bass', 1, 'pizz', r + 12, t, 0.26);
    if (s === 2 || s === 6 || s === 5 && bar % 2) for (let k = 0; k < 3; k++) h.tine('pluck', s === 2 ? 0 : 2, 'lute', n[k + (s === 5 ? 1 : 0)], late(t) + k * 0.012, (s === 5 ? 0.12 : 0.24) * rnd(0.9, 1.06), step * 1.2);
    for (const [, m, len] of starts(grass.melody[bar], s)) { const d = len * step * 0.92, v = rnd(0.94, 1.05); h.wind('melody', 1, pass % 2 && !b ? 'clarinet' : 'pipe', pass % 2 && !b ? m - 12 : m, late(t), d, 0.7 * v); h.tine('melody', 1, 'marimba', m, late(t), 0.4 * v); }
    if (o.counter > 0.01) for (const [, m, len] of starts(grass.counter[bar], s)) h.wind('counter', 0, 'strings', m, t, len * step * 0.97, 0.8);
    // Blades: a quick run up, wherever the tune holds its new note.
    if (o.echo > 0.01 && !b && s >= 5 && bar % 2 === 0) h.tine('echo', s % 2 ? 2 : 0, 'marimba', spread(c, 74, 3)[s - 5], late(t), 0.2 + 0.03 * (s - 5));
    h.air('perc', 2, 'shaker', t, (s % 2 ? 0.09 : 0.18) * rnd(0.85, 1.1)); if (s === 0) h.hit('perc', 1, 38, t, 0.44); if (s === 4) h.air('perc', 0, 'brush', t, 0.2, 1.2); if (s === 3 && bar % 2) h.hit('perc', 1, 45, t, 0.2);
    if ((s * 5 + bar * 3) % 11 === 0) h.tine('sparkle', s % 2 ? 0 : 2, 'glass', spread(c, 81, 3)[bar % 3], late(t), 0.22 * rnd(0.7, 1));
  },
};

const DEW = `-:2 A4:1 D5:3 | F#5:4 E5:2 | G#5:3 F#5:1 E5:2 | B4:6 | -:2 A4:1 E5:3 | F#5:2 A5:2 G#5:2 | B5:3 A5:1 F#5:2 | E5:6
  | -:2 F#5:1 B5:3 | A5:3 F#5:1 D5:2 | E5:2 G5:2 B5:2 | A5:6 | G5:3 F#5:1 D5:2 | B4:3 D5:1 F#5:2 | E5:3 D5:1 C#5:2 | D5:6`;
const dew: Score = {
  bars: 16, steps: 6, step: 0.262, beat: 3, key: 5, trim: 1.06, melody: tune(DEW, 6), counter: tune('F#4:6 | A4:6 | B4:6 | G#4:6 | F#4:6 | A4:4 B4:2 | B4:3 G#4:3 | B3:6 | D4:6 | F#4:6 | G4:6 | D4:3 C#4:3 | B3:6 | D4:6 | C#4:3 E4:3 | F#4:6', 6),
  dusk: line('Dj D E/D E/D D D E/D E/D Bm D Em7 As G Gj A7 D', H), mix: { pad: [0.5, 0.9], pluck: [0.5, 0.7], echo: [0.42, 0.8], bass: [0.46, 0], melody: [0.76, 0.2], perc: [0.42, 0.8], counter: [0.42, 0.5], sparkle: [0.38, 0.9] }, pad: { low: 54, count: 5, attack: 1.2, release: 1.7, level: 0.1 },
  live: { room: p => 1 + 0.15 * (p.cue ?? 0), moods: [{}, { progress: 1 }, { progress: 1, cue: 1 }], slow: 0.35 },
  levels: p => { const l = grown({ pad: 0.8, pluck: 0.8, bass: 0.7, melody: 0.85, sparkle: 0.3 }, { pad: 0.95, pluck: 1, echo: 0.8, bass: 0.9, melody: 1, perc: 0.8, counter: 0.9, sparkle: 0.9 })(p); /* in a drop: the glass is close, the rest is outside */ if (p.cue) { l.pluck *= 0.45; l.bass *= 0.6; l.perc = 0; l.sparkle = 1; l.echo = 1; } return l; },
  play(h, s, t, { bar, chord: c, step, on: o, cue }) {
    const n = spread(c, 50, 8), r = root(c); if (s === 0) h.tine('bass', 1, 'bass', r, t, 0.5, step * 5.6);
    // It runs up a stalk, and drips down on the other side.
    h.tine('pluck', (s % 3) as 0 | 1 | 2, 'harp', n[(bar % 2 ? [6, 5, 4, 3, 2, 1] : [0, 2, 3, 4, 5, 6])[s]], late(t), (s % 3 ? 0.2 : 0.3) * rnd(0.9, 1.06));
    for (const [, m, len] of starts(dew.melody[bar], s)) { const v = rnd(0.95, 1.05); h.wind('melody', 1, cue ? 'glassy' : 'alto', m, late(t), len * step * 0.96, 0.62 * v); h.tine('melody', 2, 'bowl', m, late(t), 0.36 * v); }
    if (o.counter > 0.01) for (const [, m, len] of starts(dew.counter[bar], s)) h.wind('counter', 0, 'rim', m, t, len * step, 0.8);
    if (s === (bar * 5 + 2) % 6) h.air('perc', bar % 2 ? 2 : 0, 'drop', late(t), 0.24 * rnd(0.7, 1), 2 ** ((spread(c, 79, 3)[bar % 3] - 84) / 12));
    if (o.echo > 0.01 && s === 4 && bar % 2) for (let k = 0; k < 3; k++) h.tine('echo', k as 0 | 1 | 2, 'glass', spread(c, 81, 3)[2 - k], t + k * 0.11, 0.17);
    if ((s * 7 + bar * 5) % 13 === 0) h.tine('sparkle', s % 2 ? 0 : 2, 'glass', spread(c, 78, 4)[(s + bar) % 4], late(t), 0.24 * rnd(0.7, 1));
  },
};

const POTS = `B4:1 -:1 D5:1 F#5:3 E5:2 | D5:2 E5:1 B4:5 | B4:1 -:1 D5:1 G5:3 F#5:2 | E5:6 -:2 | B4:1 -:1 D5:1 A5:3 G5:2 | F#5:2 G5:1 D5:5 | E5:2 F#5:1 G5:2 E5:1 C#5:2 | B4:6 -:2
  | D5:2 B4:1 D5:2 E5:1 F#5:2 | A5:3 F#5:5 | E5:2 C#5:1 E5:2 F#5:1 G5:2 | B5:3 A5:5 | G5:2 F#5:1 E5:2 D5:1 B4:2 | C#5:3 E5:1 A5:4 | G5:1 F#5:1 E5:2 C#5:2 A#4:2 | B4:6 -:2`;
const pots: Score = {
  bars: 16, steps: 8, step: 0.236, beat: 2, key: 3, trim: 1.04, melody: tune(POTS), counter: tune('F#4:4 D4:4 | B3:8 | D4:4 B3:4 | G3:8 | F#4:4 A4:4 | A3:8 | G3:4 E4:4 | D4:8 | B3:4 D4:4 | D4:8 | C#4:4 E4:4 | D4:8 | D4:4 B3:4 | A3:8 | A#3:4 C#4:4 | D4:8'),
  dusk: line('Bm Bm/A Gj Em7 Bm D A7 Bm G D A Bm Em7 A F#7 Bm', H), mix: { pad: [0.36, 0.7], pluck: [0.52, 0.5], echo: [0.42, 0.7], bass: [0.6, 0], melody: [0.72, 0.16], perc: [0.56, 0.6], counter: [0.42, 0.4], sparkle: [0.3, 0.8] }, pad: { low: 52, count: 3, attack: 0.6, release: 0.9, level: 0.08 },
  live: { room: () => 0.35, moods: GROWN, slow: 0.6 }, levels: grown({ pad: 0.3, pluck: 0.8, bass: 1, melody: 0.9, perc: 0.6 }, { pad: 0.6, pluck: 1, echo: 0.9, bass: 1, melody: 1, perc: 1, counter: 0.9, sparkle: 0.6 }),
  play(h, s, t0, { bar, pass, chord: c, step, on: o }) {
    const t = t0 + (s % 2 ? step * 0.3 : 0), r = root(c), n = spread(c, 57, 4);
    // Down goes the bass, a stair at a time, whatever the others do.
    const down = [0, -1, 7, -1, 5, -1, 3, -1][s]; if (down >= 0) { const m = s ? spread(c, r, 5)[[0, 0, 3, 0, 2, 0, 1][s]] : r + 12 > 45 ? r : r + 12; h.tine('bass', 1, 'pizz', m < 38 ? m + 12 : m, t, s ? 0.4 : 0.6); if (!s) h.tine('bass', 1, 'bass', r, t, 0.32, step * 2); }
    if (s === 2 || s === 6) for (const k of [1, 2]) h.tine('pluck', s === 2 ? 0 : 2, 'lute', n[k], late(t) + k * 0.01, 0.22, step * 0.9); if (s === 3 || s === 7) h.tine('pluck', 1, 'pizz', n[3], late(t), 0.16);
    for (const [, m, len] of starts(pots.melody[bar], s)) { const v = rnd(0.94, 1.05); h.wind('melody', 1, 'clarinet', m, late(t), len * step * 0.86, 0.78 * v); if (pass % 2 || bar > 7) h.tine('melody', 2, 'block', m, late(t), 0.26 * v, 0.5); }
    if (o.counter > 0.01) for (const [, m, len] of starts(pots.counter[bar], s)) h.wind('counter', 0, 'horn', m, t, len * step * 0.8, 0.66);
    // Flowerpots, knocked with a trowel.
    if (s === 0 || s === 5) h.tine('perc', 0, 'wood', s ? 57 : 50, t, 0.24, 0.3); if (s === 2 || s === 6) h.air('perc', 2, 'brush', t, 0.18, 1.1); if (s % 2) h.air('perc', 1, 'tick', t, 0.08, 1.2); if (s === 7 && bar % 4 === 3) h.tine('perc', 2, 'wood', 62, t, 0.26, 0.3);
    if (o.echo > 0.01 && bar % 4 === 3 && s < 6 && s % 2 === 0) h.tine('echo', s === 2 ? 0 : 2, 'marimba', spread(c, 69, 4)[3 - s / 2], late(t), 0.26); if (bar % 4 === 1 && s === 6) h.tine('sparkle', 0, 'desk', spread(c, 78, 2)[1], late(t), 0.12);
  },
};

const COMB = `F#5:3 B4:3 | D5:3 C#5:3 | B4:3 F#5:3 | E5:6 | G5:3 F#5:3 | D5:3 E5:3 | C#5:3 A#4:3 | B4:6 | B4:1 C#5:1 D5:1 F#5:3 | G5:3 B5:3 | A5:1 G5:1 F#5:1 E5:3 | F#5:6 | G5:1 F#5:1 E5:1 D5:3 | E5:1 D5:1 C#5:1 B4:3 | A#4:3 C#5:3 | B4:6`;
const comb: Score = {
  bars: 16, steps: 6, step: 0.2, beat: 3, key: -2, trim: 1.06, melody: tune(COMB, 6), counter: tune('B3:6 | F#4:6 | D4:6 | G4:6 | B3:6 | B3:6 | F#4:6 | D4:6 | F#4:6 | D4:6 | C#4:6 | D4:6 | B3:6 | G3:6 | E4:6 | D4:6', 6),
  dusk: line('Bm Bm/A G Em Em7 G F#7 Bm Bm G A7 D Gj Em F#7 Bm', H), mix: { pad: [0.5, 0.9], pluck: [0.5, 0.7], echo: [0.4, 0.8], bass: [0.54, 0], melody: [0.7, 0.25], perc: [0.4, 0.5], counter: [0.46, 0.5], sparkle: [0.36, 0.8] }, pad: { low: 47, count: 4, attack: 1, release: 1.3, level: 0.11 },
  live: { room: () => 0.75, moods: GROWN, slow: 0.7 }, levels: grown({ pad: 0.9, pluck: 0.65, bass: 0.8, melody: 0.8 }, { pad: 1, pluck: 1, echo: 0.8, bass: 1, melody: 1, perc: 0.8, counter: 1, sparkle: 0.8 }),
  play(h, s, t, { bar, pass, chord: c, step, on: o }) {
    const r = root(c), n = spread(c, 47, 6); if (s === 0) h.tine('bass', 1, 'bass', r, t, 0.54, step * 5); if (s === 3 && bar % 2) h.tine('bass', 1, 'bass', fifth(c, r), t, 0.3, step * 2.4);
    // Six wings to a cell.
    h.tine('pluck', (s % 3) as 0 | 1 | 2, 'bow', n[[0, 2, 1, 3, 1, 2][s]], late(t), (s % 3 ? 0.17 : 0.28) * rnd(0.9, 1.08));
    for (const [, m, len] of starts(comb.melody[bar], s)) { const v = rnd(0.94, 1.05); h.tine('melody', bar % 2 ? 2 : 0, 'box', m, late(t), 0.6 * v); h.tine('melody', 1, 'kalimba', m - 12, late(t), 0.4 * v); if (pass % 2 && len > 2) h.wind('melody', 1, 'glassy', m, t, len * step * 0.9, 0.36 * v); }
    if (o.counter > 0.01) for (const [, m, len] of starts(comb.counter[bar], s)) h.wind('counter', 0, 'strings', m, t, len * step * 0.98, 0.85);
    if (s === 0) h.hit('perc', 1, 38, t, 0.32); if (s === 3) h.air('perc', 2, 'brush', t, 0.12, 0.8); if (o.echo > 0.01 && s === 5 && bar % 2) h.tine('echo', 2, 'box', spread(c, 78, 2)[0], late(t), 0.2); if (s === 2 && bar % 4 === 2) h.tine('sparkle', 0, 'glass', spread(c, 81, 3)[bar % 3], late(t), 0.24);
  },
};

const ROOTS = `B4:3 D5:2 E5:2 | F#5:5 E5:2 | D5:3 B4:2 A4:2 | B4:7 | B4:3 D5:2 E5:2 | G5:3 F#5:2 E5:2 | F#5:3 D5:2 B4:2 | E5:7 | A5:3 F#5:2 D5:2 | G5:5 E5:2 | F#5:3 D5:2 B4:2 | C#5:7 | D5:3 E5:2 F#5:2 | A5:3 G5:2 E5:2 | C#5:3 D5:2 C#5:2 | B4:7`;
const roots: Score = {
  bars: 16, steps: 7, step: 0.214, beat: 7, key: -4, trim: 1.08, melody: tune(ROOTS, 7), counter: tune('F#3:7 | A3:7 | B3:3 G3:4 | F#3:7 | D4:7 | B3:7 | F#3:7 | G#3:7 | F#3:7 | B3:7 | D4:3 B3:4 | E4:7 | F#4:7 | E4:7 | A3:7 | D4:7', 7),
  dusk: line('Bm D G Bm Bm Em7 Bm E D Em Bm A D A7 A Bm', H), mix: { pad: [0.5, 0.8], pluck: [0.54, 0.5], echo: [0.42, 0.8], bass: [0.58, 0], melody: [0.76, 0.16], perc: [0.56, 0.6], counter: [0.46, 0.4], sparkle: [0.34, 0.8] }, pad: { low: 45, count: 4, attack: 1, release: 1.4, level: 0.1 },
  live: { room: () => 0.95, moods: GROWN, slow: 0.7 }, levels: grown({ pad: 0.7, pluck: 0.8, bass: 1, melody: 0.85, perc: 0.5 }, { pad: 0.9, pluck: 1, echo: 0.9, bass: 1, melody: 1, perc: 1, counter: 0.9, sparkle: 0.8 }),
  play(h, s, t, { bar, chord: c, step, on: o }) {
    const r = root(c), n = spread(c, 50, 5); if (s === 0 || s === 3 || s === 5) h.tine('bass', 1, 'felt', s === 3 ? fifth(c, r) : r, t, s ? 0.42 : 0.7, step * 2); if (s === 0) h.tine('bass', 1, 'bass', r, t, 0.36, step * 3);
    if (s !== 0 && s !== 3 && s !== 5) h.tine('pluck', s < 3 ? 0 : 2, 'felt', n[s % 4 + 1], late(t), 0.24 * rnd(0.9, 1.05));
    for (const [, m, len] of starts(roots.melody[bar], s)) { const v = rnd(0.94, 1.04); h.wind('melody', 1, 'horn', m - 12, late(t), len * step * 0.92, 0.72 * v); h.tine('melody', 2, 'kalimba', m, late(t), 0.42 * v); }
    if (o.counter > 0.01) for (const [, m, len] of starts(roots.counter[bar], s)) h.wind('counter', 0, 'strings', m, t, len * step * 0.96, 0.8);
    if (s === 0) h.hit('perc', 1, 38, t, 0.5); if (s === 3 || s === 5) h.tine('perc', s === 3 ? 0 : 2, 'wood', s === 3 ? 50 : 54, t, 0.2, 0.3); if (s % 2) h.air('perc', 2, 'shaker', t, 0.1, 0.8);
    if (o.echo > 0.01 && bar % 4 === 3 && s > 1) h.tine('echo', s % 2 ? 0 : 2, 'marimba', spread(c, 62, 5)[s - 2], late(t), 0.18 + 0.02 * s); if (s === bar * 3 % 7 && bar % 2) h.air('sparkle', 2, 'drop', late(t), 0.2, 2 ** ((spread(c, 74, 2)[1] - 84) / 12)); if (s === 4 && bar % 4 === 1) h.tine('sparkle', 0, 'glass', spread(c, 78, 3)[1], late(t), 0.22);
  },
};

const CLOCKS = `A4:2 D5:2 E5:2 | F#5:4 A5:2 | G5:2 E5:2 B4:2 | E5:6 | A4:2 D5:2 F#5:2 | B5:4 A5:2 | G5:1 F#5:1 E5:2 G5:2 | F#5:6 | B5:2 F#5:2 D5:2 | A5:4 F#5:2 | G5:2 D5:2 B4:2 | C#5:4 E5:2 | D5:2 F#5:2 A5:2 | D6:4 B5:2 | A5:2 G5:2 C#5:2 | D5:6`;
const clocks: Score = {
  bars: 16, steps: 6, step: 0.226, beat: 2, key: 7, trim: 1.04, melody: tune(CLOCKS, 6), counter: tune('F#4:6 | D4:6 | B3:6 | C#4:6 | D4:6 | G4:6 | B3:6 | D4:6 | F#4:6 | D4:6 | G4:6 | E4:6 | F#4:6 | G4:6 | E4:6 | F#4:6', 6),
  dusk: line('D Dj Em A D Gj Em7 D Bm D G A D/F# G A7 D', H), mix: { pad: [0.46, 0.9], pluck: [0.5, 0.7], echo: [0.4, 0.8], bass: [0.44, 0], melody: [0.74, 0.18], perc: [0.44, 0.7], counter: [0.42, 0.45], sparkle: [0.38, 0.9] }, pad: { low: 54, count: 4, attack: 1, release: 1.4, level: 0.09 },
  live: { room: () => 0.85, moods: GROWN, slow: 0.7 }, levels: grown({ pad: 0.7, pluck: 0.8, bass: 0.7, melody: 0.9, perc: 0.7 }, { pad: 0.9, pluck: 1, echo: 0.9, bass: 0.9, melody: 1, perc: 0.9, counter: 0.9, sparkle: 1 }),
  play(h, s, t, { bar, pass, chord: c, step, on: o }) {
    const r = root(c), n = spread(c, 57, 5); if (s === 0) h.tine('bass', 1, 'bass', r, t, 0.5, step * 4); if (s === 2 || s === 4) { h.tine('pluck', s === 2 ? 0 : 2, 'harp', n[s === 2 ? 1 : 2], late(t), 0.28); h.tine('pluck', s === 2 ? 0 : 2, 'harp', n[3], late(t) + 0.012, 0.2); }
    for (const [, m, len] of starts(clocks.melody[bar], s)) { const v = rnd(0.94, 1.05); h.wind('melody', 1, pass % 2 ? 'whistle' : 'alto', m, late(t), len * step * 0.95, 0.68 * v); h.tine('melody', 0, 'box', m, late(t), 0.26 * v); }
    if (o.counter > 0.01) for (const [, m, len] of starts(clocks.counter[bar], s)) h.wind('counter', 2, 'strings', m, t, len * step * 0.98, 0.7);
    // It ticks on every beat, and has no idea what the time is.
    if (s % 2 === 0) h.air('perc', bar % 2 !== +(s === 2) ? 0 : 2, 'tick', t, s ? 0.14 : 0.2, s ? 0.86 : 0.7); if (s === 0 && bar % 4 === 0) h.tine('perc', 1, 'desk', spread(c, 74, 1)[0], t, 0.1);
    // Seeds.
    if (o.echo > 0.01 && bar % 4 === 1) h.tine('echo', s % 2 ? 2 : 0, 'glass', spread(c, 74, 6)[s], late(t), 0.15 + 0.01 * s); if (bar % 2 && s === 5) h.tine('sparkle', 2, 'glass', spread(c, 83, 2)[bar % 2], late(t), 0.2); if (bar % 4 === 2 && s === 3) h.tine('sparkle', 0, 'harp', spread(c, 81, 2)[0], late(t), 0.2);
  },
};

/** Eight bars that can be had in two ways. In the rain they are minor, and drip. */
const FAIR = tune(`D5:1 -:1 F#5:1 A5:1 F#5:2 D5:2 | E5:1 -:1 G5:1 B5:1 A5:4 | F#5:1 -:1 A5:1 D6:1 A5:2 F#5:2 | E5:2 F#5:1 G5:1 E5:4 | D5:1 -:1 F#5:1 A5:1 B5:2 A5:2 | G5:1 F#5:1 E5:2 B5:4 | A5:2 G5:1 F#5:1 E5:2 C#5:2 | D5:6 -:2`);
const FOUL = tune(`B4:1 -:1 D5:1 F#5:1 D5:2 B4:2 | C#5:1 -:1 E5:1 G5:1 F#5:4 | D5:1 -:1 F#5:1 B5:1 F#5:2 D5:2 | C#5:2 D5:1 E5:1 C#5:4 | B4:1 -:1 D5:1 F#5:1 G5:2 F#5:2 | E5:1 D5:1 C#5:2 G5:4 | F#5:2 E5:1 D5:1 C#5:2 A#4:2 | B4:6 -:2`);
const FAIR_BARS = line('D A D A D Em A7 D', H), FOUL_BARS = line('Bm F#7 Bm F#m G Em F#7 Bm', H);
export function house(key: number, step: number, wetNow: (p: Mood) => boolean, levels: Score['levels'], moods: Partial<Mood>[], hot = false): Score {
  const score: Score = {
    bars: 8, steps: 8, step, beat: 2, key, trim: 1.04, melody: FAIR, counter: FOUL, dusk: FAIR_BARS, harmony: p => (wetNow(p) ? FOUL_BARS : FAIR_BARS),
    mix: { pad: [0.42, 0.8], pluck: [0.5, 0.6], echo: [0.42, 0.8], bass: [0.56, 0], melody: [0.72, 0.2], perc: [0.5, 0.6], counter: [0.42, 0.4], sparkle: [0.36, 0.8] }, pad: { low: 52, count: 4, attack: 0.6, release: 1, level: 0.09 },
    live: { room: p => (wetNow(p) ? 0.85 : 0.45), moods, slow: 0.5 }, levels,
    play(h, s, t, p) {
      const { bar, pass, chord: c, on: o } = p, wet = c === FOUL_BARS[bar], r = root(c), n = spread(c, 57, 4), len8 = p.step;
      if (s === 0) { h.tine('bass', 1, 'pizz', r < 36 ? r + 12 : r, t, 0.56); h.tine('bass', 1, 'bass', r, t, 0.34, len8 * 3); } if (s === 4) h.tine('bass', 1, 'pizz', fifth(c, r), t, 0.42);
      if (s === 2 || s === 6) for (const k of [0, 2]) h.tine('pluck', s === 2 ? 0 : 2, wet ? 'pizz' : 'zither', n[k], late(t) + k * 0.006, wet ? 0.28 : 0.2, len8);
      // She has the clarinet and he has the pipe. Neither has ever heard the other.
      for (const [, m, len] of starts((wet ? FOUL : FAIR)[bar], s)) { const v = rnd(0.94, 1.05); if (wet) { h.wind('melody', 0, 'clarinet', m, late(t), len * len8 * 0.88, 0.76 * v); h.tine('melody', 0, 'felt', m, late(t), 0.34 * v); } else { h.wind('melody', 2, 'pipe', m, late(t), len * len8 * 0.88, 0.7 * v); h.tine('melody', 2, 'marimba', m, late(t), 0.36 * v); } }
      if (o.counter > 0.01 && s % 4 === 0) h.wind('counter', wet ? 0 : 2, 'strings', n[s ? 1 : 2], t, len8 * 3.8, 0.7);
      if (s % 2 === 0) h.air('perc', s % 4 ? 2 : 0, 'tick', t, s % 4 ? 0.16 : 0.22, s % 4 ? 0.8 : 1); if (hot) { if (s % 4 === 0) h.hit('perc', 1, s ? 45 : 38, t, s ? 0.34 : 0.5); if (s % 2) h.air('perc', 2, 'shaker', t, 0.14); } else if (s === 0) h.hit('perc', 1, 45, t, 0.2);
      if (wet) { if ((s * 3 + bar) % 4 === 0) h.air('sparkle', s % 2 ? 0 : 2, 'drop', late(t), 0.2 * rnd(0.6, 1), 2 ** ((spread(c, 76, 3)[(s + bar) % 3] - 84) / 12)); } else if ((s * 3 + bar) % 8 === 0) h.tine('sparkle', 2, 'glass', spread(c, 81, 3)[bar % 3], late(t), 0.24);
      // The little doors.
      if (o.echo > 0.01 && bar === 7 && s >= 4 && s < 7 && s !== 5) h.wind('echo', 1, 'owl', wet ? (s === 4 ? 78 : 74) : s === 4 ? 81 : 78, t, len8 * 1.6, 0.6); void pass;
    },
  };
  return score;
}
const weather = house(1, 0.213, p => !!p.cue, grown({ pad: 0.5, pluck: 0.85, bass: 0.95, melody: 0.9, perc: 0.7, sparkle: 0.5 }, { pad: 0.8, pluck: 1, echo: 1, bass: 1, melody: 1, perc: 1, counter: 0.9, sparkle: 0.9 }), [{}, { cue: 1 }, { progress: 1 }, { progress: 1, cue: 1 }]);

/** Two bars with great care, and the same in a hurry. */
const BIG = tune(`D4:4 A4:4 | F#4:3 E4:1 D4:4 | -:8 | -:8 | E4:4 B4:4 | G4:3 F#4:1 E4:4 | -:8 | -:8 | F#4:4 D5:4 | B4:3 A4:1 G4:4 | -:8 | -:8 | A4:2 G4:2 F#4:2 E4:2 | D4:4 A3:4 | B3:2 C#4:2 D4:2 E4:2 | D4:8`);
const TINY = tune(`-:8 | -:8 | D6:1 A5:1 D6:1 F#6:1 A5:2 F#5:2 | F#5:1 E5:1 D5:2 -:4 | -:8 | -:8 | E5:1 B5:1 E6:1 B5:1 G5:2 E5:2 | A5:1 G5:1 E5:2 -:4 | -:8 | -:8 | F#5:1 D6:1 F#5:1 D6:1 B5:1 A5:1 F#5:2 | B5:1 A5:1 G5:2 -:4 | D6:1 C#6:1 B5:1 A5:1 G5:1 F#5:1 E5:2 | F#5:2 A5:2 D6:4 | G5:1 F#5:1 E5:1 D5:1 E5:1 F#5:1 G5:2 | F#5:2 A5:2 D6:4`);
const sizes: Score = {
  bars: 16, steps: 8, step: 0.225, beat: 2, key: -2, trim: 1.04, melody: BIG, counter: TINY, dusk: line('D D D D Em Em Em A7 Bm G Bm G A D G D', H),
  mix: { pad: [0.42, 0.8], pluck: [0.5, 0.6], echo: [0.42, 0.7], bass: [0.6, 0], melody: [0.74, 0.12], perc: [0.52, 0.6], counter: [0.6, 0.5], sparkle: [0.36, 0.9] }, pad: { low: 52, count: 3, attack: 0.7, release: 1, level: 0.09 },
  live: { room: () => 0.55, moods: GROWN, slow: 0.6 }, levels: grown({ pad: 0.5, pluck: 0.8, bass: 1, melody: 1, perc: 0.6, counter: 0.9 }, { pad: 0.8, pluck: 1, echo: 0.9, bass: 1, melody: 1, perc: 1, counter: 1, sparkle: 0.8 }),
  play(h, s, t, { bar, pass, chord: c, step, on: o }) {
    const r = root(c), n = spread(c, 57, 4), big = bar > 11 || bar % 4 < 2, small = bar > 11 || !big;
    if (big && s % 4 === 0) { h.tine('bass', 1, 'bass', s ? fifth(c, r) : r, t, s ? 0.42 : 0.62, step * 3.6); h.hit('perc', 1, 38, t, s ? 0.3 : 0.56); } if (small && s % 2 === 0) { h.tine('bass', 1, 'pizz', s % 4 ? fifth(c, r) + 12 : r + 12, t, 0.34); h.air('perc', s % 4 ? 2 : 0, 'tick', t, 0.2, 1.4); }
    if (big && (s === 2 || s === 6)) h.tine('pluck', 0, 'felt', n[1], late(t), 0.28); if (big && (s === 2 || s === 6)) h.tine('pluck', 2, 'felt', n[2], late(t), 0.22); if (small && s % 2) h.tine('pluck', s % 4 === 1 ? 0 : 2, 'pizz', n[(s >> 1) % 4] + 12, late(t), 0.18);
    for (const [, m, len] of starts(BIG[bar], s)) { h.wind('melody', 1, 'horn', m, late(t), len * step * 0.92, 0.8); h.wind('melody', 0, 'strings', m - 12, t, len * step * 0.95, 0.5); }
    for (const [, m, len] of starts(TINY[bar], s)) { h.tine('counter', 2, 'box', m, late(t), 0.44); h.wind('counter', 0, 'whistle', m, late(t), len * step * 0.8, pass % 2 ? 0.5 : 0.36); }
    if (o.echo > 0.01 && small && bar < 12 && bar % 4 === 3 && s > 3) h.tine('echo', s % 2 ? 2 : 0, 'kalimba', spread(c, 62, 4)[7 - s], late(t), 0.24); if (bar % 4 === 1 && s === 6) h.tine('sparkle', 2, 'glass', spread(c, 83, 2)[0], late(t), 0.22); if (bar % 2 === 0 && s === 0) h.tine('sparkle', 0, 'bell', root(c, 45), t, 0.14);
  },
};

const tobias: Score = {
  bars: 16, steps: 8, step: 0.315, beat: 2, key: -3, trim: 1.12, melody: tune(TALLER), counter: tune(TALLER_LOW), dusk: line(TALLER_CHORDS, H),
  mix: { pad: [0.54, 0.9], pluck: [0.48, 0.6], echo: [0.42, 0.8], bass: [0.6, 0], melody: [0.76, 0.2], perc: [0.6, 0.4], counter: [0.5, 0.4], sparkle: [0.36, 0.8] }, pad: { low: 50, count: 5, attack: 1.1, release: 1.6, level: 0.11 },
  live: { room: () => 0.95, moods: GROWN, slow: 0.8 }, levels: grown({ pad: 0.9, pluck: 0.6, bass: 1, melody: 0.85, perc: 0.8 }, { pad: 1, pluck: 0.9, echo: 0.9, bass: 1, melody: 1, perc: 1, counter: 1, sparkle: 0.8 }),
  play(h, s, t, { bar, pass, chord: c, step, dawn, on: o }) {
    const r = root(c), n = spread(c, 50, 6);
    // One foot. A long think. And nobody is under it.
    if (s === 0) { h.tine('bass', 1, 'bass', r, t, 0.66, step * 6); h.hit('perc', 1, 38, t, 0.6, 0.8); } if (s === 1) h.hit('perc', 1, 38, t, 0.26, 0.75); if (s === 4 && bar % 2) h.tine('bass', 1, 'bass', fifth(c, r), t, 0.34, step * 3);
    if (s % 2 === 0) h.tine('pluck', s % 4 ? 2 : 0, dawn ? 'harp' : 'felt', n[[1, 2, 4, 3][s / 2]], late(t), 0.3);
    for (const [, m, len] of starts(tobias.melody[bar], s)) { const d = len * step * 0.96; if (bar < 8 && !(pass % 2)) h.wind('melody', 1, 'horn', m - 12, late(t), d, 0.8); else { h.wind('melody', 0, 'strings', m, t, d, 0.62); h.wind('melody', 1, 'alto', m, late(t), d, 0.5); } h.tine('melody', 2, 'bowl', m, late(t), 0.24); }
    if (o.counter > 0.01) for (const [, m, len] of starts(tobias.counter[bar], s)) h.wind('counter', 0, 'clarinet', m, t, len * step * 0.95, 0.6);
    if (o.echo > 0.01 && s === 6) h.tine('echo', bar % 2 ? 2 : 0, 'kalimba', spread(c, 74, 2)[bar % 2], late(t), 0.24); if (s === 4 && bar % 4 === 2) h.tine('sparkle', 0, 'glass', spread(c, 81, 3)[1], late(t), 0.24); if (s === 0 && bar % 8 === 0) h.tine('sparkle', 1, 'bell', root(c, 45), t, 0.3);
  },
};
export const TALL_SCORES = { grass, dew, pots, comb, roots, clocks, weather, sizes, tobias };

/**
 * Music and sounds of `sheep`. "Nearly Asleep": an original lullaby in F, rocking in 6/8, 16 bars.
 *   A  (0-7)    the game's rising fifth that leans back a step, sung low, twice
 *   B  (8-11)   down from above, as sleep comes
 *   A  (12-15)  once more, and there it breaks off, one note before its end, because somebody has to go on counting
 * What counts: a wooden tick for every sheep that jumps, four high and one low, as the tallies are scratched. In the empty last bar one hears nothing else.
 * Each flower that wakes brings a part: the box, then a low flute, strings, a clarinet, and with the fifth the run home: the ticks become the drum and the bar hurries.
 * At the bell the tune is allowed its last note, for the first time, and nobody counts any more.
 * Its events: `bleat`. */
import type { Kit } from './audio-noon-fx';
import type { Levels, Mood, Score } from './audio-pieces';
import { chord, line, spread, tune, type Chord } from './audio-score';
import type { Land } from './audio-land';
import { level } from './level';

const rnd = (a: number, b: number) => a + Math.random() * (b - a), late = (t: number) => t + rnd(0, 0.010);
const F: Record<string, Chord> = {
  F: chord('F1', 'F A C'), F9: chord('F1', 'F A C G'), 'F/A': chord('A1', 'F A C'), Bb: chord('Bb1', 'Bb D F A'), Bb6: chord('Bb1', 'Bb D F G'), C: chord('C2', 'C E G'), C7: chord('C2', 'C E G Bb'), Csus: chord('C2', 'C F G Bb'), Dm: chord('D2', 'D F A C'), Gm: chord('G1', 'G Bb D F'), 'C/E': chord('E2', 'C E G'), Am: chord('A1', 'A C E G'),
};
const SONG = tune(`F4:3 C5:3 | Bb4:2 A4:1 G4:3 | A4:3 F4:2 G4:1 | G4:5 -:1 | F4:3 C5:3 | D5:2 C5:1 A4:3 | Bb4:2 A4:1 G4:2 A4:1 | C5:5 -:1
  | D5:3 F5:3 | E5:2 D5:1 C5:3 | Bb4:3 D5:3 | C5:2 Bb4:1 A4:3 | F4:3 C5:3 | Bb4:2 A4:1 G4:3 | A4:2 G4:1 E4:3 | -:6`, 6);
const UNDER = tune(`A3:6 | D4:6 | C4:3 D4:3 | E4:6 | A3:6 | F4:6 | D4:6 | E4:6 | F4:3 D4:3 | G4:3 E4:3 | D4:3 G4:3 | A3:6 | C4:6 | D4:6 | C4:6 | -:6`, 6);
const ROCK = [0, 2, 1, 3, 2, 1], ROCK_B = [0, 1, 3, 2, 3, 1];
const parts = (p: Mood) => Math.max(0, Math.min(6, p.cue ?? 0));
const BAND: Levels[] = [
  { pad: 0.72, pluck: 0.66, echo: 0.95, bass: 0, melody: 0, perc: 0.5, counter: 0, sparkle: 0 },
  { pad: 0.70, pluck: 0.70, echo: 0, bass: 0.55, melody: 0.80, perc: 0.7, counter: 0, sparkle: 0 },
  { pad: 0.74, pluck: 0.78, echo: 0, bass: 0.75, melody: 0.92, perc: 0.8, counter: 0.70, sparkle: 0.2 },
  { pad: 0.88, pluck: 0.82, echo: 0, bass: 0.85, melody: 0.95, perc: 0.85, counter: 0.85, sparkle: 0.45 },
  { pad: 0.92, pluck: 0.90, echo: 0, bass: 0.95, melody: 1, perc: 0.9, counter: 1, sparkle: 0.6 },
  { pad: 0.90, pluck: 1, echo: 0, bass: 1, melody: 1, perc: 1, counter: 1, sparkle: 0.7 },
  { pad: 0.80, pluck: 0.62, echo: 0, bass: 0.6, melody: 0.7, perc: 0, counter: 0.5, sparkle: 0.5 },
];

const nearly: Score = {
  bars: 16, steps: 6, step: 0.262, beat: 3, key: 3, trim: 1.02, melody: SONG, counter: UNDER,
  dusk: line('F Gm F/A C F Bb Gm C7 Bb C/E Gm F F9 Gm C7 Csus', F),
  mix: { pad: [0.5, 0.8], pluck: [0.54, 0.45], echo: [0.5, 0.4], bass: [0.46, 0], melody: [0.8, 0.14], perc: [0.56, 0.5], counter: [0.42, 0.38], sparkle: [0.34, 0.8] },
  pad: { low: 53, count: 4, attack: 0.8, release: 1.2, level: 0.1 },
  live: { room: p => 0.45 + 0.45 * p.progress, moods: [0, 1, 2, 3, 4, 5, 6].map(cue => ({ cue })), slow: 0.7 },
  pace: p => (parts(p) === 5 ? 0.74 : parts(p) === 6 ? 1.12 : 1),
  levels(p) { const l = { ...BAND[p.dawn > 0 ? 6 : parts(p)] }; l.pluck *= 0.75 + 0.25 * p.progress; l.sparkle *= 0.4 + 0.6 * p.progress; return l; },
  play(h, s, t, p) {
    const { bar, pass, chord: c, step, on } = p, n = p.dawn > 0 ? 6 : parts(p), run = n === 5, done = n === 6, stops = bar === 15 && !done, high = bar >= 8 && bar < 12;
    // The cradle: a low string, and an answer that swings back.
    if (!stops) { const i = (bar + pass & 1 ? ROCK_B : ROCK)[s]; if (!(n === 0 && s % 3)) h.tine('pluck', i > 2 ? 2 : i > 1 ? 1 : 0, 'felt', spread(c, 53, 5)[i], late(t), (s % 3 ? 0.30 : 0.46) * rnd(0.92, 1.06), step * 5); if (run) h.tine('pluck', s % 2 ? 0 : 2, 'pizz', spread(c, 60, 4)[(s + bar) % 4], late(t), s % 3 ? 0.18 : 0.30); }
    if (on.bass > 0.01) { const low = c.bass < 33 ? c.bass + 12 : c.bass; if (s === 0) h.tine('bass', 1, 'bass', low, t, stops ? 0.36 : 0.56, step * (run ? 2.8 : 5.6)); if (s === 3 && !stops && n > 1) h.tine('bass', 1, 'bass', low + (c.pcs.includes((low + 7) % 12) ? 7 : 12), t, run ? 0.44 : 0.28, step * 2.6); if (run && s === 5) h.tine('bass', 1, 'bass', low, t, 0.26, step * 0.9); }
    // Before the first flower only the first two bars of it are remembered, and then somebody loses the thread.
    if (on.echo > 0.02 && bar % 8 < 2) for (const [at, m] of SONG[bar]) if (at === s) h.tine('echo', 1, 'box', m + 12, late(t), 0.42);
    if (on.melody > 0.01) for (const [at, m, len] of done && bar === 15 ? [[0, 65, 6] as const] : done && bar === 14 ? SONG[14].map(q => [q[0], q[1], q[2]] as const) : SONG[bar]) if (at === s) {
      const v = rnd(0.94, 1.05), dur = len * step * 0.96, last = bar === 14 && at === 3 && !done; h.tine('melody', 1, 'box', m + 12, late(t), (run ? 0.30 : 0.46) * v); if (n > 1) h.tine('melody', 2, 'felt', m, late(t), 0.34 * v);
      if (n > 2) h.wind('melody', 0, run ? 'horn' : 'alto', m, t, last ? dur * 1.25 : dur, (run ? 0.95 : 0.72) * (high ? 0.88 : 1) * v); if (n > 3 && high) h.wind('melody', 2, 'strings', m, t, dur, 0.55 * v);
    }
    if (on.counter > 0.01 && !(stops)) for (const [at, m, len] of done && bar === 15 ? [[0, 60, 6] as const] : UNDER[bar]) if (at === s) { h.wind('counter', 0, n > 2 ? 'strings' : 'alto', m, t, len * step * 0.98, n > 2 ? 0.8 : 0.62); if (n > 3 && len === 6) h.wind('counter', 2, 'clarinet', m + (run ? 12 : 0), t + step * 3, 3 * step * 0.95, 0.42); }
    if (on.perc > 0.01 && !done) {
      // Somebody counts: chalk on slate, once a bar, and in the gap where the tune should end, every beat.
      if (!run) { if (stops ? s % 3 === 0 || s === 5 : s === 3) h.air('perc', 2, 'tick', late(t), stops ? 0.34 : 0.13, stops && s === 5 ? 0.62 : 0.8); if (s === 0 && n > 1 && !stops) h.air('perc', 0, 'soft', t, 0.07, 0.5); if (n > 3 && (s === 2 || s === 5)) h.air('perc', 0, 'brush', late(t), 0.12, 1.1); }
      // The run home: the same ticks, and a hundred feet under them.
      else { const v = rnd(0.9, 1.08); if (s === 0 || s === 3) { h.hit('perc', 1, s ? 45 : 38, t, (s ? 0.5 : 0.8) * v, 0.96); } if (s === 2 || s === 5) h.hit('perc', 0, 50, t, 0.30 * v, 1.05); if (s !== 1 && s !== 4) h.tine('perc', s < 3 ? 0 : 2, 'block', s % 3 ? 65 : 60, late(t), (s % 3 ? 0.20 : 0.34) * v); h.air('perc', 2, 'shaker', late(t), (s % 3 ? 0.12 : 0.24) * v, 0.92); if (bar % 4 === 3 && s > 2) h.hit('perc', 2, 50 + s, t, 0.24 * v, 1); }
    }
    if (on.sparkle > 0.01 && !stops && (s * 5 + bar * 7 + pass) % 12 === 0) h.tine('sparkle', s % 2 ? 0 : 2, 'glass', spread(c, 81, 4)[(s + bar) % 4], late(t), 0.26 * rnd(0.7, 1));
  },
};

/** One of them says something: short, soft and through the nose. */
const baa = (k: Kit, t: number, m: number, len: number, v: number) => { const pts: [number, number, number, number, number][] = [[0, m - 2, 430, 1250, 0], [0.06, m, 640, 1650, 0.9]]; const n = Math.max(2, Math.round(len / 0.075)); for (let i = 0; i < n; i++) { const q = i / n; pts.push([0.06 + q * len, m - 1.2 * q + (i % 2 ? 0.5 : -0.3), 660 - 90 * q, 1700 - 250 * q, (i % 2 ? 0.55 : 1) * (1 - 0.55 * q)]); } pts.push([0.10 + len, m - 3, 430, 1200, 0]); k.sing(pts, t, 0.35, v); };
let counted = 0, said = -9, stepped = -9;

export const SHEEP: Land = {
  score: nearly,
  sounds: [...[69, 72, 76, 57, 64].map(m => ['block', m + 3] as const), ['wood', 60], ['desk', 84], ['tick'], ['soft']],
  effect(k, type, t, n, far) {
    const v = Math.max(0, 1 - 0.75 * far); void n; if (type === 'bleat' && v < 0.02) return true;
    switch (type) {
      case 'bleat': { // Four high, and one across.
        const at = k.grid(t), five = counted % 5 === 4; k.note('block', five ? 64 : 69, at, (five ? 0.42 : 0.34) * v, 0.8); if (five) { k.note('wood', 57, at, 0.26 * v, 0.8); k.note('desk', 81, at + 0.01, 0.07 * v); } k.air('soft', t, 0.035 * v, 0.8);
        if (counted++ % 3 === 0 && t - said > 2.5) { said = t; baa(k, t + 0.12, [55, 60, 57, 52][counted % 4], 0.22, 0.075 * v); } return true;
      }
      case 'touch': // Two feet in deep wool.
        if (t - stepped < 0.12) return true; stepped = t; k.air('soft', t, 0.09, 0.55); k.whoosh(420, 700, 240, t, 0.20, 0.30, 0.6); k.tone(50, 45, t, 0.012, 0.16, 0.12, 'sine', 500); return true;
      case 'murmur': baa(k, t, 48 + 3 * (n % 5), 0.3 + 0.05 * (n % 3), 0.035); return true;
      case 'fall': // It is only wool.
        k.hush(0.55, 0.9, t); k.whoosh(700, 420, 160, t, 0.7, 0.30, 0.6); k.air('soft', t + 0.05, 0.12, 0.5); k.tone(57, 45, t, 0.04, 0.6, 0.16, 'sine', 700); baa(k, t + 0.22, 57, 0.5, 0.20); k.note('felt', 57, t + 0.05, 0.3); k.note('felt', 50, t + 0.24, 0.26); return true;
      case 'win': { // The bell; and then the last two bars of the song, with the note that was always missing.
        k.hush(0.05, 7.6, t); for (const [m, a] of [[50, 0.8], [62, 0.3], [69, 0.12]] as const) k.note('bell', m, t, a); k.drum(38, t, 0.45, 0.8); k.whoosh(260, 1100, 380, t + 0.1, 1.9, 0.20, 0.5); const b = t + 1.5, e = 0.30, slow = (q: number) => b + q * e + 0.012 * q * q;
        ([[0, 62, 3], [3, 69, 3], [6, 67, 2], [8, 66, 1], [9, 64, 3], [12, 66, 2], [14, 64, 1], [15, 61, 3], [19.5, 62, 8]] as const).forEach(([q, m], i) => { const at = slow(q), end = i === 8; k.note('box', m + 12, at, end ? 0.44 : 0.34); k.note('felt', m, at, end ? 0.46 : 0.32); k.note('bowl', m, at, end ? 0.36 : 0.20); });
        for (const [q, ms, len] of [[0, [50, 57, 66], 1.9], [6, [43, 59, 62], 1.7], [12, [45, 55, 61], 2.1], [19.5, [38, 50, 57, 62, 66, 69], 4.6]] as const) for (const m of ms) k.tone(m, m, slow(q), 0.35, len, q > 19 ? 0.085 : 0.06, 'triangle', 1200);
        k.note('bell', 50, slow(19.5), 0.34); [90, 86, 93, 85, 98].forEach((m, j) => k.note('glass', m, slow(19.5) + 0.5 + j * 0.26, 0.12 - j * 0.012)); baa(k, slow(19.5) + 2.6, 54, 0.42, 0.06); return true;
      }
    }
    return false;
  },
  ear: () => { let ride = -1, next = 3, k = 0, cue = -1; return (s, t, x, _y, to) => {
    const awake = s.blooms.filter(Boolean).length, now = s.won ? 6 : s.blooms[4] && x > 146 ? 5 : Math.min(4, awake); if (now !== cue) to.cue(cue = now); if (t < next - 12) next = t + 3;
    if (s.ride !== ride) { if (s.ride >= 0 && level.solids[s.ride]?.kind === 'flock') to.sound('touch', 0); ride = s.ride; }
    if (t > next && !s.won) { next = t + 4 + 3 * Math.random(); to.sound('murmur', k++, x + 8 * (Math.random() - 0.5)); } };
  },
};

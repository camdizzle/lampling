/** Music and sounds of `stairs`. "Half Way Up": a scale that sets out from the bottom step again and again, and falls asleep on the way. 32 bars.
 *   A  (0-15)   it gets four steps, then five, then six, sits down each time, and sleeps on
 *   B  (16-31)  it tries from the next stair, gets as far as the last note but one, and nods off there
 * When the sea runs (`tide`) the whole band runs up three octaves with it, and for the first time it arrives. From then on the scale goes to the top in every phrase, over harps that run like water, and it dares to go higher.
 * Each of the seven small flowers wakes a player, going out as well as coming home: a bass that takes the stairs, drops, a clarinet below the tune, brushes, strings, glasses, and a music box on top.
 * Under water, in the culvert or in the big sea, the tune is played by glasses and a horn. */
import type { Ear } from './audio';
import { cupboardEffect } from './audio-cupboard';
import type { Land } from './audio-land';
import type { Kit } from './audio-noon-fx';
import type { Levels, Mood, Score } from './audio-pieces';
import { chord, line, spread, tune, type Chord } from './audio-score';

const UP = 3, rnd = (a: number, b: number) => a + Math.random() * (b - a), late = (t: number) => t + rnd(0, 0.011);
/** `Mood.cue`: the small flowers that are awake, 8 once the sea has come, 16 while he is under water. */
const CAME = 8, WET = 16, players = (p: Mood) => (p.dawn > 0 ? 7 : (p.cue ?? 0) % 8), came = (p: Mood) => p.dawn > 0 || ((p.cue ?? 0) & CAME) > 0, wet = (p: Mood) => p.dawn <= 0 && ((p.cue ?? 0) & WET) > 0;
const H: Record<string, Chord> = { D: chord('D2', 'D F# A'), 'D/F#': chord('F#1', 'D F# A'), G: chord('G1', 'G B D'), A7: chord('A1', 'A C# E G'), Asus: chord('A1', 'A D E'), Bm: chord('B1', 'B D F#'), Em7: chord('E2', 'E G B D'), 'F#m': chord('F#1', 'F# A C#'), Gmaj: chord('G1', 'G B D F#') };
/** What it manages by itself. */
const ASLEEP = tune(`D4:1 E4:1 F#4:1 G4:1 A4:4 | A4:3 G4:1 F#4:4 | D4:1 E4:1 F#4:1 A4:1 B4:4 | A4:2 G4:2 E4:4 | D4:1 E4:1 F#4:1 A4:1 B4:4 | B4:3 A4:1 G4:4 | E4:1 F#4:1 G4:1 A4:1 C#5:4 | C#5:3 -:5
  | D4:1 E4:1 F#4:1 G4:1 A4:4 | F#4:3 E4:1 D4:4 | G4:1 A4:1 B4:1 D5:1 B4:4 | B4:2 A4:2 G4:4 | E4:1 F#4:1 G4:1 B4:1 B4:4 | A4:2 G4:2 E4:4 | D4:1 E4:1 F#4:6 | E4:5 -:3
  | F#4:1 G4:1 A4:1 B4:1 D5:4 | D5:2 B4:2 F#4:4 | G4:1 A4:1 B4:1 C#5:1 D5:4 | B4:4 G4:4 | F#4:1 G4:1 A4:1 B4:1 C#5:4 | C#5:3 A4:1 F#4:4 | G4:2 B4:2 D5:4 | C#5:5 -:3
  | D4:2 F#4:2 A4:4 | A4:3 F#4:1 D4:4 | E4:1 F#4:1 G4:1 A4:1 B4:4 | B4:2 A4:1 G4:1 E4:4 | G4:2 F#4:2 E4:4 | E4:2 G4:2 C#5:4 | D4:1 E4:1 F#4:6 | E4:4 -:4`, 8, UP);
/** The same steps, once it has been to the top. */
const AWAKE = tune(`D4:1 E4:1 F#4:1 G4:1 A4:1 B4:1 C#5:1 D5:1 | F#5:5 D5:1 A4:2 | G4:1 A4:1 B4:1 C#5:1 D5:1 E5:1 F#5:1 G5:1 | A5:4 G5:2 E5:2 | F#5:3 E5:1 D5:2 B4:2 | G5:3 F#5:1 E5:2 B4:2 | E5:2 D5:2 A4:2 D5:2 | C#5:4 E5:4
  | D4:1 E4:1 F#4:1 G4:1 A4:1 B4:1 C#5:1 D5:1 | A5:3 F#5:1 D5:4 | G4:1 A4:1 B4:1 C#5:1 D5:1 E5:1 F#5:1 G5:1 | B5:4 A5:2 G5:2 | E5:1 F#5:1 G5:1 A5:1 B5:4 | A5:2 G5:2 E5:2 C#5:2 | D5:6 A4:2 | C#5:3 E5:1 A4:4
  | F#5:4 B4:2 D5:2 | F#5:2 G5:1 F#5:1 D5:4 | G5:4 D5:2 B4:2 | B5:2 A5:1 G5:1 D5:4 | A5:4 F#5:2 C#5:2 | F#5:3 E5:1 C#5:4 | D5:2 E5:1 F#5:1 G5:2 B5:2 | A5:4 E5:4
  | D4:1 E4:1 F#4:1 G4:1 A4:1 B4:1 C#5:1 D5:1 | F#5:1 G5:1 A5:6 | E4:1 F#4:1 G4:1 A4:1 B4:1 C#5:1 D5:1 E5:1 | G5:3 A5:1 B5:4 | D6:4 B5:2 G5:2 | C#6:3 B5:1 A5:2 E5:2 | D5:6 F#5:2 | E5:4 C#5:4`, 8, UP);
const CHORDS = line('D D/F# G A7 Bm Em7 Asus A7  D D/F# G G Em7 A7 D A7  Bm Bm G G F#m F#m G A7  D D/F# Em7 Em7 G A7 D A7', H, UP);
const low = (m: number) => { while (m < 32) m += 12; while (m > 47) m -= 12; return m; };
/** What a second player finds by ear: the chord's next note, a third or more below. */
const below = (c: Chord, m: number) => { for (let q = m - 3; q > m - 13; q--) if (c.pcs.includes(((q % 12) + 12) % 12)) return q; return m - 12; };

const score: Score = {
  bars: 32, steps: 8, step: 0.262, beat: 2, key: UP, trim: 1.04, melody: ASLEEP, counter: AWAKE, dusk: CHORDS,
  mix: { pad: [0.5, 0.85], pluck: [0.54, 0.6], echo: [0.42, 0.6], bass: [0.52, 0], melody: [0.8, 0.18], perc: [0.46, 0.5], counter: [0.46, 0.45], sparkle: [0.34, 0.8] },
  pad: { low: 54, count: 4, attack: 0.9, release: 1.3, level: 0.1 },
  live: { slow: 0.7, room: p => (wet(p) ? 1.15 : came(p) ? 0.6 : 0.8), moods: [0, 1, 2, 3, 4, 5, 6, 7].flatMap(n => [{ cue: n }, { cue: n + WET }, { cue: n + CAME }, { cue: n + CAME + WET }]) },
  pace: p => (came(p) ? 0.88 : 1),
  levels(p): Levels {
    const n = players(p), on = came(p), under = wet(p);
    return { pad: (on ? 0.62 : 0.5) + 0.04 * n, pluck: on ? 0.9 : 0.74, echo: n >= 2 ? 0.8 : 0.3, bass: n >= 1 || on ? 0.85 : 0.45, melody: under ? 0.74 : 0.95, perc: n >= 4 || on ? 0.75 : 0.25, counter: n >= 3 ? 0.8 : 0, sparkle: n >= 6 ? 0.85 : on || under ? 0.5 : 0.25 };
  },
  play(h, s, t, p) {
    const { bar, chord: c, step, on, pass } = p, n = players(p), up = came(p), deep = wet(p), notes = spread(c, 53, 6), root = low(c.bass), fifth = low(root + 7), song = up ? AWAKE : ASLEEP, nod = !up && bar % 2 === 1, end = bar % 8 === 7;
    // The tune. Asleep, every second bar comes a little later than it should.
    for (const [at, m, len] of song[bar]) { if (at !== s) continue; const v = rnd(0.93, 1.04), d = len * step * 0.94, w = nod ? late(t) + 0.02 + 0.012 * s : late(t), run = up && len === 1;
      if (deep) { h.wind('melody', 0, 'rim', m, w, d, 0.62 * v); h.tine('melody', 2, 'bowl', m, w, 0.3 * v); if (len > 1) h.wind('melody', 1, 'horn', m - 12, w, d, 0.42 * v); }
      else if (up) { h.wind('melody', 0, 'pipe', m, w, d, (run ? 0.5 + 0.035 * s : 0.66) * v); h.tine('melody', 1, 'harp', m, w, 0.34 * v); if (pass % 2 && len > 1) h.wind('melody', 2, 'strings', m - 12, w, d, 0.5 * v); }
      else { h.wind('melody', 0, 'alto', m, w, d, (len === 1 ? 0.66 : 0.76) * (nod ? 0.8 : 1) * v); h.tine('melody', 1, 'felt', m, w, 0.26 * v); }
      // Below it, from the third flower on; and a box above it from the seventh.
      if (on.counter > 0.01 && n >= 3 && len > 1) h.wind('counter', 0, deep ? 'horn' : 'clarinet', below(c, m) - (m > 78 ? 12 : 0), w, d, 0.58);
      if (n >= 7 && !deep) h.tine('sparkle', 2, 'box', m + 12, w, 0.3 * v); }
    // Somebody yawns where the tune gave up.
    if (!up && end && s === 5) h.wind('melody', 2, 'horn', c.pcs.includes((57 + UP) % 12) ? 57 + UP : notes[1], t, step * 2.4, 0.4);
    // What runs down the steps, and up them afterwards.
    if (on.pluck > 0.01) { if (up) h.tine('pluck', (s % 3) as 0 | 1 | 2, deep ? 'felt' : 'harp', notes[[0, 1, 2, 3, 4, 5, 4, 3][s]] + (bar % 2 ? 12 : 0) - (deep ? 12 : 0), late(t), (0.2 + 0.018 * s) * rnd(0.92, 1.06)); else if (s === 0 || s === 3 || s === 6) h.tine('pluck', s === 3 ? 2 : 0, 'felt', notes[s === 0 ? 1 : s === 3 ? 3 : 2], late(t), (s ? 0.24 : 0.32) * rnd(0.92, 1.05)); }
    if (on.bass > 0.01) { if (s === 0) h.tine('bass', 1, 'bass', root, t, up ? 0.56 : 0.46, step * (up ? 3.6 : 7)); if (s === 4 && (n >= 1 || up)) h.tine('bass', 1, up ? 'bass' : 'pizz', c.pcs.includes(fifth % 12) ? fifth : root, t, up ? 0.44 : 0.4, step * 3); if (n >= 1 && s === 6) h.tine('bass', 1, 'pizz', c.pcs.includes((root + 4) % 12) ? root + 4 : root + 12, t, 0.28, step * 1.6); }
    if (on.echo > 0.01 && n >= 2 && (s === 3 || s === 7 || (up && s === 5))) h.tine('echo', s === 3 ? 0 : 2, 'kalimba', notes[s === 3 ? 4 : s === 7 ? 3 : 5] + 12, late(t), 0.25 * rnd(0.85, 1.05));
    if (on.perc > 0.01) { if (n >= 4 && s % 2 === 0) h.air('perc', s % 4 ? 2 : 0, 'brush', t, (s % 4 ? 0.2 : 0.11) * rnd(0.85, 1.1), s % 4 ? 1.1 : 0.85); if (up && !deep && (s === 0 || s === 4)) h.hit('perc', 1, s ? 50 : 43, t, (s ? 0.16 : 0.3) * rnd(0.92, 1.05)); if (up && bar % 4 === 0 && s === 0) h.air('perc', 0, 'surf', t, 0.24, 1); if (!up && bar % 4 === 1 && s === 0) h.air('perc', 0, 'surf', t, 0.22, 1.2); }
    if (n >= 5 && on.counter > 0.01 && s === 0) { h.wind('counter', 2, 'strings', notes[2], t, step * 7.6, 0.4); h.wind('counter', 0, 'strings', notes[3], t, step * 7.6, 0.34); }
    if ((n >= 6 || deep) && on.sparkle > 0.01 && (s * 5 + bar * 3) % (deep ? 9 : 11) === 0) h.tine('sparkle', s % 2 ? 0 : 2, 'glass', spread(c, 76, 4)[(s + bar) % 4], late(t), 0.26 * rnd(0.75, 1));
  },
};

/** The steps of D, counted from D3. */
const stair = (j: number) => 50 + 12 * Math.floor(j / 7) + [0, 2, 4, 5, 7, 9, 11][j % 7];
/** The sea runs up the hill: twenty-two steps in the time it takes, slowly, then in a hurry, and all hold the last one. Houses open their shutters as it goes by, and somebody's kettle boils. */
function runs(k: Kit, t: number) {
  const D = 3.5, at = (u: number) => t + 0.12 + D * u ** 0.72; k.hush(0.12, D + 1.7, t); k.whoosh(120, 1500, 700, t, D + 0.9, 0.34, 0.5); k.whoosh(260, 720, 300, t + 0.7, D + 0.6, 0.2, 0.7); k.air('surf', t + 0.1, 0.3, 0.9);
  for (let j = 0; j <= 21; j++) { const u = j / 21, m = stair(j), a = at(u); k.note('harp', m, a, 0.3 + 0.1 * u); if (j % 2 === 0) k.note('felt', m - 12, a, 0.24); if (j > 6) k.note('box', m, a + 0.012, 0.1 + 0.12 * u); if (j % 3 === 1) k.note('block', m > 74 ? m - 12 : m, a + 0.06, 0.16, 0.4); }
  const e = at(1); for (const m of [38, 50, 57, 62, 66, 69, 74]) k.tone(m, m, e - 0.05, 0.12, 2.1, m < 45 ? 0.09 : 0.045, 'triangle', 1300); k.note('bell', 50, e, 0.5); k.note('bell', 62, e, 0.24); k.drum(38, e, 0.5, 0.85); [86, 90, 93, 98].forEach((m, j) => k.note('glass', m, e + 0.08 + j * 0.09, 0.16 - 0.02 * j)); k.tone(81, 90, e + 0.2, 0.5, 0.9, 0.012, 'sine', 2600);
}

/** Frogs, x and height, and the kettle. */
const FROGS = [[5.2, 5.5], [20.4, 0], [27, 1.2], [38.2, 2.4], [45.6, 3.6], [58, 4.8], [76.4, 4.8], [79.6, 8.4], [91.2, 9.6], [96.6, 9.6]] as const, POT = [104, 9.6] as const, SINGS = 99;
const ear = (): Ear => { let cue = -1, under = 0, last = 0, next = 3, q = 0; return (s, t, x, y, to) => {
  if (t < last) { last = t; next = t + 3; } under += ((s.wet ? 1 : 0) - under) * (1 - Math.exp(-(t - last) * 5)); last = t;
  const up = s.blooms[0], now = s.blooms.filter((b, i) => i > 0 && b).length + (up ? CAME : 0) + (!s.won && under > (cue & WET ? 0.35 : 0.65) ? WET : 0); if (now !== cue) to.cue(cue = now);
  if (t > next && !s.won) { next = t + 3.6 + 2 * Math.random(); const near = up ? [] : FROGS.map((f, i) => [f[0], f[1], i] as const).filter(f => Math.abs(f[0] - x) > 1.8 && Math.abs(f[0] - x) < 9 && Math.abs(f[1] - y) < 4), pot = Math.hypot(POT[0] - x, POT[1] - y) < 9; if (pot && q % 2 === 0) to.sound('murmur', SINGS, POT[0]); else if (near.length) { const f = near[q % near.length]; to.sound('murmur', f[2], f[0]); } q++; }
}; };

export const STAIRS: Land = {
  score, ear,
  sounds: [['bell', 50], ['bell', 62], ['surf'], ...Array.from({ length: 22 }, (_, j) => ['harp', stair(j)] as const), ...[74, 81, 86].map(m => ['box', m] as const)],
  effect(k, type, t, n, far, i) {
    const v = 1 - 0.7 * far;
    switch (type) {
      case 'tide': runs(k, t); return true;
      case 'murmur': // A kettle that hums to itself; or two words from a frog, each frog at its own pitch.
        if (n === SINGS) { k.tone(74, 78, t, 0.5, 1.3, 0.022 * v, 'sine', 2200); k.whoosh(900, 1500, 1100, t, 1.6, 0.05 * v, 2); return true; }
        for (const [d, w] of [[0, 1], [0.24, 0.75]] as const) for (let j = 0; j < 4; j++) k.tone(50 + (n * 5) % 9, 53 + (n * 5) % 9, t + d + j * 0.028, 0.006, 0.026, 0.085 * v * w, 'triangle', 900); return true;
      case 'win': { // The bell. Then the scale once more, from the bottom step to the top one, and nobody falls asleep on the way.
        k.hush(0.05, 6.6, t); for (const [m, a] of [[50, 0.85], [62, 0.34], [57, 0.12]] as const) k.note('bell', m, t, a); k.drum(38, t, 0.4, 0.8); k.whoosh(260, 1000, 380, t + 0.1, 2, 0.2, 0.5); const b = t + 1.3, e = 0.25;
        [62, 64, 66, 67, 69, 71, 73, 74].forEach((m, j) => { const a = b + j * e + 0.012 * j * j; k.note('harp', m, a, 0.36); k.note('box', m + 12, a, 0.22); k.note('felt', m - 12, a, 0.24); if (j === 7) { for (const q of [38, 50, 57, 62, 66, 69]) k.tone(q, q, a, 0.2, 3.4, 0.075, 'triangle', 1200); k.note('bell', 50, a, 0.4); [86, 90, 93, 98].forEach((q, w) => k.note('glass', q, a + 0.3 + w * 0.22, 0.12 - w * 0.014)); } });
        k.tone(45, 45, b, 0.2, 7 * e, 0.07, 'triangle', 900); return true;
      }
    }
    // Cups, pillows, spoons and sleeves.
    return cupboardEffect(k, type, t, n, i);
  },
};

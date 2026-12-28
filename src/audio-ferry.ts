/** Music and sounds of `ferry`: a slow foxtrot, played by a dance band that has fallen asleep on her deck. It is hers: far from her only the bass and the brushes are left, and the nearer she comes, the more of it one hears. Every flower that wakes also wakes a player: the piano, the second clarinet, the strings, at last the glasses on the tables. While she lies in the grass the band slows down and plays with mutes.
 * Her horn has two notes, the second and the third of the lullaby (audio-lullaby.ts). Its events: `horn` `aground` `afloat` `berth` `guest`. Written in D, sounding in B flat. */
import type { Ear } from './audio';
import type { Land } from './audio-land';
import { HORN } from './audio-lullaby';
import type { Kit } from './audio-noon-fx';
import type { Mood, Score } from './audio-pieces';
import { chord, line, spread, tune, type Chord } from './audio-score';
import { level } from './level';

/** `Mood.cue`: how many flowers are awake (0 to 9), 10 for each tenth she is near, 1000 while she lies in the grass. */
const DRY = 1000, flowers = (p: Mood) => (p.cue ?? 0) % 10, near = (p: Mood) => (Math.floor((p.cue ?? 0) / 10) % 100) / 10, dry = (p: Mood) => (p.cue ?? 0) >= DRY;
const UP = -4, rnd = (a: number, b: number) => a + Math.random() * (b - a), late = (t: number) => t + rnd(0, 0.01);
const H: Record<string, Chord> = {
  D6: chord('D2', 'D F# A B'), 'D/F#': chord('F#1', 'D F# A B'), B7: chord('B1', 'B D# F# A'), Em7: chord('E2', 'E G B D'), A7: chord('A1', 'A C# E G'), 'F#m7': chord('F#1', 'F# A C# E'), Bm7: chord('B1', 'B D F# A'),
  G6: chord('G1', 'G B D E'), Gm6: chord('G1', 'G A# D E'), E9: chord('E2', 'E G# D F#'), A9: chord('A1', 'A C# G B'), Fo: chord('F2', 'F G# B D'),
};
/** Thirty-two bars: the tune, the tune again and home, a turn round the floor, home. */
const A = 'F#5:3 E5:1 D5:2 A4:2 | B4:3 D#5:1 F#5:2 A5:2 | G5:4 E5:2 B4:2 | C#5:3 D5:1 E5:2 G5:2 | F#5:3 E5:1 C#5:2 A4:2 | B4:4 D5:2 F#5:2 | E5:3 F#5:1 G5:1 F#5:1 E5:1 C#5:1 | E5:5 -:1 A4:2';
const A2 = 'F#5:3 E5:1 D5:2 A4:2 | B4:3 D#5:1 F#5:2 A5:2 | G5:4 E5:2 B4:2 | C#5:3 D5:1 E5:2 G5:2 | F#5:2 A5:3 F#5:1 D5:2 | B4:2 D5:1 E5:1 F#5:4 | E5:2 G5:2 F#5:1 E5:1 C#5:2 | D5:6 -:2';
const B = 'B5:4 A5:1 G5:1 D5:2 | A#5:4 A5:1 G5:1 E5:2 | A5:4 F#5:2 D5:2 | B4:2 D#5:2 F#5:2 A5:2 | G#5:4 F#5:1 E5:1 B4:2 | D5:3 E5:1 F#5:2 G#5:2 | A5:4 G5:2 E5:2 | C#5:2 E5:2 -:2 A4:2';
const melody = tune([A, A2, B, A2].join('|'), 8, UP);
const U = 'A4:8 | A4:4 F#4:4 | G4:8 | G4:4 E4:4 | E4:4 A4:4 | F#4:8 | D5:4 B4:4 | C#5:4 G4:4', U2 = 'A4:8 | A4:4 F#4:4 | G4:8 | G4:4 E4:4 | D5:4 A4:4 | F#4:4 A4:4 | B4:4 G4:4 | F#4:6 -:2';
const counter = tune([U, U2, 'D5:4 B4:4 | D5:4 A#4:4 | D5:4 A4:4 | A4:4 F#4:4 | E5:4 D5:4 | B4:4 G#4:4 | C#5:4 B4:4 | G4:6 -:2', U2].join('|'), 8, UP);
const low = (m: number) => { while (m < 34) m += 12; while (m > 46) m -= 12; return m; };
const score: Score = {
  bars: 32, steps: 8, step: 0.272, beat: 2, key: UP, trim: 1.15, melody, counter,
  dusk: line('D6 B7 Em7 A7 F#m7 Bm7 Em7 A7  D6 B7 Em7 A7 D6 Bm7 Em7 D6  G6 Gm6 D/F# B7 E9 E9 A9 A7  D6 B7 Em7 A7 D/F# Bm7 Em7 D6', H, UP),
  mix: { pad: [0.46, 0.9], pluck: [0.62, 0.55], echo: [0.42, 0.6], bass: [0.56, 0], melody: [0.84, 0.2], perc: [0.52, 0.5], counter: [0.40, 0.4], sparkle: [0.36, 0.8] },
  pad: { low: 54, count: 4, attack: 0.5, release: 0.8, level: 0.09 },
  live: { slow: 0.5, room: p => 0.75 - 0.4 * near(p), moods: [{}, { cue: 5 + 100 }, { cue: 3 + DRY }, { cue: 9 + 100, progress: 1 }] },
  pace: p => (dry(p) ? 1.12 : 1),
  levels(p) {
    const n = p.dawn > 0.5 ? 9 : flowers(p), k = p.dawn > 0.5 ? 1 : dry(p) ? 0.45 : near(p), by = (from: number, to: number) => Math.min(1, Math.max(0, (k - from) / (to - from)));
    return { bass: 0.62 + 0.3 * k, perc: 0.4 + 0.4 * k, pluck: 0.34 + 0.5 * k, melody: (n >= 1 ? 0.3 : 0.12) + 0.6 * by(0, 0.8), echo: n >= 3 ? 0.35 + 0.4 * k : 0.2 * k, counter: n >= 5 ? 0.3 + 0.55 * k : 0.25 * by(0.5, 1), pad: Math.max(0.4 * p.progress, n >= 6 ? 0.8 : 0.3 * k), sparkle: n >= 7 ? 0.8 : 0.35 * k };
  },
  play(h, s, t0, p) {
    // It swings: the second half of every beat comes late.
    const { bar, chord: c, step } = p, t = t0 + (s % 2 ? step * 0.3 : 0), root = low(c.bass), fifth = low(root + (c.pcs.includes((root + 7) % 12) ? 7 : 6)), notes = spread(c, 53, 6), turn = bar >= 16 && bar < 24, sad = dry(p), last = bar % 8 === 7;
    // The bass walks in two, and in four when they turn round the floor.
    if (s === 0) h.tine('bass', 1, 'bass', root, t, 0.62, step * 3.4); if (s === 4) h.tine('bass', 1, 'bass', fifth, t, 0.52, step * 3); if (turn && (s === 2 || s === 6)) h.tine('bass', 1, 'pizz', s === 2 ? low(root + 4 - +!c.pcs.includes((root + 4) % 12)) : fifth + 2, t, 0.36, step * 1.5); if (s === 7 && bar % 4 === 3) h.tine('bass', 1, 'pizz', root + 1, t, 0.3, step);
    // Brushes, and somebody's foot.
    if (s % 2 === 0) h.air('perc', s % 4 ? 2 : 0, 'brush', t, (s % 4 ? 0.24 : 0.13) * rnd(0.85, 1.1), s % 4 ? 1.1 : 0.8); if (s === 3 || s === 7) h.air('perc', 1, 'shaker', t, 0.1 * rnd(0.8, 1.2), 1.4); if (s === 0) h.hit('perc', 1, 45, t, 0.3 * rnd(0.9, 1.05)); if (last && s === 6) h.air('perc', 2, 'surf', t, 0.18, 1.5);
    // The piano, off the beat, with the left foot on the pedal.
    if (s === 2 || s === 6 || (s === 5 && bar % 4 === 1)) for (let j = 0; j < 3; j++) h.tine('pluck', j as 0 | 1 | 2, 'felt', notes[j + (s === 6 ? 2 : 1)], late(t) + j * 0.009, (s === 2 ? 0.34 : 0.28) * rnd(0.9, 1.06), step * (s === 5 ? 1.4 : 1.8));
    for (const [at, m, len] of melody[bar]) { if (at !== s) continue; const v = rnd(0.94, 1.05) * (len > 2 ? 0.86 : 0.74);
      h.wind('melody', 1, 'clarinet', sad ? m - 12 : m, late(t), len * step * 0.93, v); if (turn || flowers(p) >= 4) h.tine('melody', 0, 'felt', m - 12, t, v * 0.3, len * step);
      if (len >= 4 && flowers(p) >= 3) h.wind('echo', 2, 'horn', spread(c, 57, 3)[(bar + 1) % 3], t + step * 2, step * 2.2, 0.5); }
    if (last && s === 6) h.wind('echo', 2, 'horn', spread(c, 60, 2)[1], t, step * 1.6, 0.4); // it yawns
    for (const [at, m, len] of counter[bar]) if (at === s) h.wind('counter', at ? 2 : 0, turn ? 'strings' : 'alto', turn ? m : m - 12, t, len * step * 0.95, 0.8);
    if ((s + bar * 3) % 7 === 0 || (s === 7 && bar % 4 === 1)) h.tine('sparkle', s % 2 ? 0 : 2, 'glass', spread(c, 78, 5)[(s + bar) % 5], late(t), 0.24 * rnd(0.75, 1));
  },
};

/** What she herself says, in the key of the piece that is playing. The Deep End uses it too. */
export const herSounds = (k: Kit, type: string, t: number, _n: number, far: number, _i: number): boolean => {
  const by = 1 - 0.55 * far;
  switch (type) {
    case 'horn': // Two notes. She has seen a light.
      HORN.forEach((m, j) => { const at = t + j * 0.62, len = j ? 1.5 : 0.5, a = m - 24; for (const [q, v] of [[0, 0.2], [0.09, 0.14], [7, 0.07], [12, 0.09]] as const) k.tone(a + q - 0.5, a + q, at, 0.09, len, v * by, 'sawtooth', 620); k.whoosh(300, 500, 260, at, len, 0.10 * by, 0.6); k.note('bowl', m - 12, at, 0.12 * by, 2); }); return true;
    case 'aground': // She sits down in the grass, and everything in her cupboards sits down too.
      k.drum(33, t, 0.7 * by, 0.7, 0.7); k.tone(41, 34, t, 0.06, 1.1, 0.16 * by, 'triangle', 300); k.whoosh(500, 260, 120, t, 1.4, 0.26 * by, 0.6); for (let j = 0; j < 7; j++) k.note(j % 2 ? 'glass' : 'desk', [86, 81, 78, 83, 74, 81, 78][j], t + 0.28 + j * 0.075 + j * j * 0.006, (0.12 - 0.012 * j) * by, 0.4); k.tone(58, 52, t + 0.4, 0.3, 0.7, 0.05 * by, 'sawtooth', 700); return true;
    case 'afloat': // The sea has her again. A long breath, and her boards.
      k.whoosh(120, 420, 200, t, 1.8, 0.26 * by, 0.7); k.tone(34, 41, t, 0.3, 1.2, 0.12 * by, 'triangle', 320); [50, 57, 62, 66].forEach((m, j) => k.note('felt', m, t + 0.25 + j * 0.12, 0.24 * by, 1.4)); k.tone(52, 59, t + 0.2, 0.2, 0.5, 0.04 * by, 'sawtooth', 640); return true;
    case 'berth': k.drum(40, t, 0.5 * by, 0.9, 0.35); k.whoosh(420, 240, 160, t, 0.6, 0.2 * by, 0.6); k.note('bell', 66, t + 0.12, 0.3 * by, 1.6); k.note('bell', 74, t + 0.34, 0.26 * by, 2); return true;
    case 'guest': [62, 66, 69].forEach((m, j) => k.note('wood', m, t + j * 0.13, 0.3 * by, 0.5)); k.tone(52, 49, t + 0.45, 0.25, 0.5, 0.06 * by, 'sawtooth', 420); return true;
  }
  return false;
};
/** How near she is, and whether she swims. Her wheel can be heard too: a slap of a paddle for each stretch she goes. */
function ferryEar(): Ear {
  const ships = level.solids.flatMap((o, i) => (o.bow ? [i] : [])); let gone = 0, k = 0, last = 0;
  return (s, t, x, _y, to) => {
    const n = s.noon; if (!n?.adrift) return; const dt = Math.min(0.1, Math.max(0, t - last)); last = t; let d = 1e9, v = 0, up = true, at = 0; for (const i of ships) { const o = level.solids[i], a = o.x + n.x[i], q = Math.max(0, a - x, x - a - o.w); if (q < d) { d = q; v = n.adrift.v[i]; up = n.y[i] > 0.02; at = a + o.w / 2; } }
    const want = s.won ? 1 : Math.max(0, 1 - d / 34); k += (want - k) * (1 - Math.exp(-1.2 * dt)); to.cue(Math.min(9, s.blooms.filter(Boolean).length) + 10 * Math.round(10 * k) + (up ? 0 : DRY));
    gone += Math.abs(v) * dt; if (gone > 1.55) { gone = 0; if (d < 26) to.sound('tread', Math.abs(v), at); }
  };
}
/** One slap of a paddle; `n`: how fast she goes. */
export const paddle = (k: Kit, t: number, n: number, far: number) => { const v = (0.10 + 0.02 * n) * (1 - 0.75 * far); k.air('surf', t, v * 0.5, 1.5); k.air('drop', t + 0.03, v * 0.7, 0.8); k.drum(43, t, v * 0.7, 1.2, 0.12); return true; };
const own = (k: Kit, type: string, t: number, n: number, far: number, i: number) => (type === 'tread' ? paddle(k, t, n, far) : herSounds(k, type, t, n, far, i));
export const HER_NOTES = { felt: [50, 57, 62, 66], bell: [66, 74], bowl: [50, 54, 62, 66], glass: [74, 78, 81, 83, 86], desk: [74, 78, 81, 83, 86], wood: [62, 66, 69] } as const;
export const FERRY: Land = { score, sounds: [...Object.entries(HER_NOTES).flatMap(([n, ms]) => ms.map(m => [n, m + UP] as never)), ['surf'], ['drop'], ['soft'], ['brush']], effect: own, ear: ferryEar };

/** Music and sounds of `toes`: a courtly little dance in three, small steps and a curtsey at the end of each line. It stops dead whenever a shadow crouches, for exactly as long as that lasts; while he stands on its toes only the bass goes on, holding its breath. Every flower that wakes brings a player to the band.
 * Its events: `crouch` `lunge` `tread` `let-go`, and `door` (`n` 1 opens). Written in B minor, sounding in A minor. */
import type { Ear } from './audio';
import type { Land } from './audio-land';
import type { Kit } from './audio-noon-fx';
import type { Mood, Score } from './audio-pieces';
import { chord, line, spread, tune, type Chord } from './audio-score';
import { level } from './level';
import { moodOf } from './sim-shade';

/** `Mood.cue`: how many flowers are awake, and 10 more while the band holds still, 20 more while somebody is stood upon. */
const STILL = 10, HELD = 20, flowers = (p: Mood) => (p.cue ?? 0) % 10, state = (p: Mood) => Math.floor((p.cue ?? 0) / 10);
const UP = -2, rnd = (a: number, b: number) => a + Math.random() * (b - a), late = (t: number) => t + rnd(0, 0.008);
const H: Record<string, Chord> = {
  Bm: chord('B1', 'B D F#'), 'F#m/A': chord('A1', 'F# A C#'), G: chord('G1', 'G B D'), 'D/F#': chord('F#1', 'D F# A'), Em: chord('E2', 'E G B'), 'Bm/D': chord('D2', 'B D F#'), 'E/C#': chord('C#2', 'C# E G'), 'F#': chord('F#1', 'F# A# C#'), 'F#7': chord('F#1', 'F# A# C# E'),
  D: chord('D2', 'D F# A'), 'A/C#': chord('C#2', 'A C# E'), 'F#m': chord('F#1', 'F# A C#'), A: chord('A1', 'A C# E'), 'G/B': chord('B1', 'G B D'), Em7: chord('E2', 'E G B D'),
};
/** Four lines of eight bars and the first again: the dance, its answer, a lighter one in the major, a slow turn with hands held high, home. */
const A = 'B4:2 F#5:3 E5:1 | D5:1 E5:1 C#5:2 A4:2 | G4:1 B4:1 D5:2 C#5:1 B4:1 | A4:3 F#4:1 A4:2 | B4:2 G5:3 F#5:1 | E5:1 F#5:1 D5:2 B4:2 | C#5:1 D5:1 E5:2 G5:1 E5:1 | F#5:4 -:2';
const A2 = 'B4:2 F#5:3 E5:1 | D5:1 E5:1 C#5:2 A4:2 | G4:1 B4:1 D5:2 G5:1 F#5:1 | E5:3 D5:1 F#5:2 | G5:2 E5:1 F#5:1 G5:1 E5:1 | F#5:2 D5:1 E5:1 F#5:1 D5:1 | E5:2 C#5:2 A#4:2 | B4:4 -:2';
const B = 'F#5:2 A5:3 G5:1 | E5:1 G5:1 E5:2 C#5:2 | D5:2 F#5:3 E5:1 | C#5:1 E5:1 C#5:2 A4:2 | B4:1 D5:1 G5:2 B5:2 | A5:3 F#5:1 D5:2 | E5:1 F#5:1 G5:1 F#5:1 E5:1 D5:1 | C#5:4 -:2';
const C = '-:2 B5:4 | A5:2 F#5:4 | -:2 G5:4 | F#5:2 D5:4 | -:2 B5:2 A5:2 | G5:2 E5:2 C#5:2 | E5:2 D5:1 C#5:1 A#4:2 | F#5:4 -:2';
const melody = tune([A, A2, B, C, A2].join('|'), 6, UP);
const UA = 'D4:6 | C#4:6 | B3:4 D4:2 | D4:6 | G4:4 E4:2 | F#4:4 D4:2 | E4:4 C#4:2 | C#4:4 A#3:2', UA2 = 'D4:6 | C#4:6 | B3:4 D4:2 | A3:4 D4:2 | E4:4 G4:2 | D4:4 F#4:2 | C#4:4 E4:2 | D4:6';
const counter = tune([UA, UA2, 'A3:4 D4:2 | C#4:6 | F#4:4 D4:2 | A3:6 | D4:4 G4:2 | F#4:4 A4:2 | G4:4 E4:2 | E4:6', 'D4:6 | F#4:6 | E4:6 | B3:6 | D4:4 F#4:2 | C#4:4 A3:2 | F#4:4 C#4:2 | A#3:4 C#4:2', UA2].join('|'), 6, UP);
const low = (c: Chord) => { let m = c.bass; while (m < 33) m += 12; return m; };
const score: Score = {
  bars: 40, steps: 6, step: 0.222, beat: 2, key: UP, trim: 1.2, melody, counter,
  dusk: line('Bm F#m/A G D/F# Em Bm/D E/C# F#  Bm F#m/A G D/F# Em Bm/D F#7 Bm  D A/C# Bm F#m G D/F# Em7 A  G D/F# Em Bm G A F#7 F#  Bm F#m/A G D/F# Em Bm/D F#7 Bm', H, UP),
  mix: { pad: [0.46, 0.8], pluck: [0.60, 0.5], echo: [0.42, 0.6], bass: [0.50, 0], melody: [0.94, 0.25], perc: [0.5, 0.5], counter: [0.40, 0.35], sparkle: [0.36, 0.8] },
  pad: { low: 54, count: 4, attack: 0.35, release: 0.5, level: 0.10 },
  live: { slow: 0.03, room: p => (state(p) ? 0.55 : 0.3 + 0.6 * Math.max(p.progress, p.dawn)), moods: [{}, { cue: 5, progress: 1 }, { cue: 1 + STILL }, { cue: 1 + HELD }] },
  levels(p) {
    const n = p.dawn > 0.5 ? 5 : flowers(p), dark = Math.max(p.progress, p.dawn), is = p.dawn > 0.02 ? 0 : state(p), none = { pad: 0, pluck: 0, echo: 0, bass: 0, melody: 0, perc: 0, counter: 0, sparkle: 0 };
    if (is === 1) return none; if (is === 2) return { ...none, bass: 1 };
    return { bass: 0.8, pluck: 0.8, melody: 0.74 + 0.05 * Math.min(4, n), perc: n >= 1 ? 0.8 : 0, counter: n >= 2 ? 0.85 : 0, echo: n >= 3 ? 0.7 : 0.4 * dark, sparkle: n >= 4 ? 0.85 : 0.5 * dark, pad: Math.max(n >= 5 ? 0.6 : 0, 0.9 * dark) };
  },
  play(h, s, t, p) {
    const { bar, chord: c, step } = p, root = low(c), slow = bar >= 24 && bar < 32, notes = spread(c, 57, 6), last = bar % 8 === 7, is = state(p);
    // On its toes the bass gets a second one under it, hardly breathing. The rest is written all the same: only the levels are down, so that the dance is there at once when he lets go.
    if (is === 2 && (s === 0 || s === 3)) h.tine('bass', 1, 'bass', root, t, s ? 0.24 : 0.34, step * 2.4);
    for (const [at, m, len] of melody[bar]) { if (at !== s) continue; const v = (s === 0 ? 0.66 : len > 1 ? 0.6 : 0.48) * rnd(0.94, 1.05), when = late(t);
      h.tine('melody', 1, slow ? 'zither' : 'lute', m, when, v, len * step * 1.5); h.tine('melody', 1, 'box', m, when + 0.004, v * 0.34, len * step * 1.4);
      if (len >= 3 && !slow) h.tine('melody', 1, 'lute', m + (c.pcs.indexOf((m + 2) % 12) >= 0 ? 2 : 1), when - 0.055, v * 0.34, 0.06); // a small ornament before a long note
      if (len >= 2) h.wind('echo', 2, 'pipe', m, t, len * step * 0.9, slow ? 0.62 : 0.5); }
    // The step of the dance: one foot down, two on the toes.
    if (s === 0) h.tine('bass', 1, slow ? 'bass' : 'pizz', root, t, 0.66, step * 3); if (s === 4 && !last && !slow) h.tine('bass', 1, 'pizz', root + (c.pcs.indexOf((root + 7) % 12) >= 0 ? 7 : 12), t, 0.4, step * 1.6);
    if (slow) { h.tine('pluck', (s % 3) as 0 | 1 | 2, 'harp', notes[[0, 2, 3, 4, 3, 2][s]], late(t), (s ? 0.30 : 0.42) * rnd(0.9, 1.06), step * 3); }
    else if ((s === 2 || s === 4) && !(last && s === 4)) for (let j = 0; j < 3; j++) h.tine('pluck', j as 0 | 1 | 2, 'pizz', notes[(bar % 2) + j], late(t) + j * 0.007, (s === 2 ? 0.40 : 0.32) * rnd(0.9, 1.06), step);
    if (last && s >= 3) h.tine('pluck', 1, 'lute', notes[s - 1], late(t), 0.32, step); // the curtsey
    if (s === 0) h.hit('perc', 1, 50, t, 0.40 * rnd(0.9, 1.06)); if (s === 2 || s === 4) h.air('perc', s === 2 ? 0 : 2, 'shaker', t, 0.26 * rnd(0.85, 1.1), 1.2); if (s === 5 && bar % 2) h.air('perc', 1, 'tick', t, 0.16, 1.3);
    for (const [at, m, len] of counter[bar]) if (at === s) h.wind('counter', 0, slow ? 'strings' : 'alto', m, t, len * step * 0.96, 0.85);
    if (s % 2 && (s + bar * 2) % 5 < 2) h.tine('sparkle', s % 4 === 1 ? 0 : 2, 'glass', spread(c, 78, 5)[(s + bar * 3) % 5], late(t), 0.26 * rnd(0.75, 1));
  },
};

/** What a shadow says: nothing. What it does can be heard. */
function effect(k: Kit, type: string, t: number, n: number, far: number, _i: number): boolean {
  const near = Math.max(0, 1 - 0.6 * far);
  switch (type) {
    case 'crouch': // Somebody has opened an eye. A string is drawn, up and up.
      k.note('block', 81, t, 0.34 * near); k.note('pizz', 62, t, 0.5 * near, 0.3); k.tone(50, 57, t + 0.02, 0.4, 0.55, 0.10 * near, 'triangle', 620); for (let j = 0; j < 5; j++) k.air('tick', t + 0.1 + j * 0.085 - j * j * 0.004, (0.08 + 0.03 * j) * near, 0.7 + 0.12 * j); return true;
    case 'lunge': k.drum(45, t, 0.6 * near, 1.1); k.whoosh(300, 2600, 700, t, 0.34, 0.55 * near, 0.7); k.air('brush', t + 0.01, 0.5 * near, 0.8); k.note('lute', 50, t, 0.5 * near, 0.4); k.note('lute', 56, t + 0.012, 0.32 * near, 0.35); k.air('brush', t + 0.2, 0.22 * near, 0.55); return true;
    case 'tread': k.drum(57, t, 0.42, 1.3, 0.2); k.note('pizz', 50, t, 0.7, 0.5); k.note('pizz', 57, t + 0.01, 0.46, 0.4); k.tone(74, 66, t, 0.01, 0.16, 0.10, 'triangle', 1800); k.whoosh(1200, 500, 260, t, 0.24, 0.2, 0.7); return true;
    case 'let-go': [62, 66, 69, 74].forEach((m, j) => k.note('lute', m, t + j * 0.038, (0.34 - 0.03 * j) * near, 0.3)); k.whoosh(260, 1500, 900, t, 0.3, 0.26 * near, 0.6); k.note('block', 74, t + 0.16, 0.2 * near); return true;
    case 'door': // The lattice goes up on its small wheel, or comes down on the gravel.
      if (n) { for (let j = 0; j < 7; j++) k.air('tick', t + j * 0.036, 0.26 - 0.02 * j, 0.7 + 0.07 * j); k.note('block', 69, t, 0.34); k.note('block', 74, t + 0.09, 0.32); k.note('kalimba', 81, t + 0.2, 0.3); k.whoosh(400, 1100, 800, t, 0.3, 0.14, 0.6); }
      else { k.whoosh(900, 500, 300, t, 0.14, 0.16, 0.6); k.drum(48, t + 0.1, 0.5, 1, 0.3); k.note('block', 57, t + 0.1, 0.5); k.note('block', 50, t + 0.115, 0.4); k.air('soft', t + 0.12, 0.07, 0.55); } return true;
    case 'puff': k.whoosh(1500, 700, 220, t, 0.5, 0.3 * near, 0.5); k.note('glass', 78, t + 0.05, 0.16 * near, 0.8); k.note('glass', 74, t + 0.17, 0.12 * near, 0.8); return true;
    case 'patter': // Evening. Nine pairs of long feet over the grass.
      for (let j = 0; j < 46; j++) { const at = t + 0.5 + j * 0.098 + rnd(0, 0.05), v = Math.sin(Math.PI * Math.min(1, (j + 3) / 46)); k.air(j % 3 ? 'soft' : 'brush', at, (j % 3 ? 0.05 : 0.14) * v, rnd(0.55, 0.85)); if (j % 4 === 1) k.note('pizz', [62, 66, 69, 74, 71, 78][(j >> 2) % 6], at, 0.18 * v, 0.2); } return true;
  }
  return false;
}
/** Listens for the nearest of them, for who is put out by a flower, and for the evening. */
export function toesEar(): Ear {
  const them = level.spawns.flatMap((sp, i) => (sp.kind === 'shade' ? [{ sp, i, dark: true }] : [])); let holding = -1, off = false;
  return (s, _t, x, _y, to) => {
    let is = 0, who = -1; for (const o of them) { const e = s.enemies[o.i]; if (!e) continue; const m = moodOf(o.sp, e), near = Math.abs(e.x - x) < 14 && Math.abs(o.sp.y - s.y) < 6;
      if (e.dark && !o.dark && near && !s.won) to.sound('puff', 1, e.x); o.dark = !!e.dark; if (!near) continue; if (m.is === 'held' && (e.stood ?? 0) > 0) { is = 2; who = o.i; } else if (m.is === 'crouch' && !is && s.y - o.sp.y < 2) is = 1; }
    if (s.won) is = 0; to.cue(Math.min(5, s.blooms.filter(Boolean).length) + is * 10);
    // It holds its breath, and that can be heard too.
    if (who !== holding) { holding = s.won ? -1 : who; to.hold(holding < 0 ? null : (k, at) => k.held(50, 51.2, at + 0.05, 0.5, 6, 0.10, 'triangle', 420, [340, 620, 0.10])); }
    if (s.won && !off) to.sound('patter', 1); off = s.won;
  };
}
const NOTES = { lute: [50, 56, 62, 66, 69, 74], pizz: [50, 57, 62, 66, 69, 71, 74, 78], block: [50, 57, 69, 74, 81], kalimba: [81], glass: [74, 78] } as const;
export const TOES: Land = { score, sounds: [...Object.entries(NOTES).flatMap(([n, ms]) => ms.map(m => [n, m + UP] as never)), ['tick'], ['soft'], ['brush']], effect, ear: toesEar };

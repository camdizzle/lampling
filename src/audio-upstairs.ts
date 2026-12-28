/**
 * "I Beg Your Pardon": an original piece written for this game. A brisk march for a muted trumpet that would like to be bold and is sorry about it each time. In B minor and D, heard a fifth lower, 16 bars of 1.92 s.
 *   Four phrases of two bars. The trumpet steps out with the game's rising fifth; then somebody overhead answers with the same phrase **turned upside down**, on glass, from high up. That answer is worked out from the tune (`answer`), not written.
 *   After each phrase the clarinet says sorry: two notes, falling.
 * The flowers bring the band: a plucked bass that walks, a brush on a drum, the clarinet, strings on the off-beat, a harp, glass stars. When she sleeps the band goes on tiptoe: everything in whispers, and the tune at a felt piano.
 */
import type { Ear } from './audio';
import type { Land } from './audio-land';
import type { Kit } from './audio-noon-fx';
import type { Levels, Mood, Score } from './audio-pieces';
import { chord, line, spread, tune, type Chord, type Note } from './audio-score';
import type { TineName } from './audio-synth';
import { UP as PLACES } from './levels/upstairs';
import { level } from './level';

/** Written in D, heard in G. */
const UP = -7, S = 16, rnd = (a: number, b: number) => a + Math.random() * (b - a), late = (t: number) => t + rnd(0, 0.009);
const H: Record<string, Chord> = { D: chord('D2', 'D F# A'), A7: chord('A1', 'A C# E G'), A: chord('A1', 'A C# E'), Bm: chord('B1', 'B D F# A'), 'F#m': chord('F#2', 'F# A C#'), G: chord('G2', 'G B D'), Em: chord('E2', 'E G B D'), 'D/F#': chord('F#2', 'D F# A'), D6: chord('D2', 'D F# A B') };
const BARS = 'D A7 Bm F#m  G A Em D/F#  Bm F#m G D  Em G A7 D';
const PHRASES = [`D5:3 D5:1 A5:4 G5:3 F#5:1 E5:4 | E5:3 F#5:1 G5:4 E5:4 -:4`, `G5:3 B5:1 D6:4 C#6:3 B5:1 A5:4 | A5:3 B5:1 C#6:4 E5:4 -:4`, `B4:3 B4:1 F#5:4 E5:3 D5:1 B4:4 | C#5:3 D5:1 F#5:4 C#5:4 -:4`, `G5:3 F#5:1 E5:4 F#5:3 G5:1 B5:4 | B5:4 A5:2 G5:2 D5:4 -:4`];
const HARMONY = line(BARS, H, UP), SCALE = [2, 4, 6, 7, 9, 11, 1].map(p => (p + UP + 24) % 12);
/** A phrase on its head: what rose falls. Each note then goes to the nearest one that fits, on the beat one of the chord's. */
function answer(p: Note[][], bar: number): Note[][] {
  return p.map((notes, b) => notes.map(([at, m, len]): Note => { const pcs = at % 4 === 0 ? HARMONY[(bar + 2 + b) % 16].pcs : SCALE, want = 2 * (74 + UP) + 12 - m; for (let d = 0; d < 7; d++) for (const q of [want - d, want + d]) if (pcs.includes(((q % 12) + 12) % 12)) return [at, q, len]; return [at, want, len]; }));
}
const BOLD = PHRASES.map(p => tune(p, S, UP)), REPLY = BOLD.map((p, i) => answer(p, i * 4)), REST: Note[] = [];
const TUNE = BOLD.flatMap(p => [...p, REST, REST]), HERS = REPLY.flatMap(p => [REST, REST, ...p]);
/** Sorry, says the clarinet, at the end of what the trumpet has said, and then keeps quiet company. */
const LOW = tune(`F#3:8 A3:8 | -:12 C#4:2 B3:2 | B3:8 D4:8 | A3:8 C#4:8 | B3:8 D4:8 | -:12 E4:2 C#4:2 | G3:8 B3:8 | A3:8 F#3:8
  | F#3:8 D4:8 | -:12 A3:2 F#3:2 | B3:8 D4:8 | A3:8 F#3:8 | G3:8 B3:8 | -:12 D4:2 B3:2 | C#4:8 A3:8 | F#3:16`, S, UP);
/** `Mood.cue`: how many flowers are awake, and twenty more once she sleeps. */
const flowers = (p: Mood) => (p.dawn > 0 ? 8 : (p.cue ?? 0) % 20), asleep = (p: Mood) => (p.cue ?? 0) >= 20, part = (n: number, a: number) => Math.max(0, Math.min(1, (n - a + 1) / 1.5));
const score: Score = {
  bars: 16, steps: S, step: 0.12, beat: 4, key: UP, trim: 1.42, melody: TUNE, counter: LOW, dusk: HARMONY, dawn: line('D6 A7 Bm F#m  G A Em D/F#  Bm F#m G D6  Em G A7 D6', H, UP),
  mix: { pad: [0.36, 0.8], pluck: [0.5, 0.5], echo: [0.52, 0.7], bass: [0.5, 0], melody: [0.62, 0.14], perc: [0.46, 0.5], counter: [0.42, 0.3], sparkle: [0.3, 0.9] },
  pad: { low: 50, count: 3, attack: 0.7, release: 1.1, level: 0.05 }, live: { room: () => 0.85, slow: 1.1, moods: [0, 2, 3, 5, 6, 7, 28].map(cue => ({ cue })) },
  pace: p => (asleep(p) && !p.dawn ? 1.16 : 1),
  levels(p): Levels {
    const n = flowers(p), q = asleep(p) && !p.dawn; if (q) return { pad: 0.6, pluck: 0.32, echo: 0.42, bass: 0.36, melody: 0.5, perc: 0.3, counter: 0.3, sparkle: 0.5 };
    return { pad: 0.4 + 0.05 * n, pluck: 0.9 * part(n, 4), echo: 0.66 + 0.04 * n, bass: 0.5 + 0.5 * part(n, 1), melody: 0.92, perc: 0.45 + 0.5 * part(n, 2), counter: 0.55 + 0.4 * part(n, 3), sparkle: Math.max(p.dawn, 0.9 * part(n, 6)) };
  },
  play(h, s, t, p) {
    const { bar, chord: c, step, on } = p, n = flowers(p), q = asleep(p) && !p.dawn, low = c.bass < 30 ? c.bass + 12 : c.bass, fifth = c.pcs.includes((low + 7) % 12) ? low + 7 : low + 12, up = spread(c, 53, 4);
    if (on.bass > 0.01) { if (s === 0) h.tine('bass', 1, 'pizz', low, t, 0.62); if (s === 8) h.tine('bass', 1, 'pizz', n > 0 ? fifth : low, t, 0.46); if (n > 0 && (s === 4 || s === 12)) h.tine('bass', 1, 'pizz', low + 12, t, 0.2); if (n > 4 && s === 14 && bar % 2) h.tine('bass', 1, 'pizz', low + 2 - (c.pcs.includes((low + 2) % 12) ? 0 : 2), t, 0.24); if (s === 0) h.tine('bass', 1, 'bass', low, t, 0.26, step * 7); }
    // The trumpet, with its hat held in front of it.
    if (on.melody > 0.01) for (const [at, m, len] of TUNE[bar]) if (at === s) { const v = (s % 8 === 0 ? 1 : 0.86) * rnd(0.94, 1.04), when = late(t); if (q) { h.tine('melody', 1, 'felt', m, when, 0.6 * v); h.tine('melody', 0, 'felt', m - 12, when + 0.015, 0.2 * v); } else { h.wind('melody', 1, 'pipe', m, when, len * step * 0.72, 0.5 * v); h.wind('melody', 1, 'horn', m, when, len * step * 0.68, 0.72 * v); } }
    // Her answer, from overhead.
    if (on.echo > 0.01) for (const [at, m, len] of HERS[bar]) if (at === s) { const when = late(t); h.tine('echo', s % 8 < 4 ? 0 : 2, 'glass', m + 12, when, q ? 0.3 : 0.4); h.tine('echo', 1, 'bowl', m, when, 0.2, step * len * 1.6); if (len > 3 && n > 2 && !q) h.wind('echo', 2, 'rim', m, when, len * step * 0.95, 0.42); }
    if (on.counter > 0.01) for (const [at, m, len] of LOW[bar]) if (at === s) { const sorry = len === 2; if (sorry || n > 2) h.wind('counter', sorry ? 2 : 0, 'clarinet', sorry ? m + 12 : m, t, step * len * (sorry ? 0.8 : 0.94), sorry ? 0.8 - 0.25 * +(s === 14) : 0.55); }
    if (on.pluck > 0.01) { if (s % 8 === 4) for (const m of [up[1], up[2]]) h.tine('pluck', 2, 'bow', m, late(t), 0.2); if (n > 4 && s % 4 === 2) h.tine('pluck', 0, 'harp', spread(c, 62, 5)[(s >> 2) + (bar & 1)], late(t), 0.24); }
    if (on.perc > 0.01) {
      // Slippers: a brush on every beat, and with the second flower a small drum that marches along.
      if (s % 4 === 0) h.air('perc', s % 8 ? 2 : 0, 'brush', late(t), 0.15 * rnd(0.85, 1.1), s % 8 ? 1.5 : 1.15); if (n > 1 && !q) { if (s === 0 || s === 8) h.hit('perc', 1, 43, t, 0.3); if ([4, 12, 14, 15].includes(s) && (s < 14 || bar % 2)) h.air('perc', 1, 'shaker', late(t), s > 12 ? 0.1 : 0.16, 0.8); } if (n > 5 && !q && bar % 4 === 3 && s > 11) h.air('perc', 1, 'tick', t, 0.06 + 0.02 * (s - 12), 0.8);
    }
    if (on.sparkle > 0.01 && (s === 6 || s === 10) && (bar + s) % 4 !== 1) h.tine('sparkle', s === 6 ? 0 : 2, 'glass', spread(c, 77, 4)[(bar + s) % 4], late(t), 0.2 * rnd(0.7, 1));
  },
};

/** How many pillows she has thrown, for the note that each one gets. */
let count = 0;
function effect(k: Kit, type: string, t: number, n: number, far: number): boolean {
  const v = 1 - 0.55 * far;
  switch (type) {
    // "Who is that?" Three syllables, and the last goes up.
    case 'who': k.hush(0.55, 1.1, t); k.sing([[0, 64, 340, 800, 0], [0.05, 66, 380, 850, 0.9], [0.17, 65, 520, 1100, 0.7], [0.2, 65, 360, 1500, 0.15], [0.26, 63, 400, 1700, 0.8], [0.36, 63, 420, 1700, 0.2], [0.42, 64, 640, 1250, 0.95], [0.62, 71, 700, 1300, 0.7], [0.74, 73, 600, 1200, 0]], t + 0.05, 0.7, 0.3); k.note('glass', 78, t + 0.75, 0.08, 1); return true;
    // She has heard: the trumpet turns, a spring of the bed, and the pillow is up.
    case 'aim': k.note('bell', 69, t, 0.07 * v, 0.5); k.tone(57, 62, t, 0.02, 0.2, 0.09 * v, 'triangle', 900); k.air('brush', t, 0.22 * v, 0.8); k.note('kalimba', 69, t + 0.14, 0.16 * v, 0.4); return true;
    case 'pillow':
      // It lets go: a slow whistle, falling, that one hears without looking up.
      if (!n) { k.tone(81, 66, t, 0.05, 0.78, 0.055 * v, 'sine', 2400); k.whoosh(900, 700, 320, t, 0.8, 0.14 * v, 0.7); return true; }
      // It lies: feathers and a floor. Its note waits for the march.
      k.drum(38, t, 0.4 * v, 0.72, 0.4); k.whoosh(240, 330, 130, t, 0.3, 0.2 * v, 0.6); k.whoosh(420, 900, 260, t, 0.36, 0.18 * v, 0.6); k.note('kalimba', k.tone4(57, count++ % 3), k.grid(t, 2), 0.24 * v, 0.8); return true;
    case 'push': k.whoosh(220, 640, 260, t, 0.5, 0.3 * v, 0.7); k.air('brush', t, 0.16 * v, 0.6); k.note('kalimba', 62, t, 0.16 * v, 0.4); k.note('kalimba', 69, t + 0.09, 0.18 * v, 0.4); return true;
    // He comes down on one: no noise at all, only breath let out, and something pleased.
    case 'puff': k.whoosh(520, 340, 160, t, 0.34, 0.24 * v, 0.6); k.whoosh(240, 330, 130, t, 0.3, 0.1 * v, 0.6); k.tone(50, 57, t, 0.02, 0.2, 0.07 * v, 'triangle', 700); k.note('bowl', 74, t + 0.03, 0.09 * v, 0.8); return true;
    // A pillar of the sea comes down.
    case 'draw': k.whoosh(1500, 500, 260, t, 1.3, 0.3 * v, 0.6); [81, 78, 74, 69, 66].forEach((m, j) => { k.note('glass', m, t + 0.08 + j * 0.12, 0.17 * v, 1.6); if (j > 2) k.note('bowl', m - 12, t + 0.1 + j * 0.12, 0.2 * v, 2); }); for (let j = 0; j < 6; j++) k.drop(74 + ((j * 5) % 12), t + 0.6 + j * 0.13, 0.12 * v); return true;
    // She lies down. One long breath, the bed says what beds say, and then two seconds of nothing.
    case 'aunt-sleeps': k.hush(0.02, 3.1, t); k.drum(38, t, 0.35, 0.62, 0.5); k.whoosh(240, 330, 130, t, 0.3, 0.24, 0.6); k.note('bell', 57, t + 0.05, 0.05, 0.6); k.sing([[0, 57, 420, 900, 0], [0.5, 59, 560, 1050, 0.75], [1.0, 55, 460, 940, 0.55], [1.9, 50, 320, 720, 0]], t + 0.35, 1.3, 0.24); k.note('bowl', 62, t + 2.5, 0.16, 2.6); k.note('bowl', 69, t + 2.75, 0.12, 2.4); return true;
  }
  return false;
}
function ear(): Ear {
  const up = level.blooms.map(() => false); let first = true;
  return (s, _t, _x, _y, to) => {
    const bed = PLACES.last, down = (s.noon?.aunt?.done ?? 0) > 3.2; to.cue(s.blooms.filter(Boolean).length + (down ? 20 : 0));
    // The sea that comes down to a flower has a sound of its own.
    level.waters.forEach(w => { if (w.wake === undefined) return; const on = s.glow[w.wake] > 0; if (on && !up[w.wake] && !first) to.sound('draw', w.wake === bed ? 1 : 0, w.x + w.w / 2); up[w.wake] = on; }); first = false;
  };
}
const NOTES: [TineName, number, number][] = [['pizz', 26, 58], ['bass', 26, 46], ['bow', 53, 70], ['harp', 62, 86], ['felt', 52, 80], ['glass', 70, 104], ['bowl', 55, 90], ['kalimba', 55, 76]];
export const UPSTAIRS: Land = { score, effect, ear, sounds: [['soft'], ['brush'], ['tick'], ['shaker'], ['drop'], ['drum', 43], ['drum', 38], ['bell', 57], ['bell', 69], ...NOTES.flatMap(([n, a, b]) => Array.from({ length: Math.floor((b - a) / 3) + 1 }, (_, i) => [n, a + i * 3] as const))] };

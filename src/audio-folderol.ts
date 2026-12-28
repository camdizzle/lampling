/**
 * "Spring Cleaning, in a Hurry": an original piece written for this game. The waltz of her house (audio-folds.ts) for spoons and thread, once she has seen the state of the floor. She thinks as she folds: the tune's first bar, laid out as in the house, then folded in half and said again twice as quick.
 *   A (0-15)  E minor, the rising fifth that leans back a step, a shelf higher each time
 *   B (16-23) G major, down the ladder and down it again in half the time
 * The house takes 0.95 s to a bar. She takes 0.88 in the first round, then 0.79, then 0.7. While the pile sways there is no tune, only two notes that cannot decide; when a night is pulled out the waltz trips over its own feet and one held note is left. Played from `folderol-wake` until `folderol-done`, docs/world2-board.md 6.3.
 * Its state comes with the events: `folderol-run` and `folderol-sway` carry the round as `n` (0 to 2), `folderol-pull` which night it was (1 to 3). Her own sounds are at the end; audio-folds.ts hands on `folderol-wake`, which still finds the piece of the house playing.
 */
import type { Land } from './audio-land';
import type { Kit } from './audio-noon-fx';
import type { Levels, Mood, Score } from './audio-pieces';
import { chord, line, spread, tune, type Chord } from './audio-score';
import type { Want } from './audio-synth';

const STEPS = 6, BAR = [0.88, 0.79, 0.7], rnd = (a: number, b: number) => a + Math.random() * (b - a), late = (t: number) => t + rnd(0, 0.006);
const HT: Record<string, Chord> = {
  G: chord('G1', 'G B D'), 'G/B': chord('B1', 'G B D'), Am: chord('A1', 'A C E'), D7: chord('D2', 'D F# A C'), D: chord('F#1', 'D F# A'), Bm: chord('B1', 'B D F#'), Em: chord('E2', 'E G B'), B7: chord('B1', 'B D# F# A'), C: chord('C2', 'C E G'), A7: chord('A1', 'A C# E G'),
};
const WALTZ = {
  tune: tune(`E4:2 B4:3 A4:1 | E4:1 B4:1 A4:1 G4:1 F#4:1 E4:1 | A4:2 E5:3 D5:1 | A4:1 E5:1 D5:1 C5:1 B4:1 A4:1 | B4:2 F#5:3 E5:1 | B4:1 F#5:1 E5:1 D5:1 C#5:1 B4:1 | C5:2 A4:2 F#4:2 | G4:4 -:2
    | E4:2 B4:3 A4:1 | E4:1 B4:1 A4:1 G4:1 A4:1 B4:1 | C5:2 G5:3 F#5:1 | C5:1 G5:1 F#5:1 E5:1 D5:1 C5:1 | B4:2 E5:2 G5:2 | F#5:1 E5:1 D#5:1 E5:1 F#5:1 D#5:1 | E5:1 D#5:1 E5:1 F#5:1 G5:1 A5:1 | B5:4 -:2
    | D5:2 B4:2 G4:2 | D5:1 B4:1 G4:1 E5:1 D5:2 | E5:2 C5:2 A4:2 | E5:1 C5:1 A4:1 F#5:1 D5:2 | F#5:2 D5:2 B4:2 | G5:1 F#5:1 E5:1 D5:1 C5:1 B4:1 | A4:2 C5:2 E5:2 | D#5:2 F#5:2 B4:2`, STEPS),
  under: tune(`G3:6 | B3:6 | C4:6 | E4:6 | D4:6 | D4:6 | C4:4 A3:2 | B3:6 | G3:6 | B3:6 | E4:6 | E4:6 | B3:6 | A3:6 | G3:6 | F#3:6 | B3:6 | D4:6 | C4:6 | C4:6 | D4:6 | B3:6 | C4:6 | A3:6`, STEPS),
  chords: line('Em Em Am Am Bm Bm D7 G  Em Em C C Em B7 Em B7  G G Am D7 Bm Em Am B7', HT),
};
type Act = 'run' | 'sway' | 'stare';
/** What the last events said. A measuring tool can say it instead, as `cue` 10 to 12, 20 to 22 and 30. */
const now: { heat: number; act: Act } = { heat: 0, act: 'run' };
const state = (p: { cue?: number }) => (p.cue! >= 30 ? { heat: 0, act: 'stare' as Act } : p.cue! >= 10 ? { heat: p.cue! % 10, act: (p.cue! >= 20 ? 'sway' : 'run') as Act } : now);
const LEVELS: Record<Act, (h: number) => Levels> = {
  run: h => ({ pad: 0.4, pluck: 0.92, echo: 0, bass: 0.95, melody: 1, perc: 0.75 + 0.12 * h, counter: 0.4 + 0.25 * h, sparkle: 0.25 * h }),
  sway: h => ({ pad: 0.2, pluck: 1, echo: 0, bass: 0.5, melody: 0, perc: 0.8 + 0.1 * h, counter: 0, sparkle: 0.7 }), stare: () => ({ pad: 0.5, pluck: 0.35, echo: 0, bass: 0, melody: 0, perc: 0.3, counter: 0.9, sparkle: 0.5 }),
};
const score: Score = {
  bars: 24, steps: STEPS, step: BAR[0] / STEPS, beat: 2, key: 5, trim: 1.06, melody: WALTZ.tune, counter: WALTZ.under, dusk: WALTZ.chords,
  pace: p => { const { heat, act } = state(p); return (BAR[heat] / BAR[0]) * (act === 'stare' ? 1.5 : 1); },
  mix: { pad: [0.4, 0.75], pluck: [0.66, 0.5], echo: [0.4, 0.4], bass: [0.46, 0], melody: [0.74, 0.2], perc: [0.56, 0.45], counter: [0.36, 0.3], sparkle: [0.36, 0.7] },
  pad: { low: 55, count: 3, attack: 0.25, release: 0.4, level: 0.09 }, live: { room: () => 1, moods: [10, 11, 12, 20, 21, 22, 30].map(cue => ({ cue })) as Partial<Mood>[] },
  levels: p => { const { heat, act } = state(p); return LEVELS[act](heat); },
  play(h, s, t, { bar, chord: c, step, cue }) {
    const { heat, act } = state({ cue }), notes = spread(c, 55, 6), low = c.bass < 31 ? c.bass + 12 : c.bass;
    if (act === 'stare') { // Nothing goes round any more. One note, and a clock.
      if (s === 0 && bar % 2 === 0) h.wind('counter', 0, 'rim', notes[2] + 12, t, step * 10, 0.9); if (s % 3 === 0) h.air('perc', s ? 2 : 0, 'tick', t, 0.24, s ? 0.55 : 0.7); if (s === 4) h.tine('pluck', 1, 'box', notes[bar % 3] + 12, late(t), 0.22); return;
    }
    if (act === 'sway') { // This way? That way? This way?
      const up = s % 2, lean = 0.75 + 0.25 * Math.sin((bar * STEPS + s) * 0.9); h.tine('pluck', up ? 2 : 0, 'wood', notes[up ? 2 : 0], t, 0.5 * lean); h.tine('pluck', up ? 2 : 0, 'pizz', notes[up ? 3 : 1] + 12, t + step * 0.08, 0.42 * lean); if (up) h.tine('pluck', 1, 'pizz', notes[4] + 12, t + step / 2, 0.22);
      if (s % 3 === 0) h.tine('sparkle', 1, 'box', notes[3] + 24, t, 0.32); h.air('perc', up ? 2 : 0, 'tick', t, 0.26 * lean, up ? 1.15 : 0.85); if (s === 0) h.hit('perc', 1, 45, t, 0.24); return;
    }
    // Foot, spoon, spoon. The spoons rattle a little more in every round.
    if (s === 0) { h.tine('bass', 1, 'bass', low, t, 0.62, step * 2.6); h.tine('bass', 1, 'pizz', low + 12, t, 0.4); h.hit('perc', 1, 38, t, 0.5 * rnd(0.94, 1.05)); if (bar % 2 === 0) h.air('perc', 0, 'brush', t, 0.24, 0.8); }
    if (s === 2 || s === 4) { const v = s === 2 ? 0.46 : 0.38; h.tine('pluck', s === 2 ? 0 : 2, 'pizz', notes[1], late(t), v); h.tine('pluck', s === 2 ? 0 : 2, 'pizz', notes[2], late(t), v * 0.9); if (heat) h.tine('pluck', 1, 'lute', notes[3], late(t), 0.2); h.air('perc', 2, 'tick', t, 0.44 * rnd(0.88, 1.08), 1.25); h.tine('pluck', 1, 'block', notes[3] + 12, t, 0.22 * rnd(0.85, 1.1)); }
    if (s === 3 || heat && s === 5) h.air('perc', 0, 'tick', t, 0.26, 1.5); if (bar % 4 === 3 && s > 2) for (const j of [0, 0.5]) h.air('perc', 2, 'tick', t + j * step, 0.26 + 0.05 * s, 1.1 + 0.1 * s); if (s % 2) h.air('perc', 1, 'shaker', t, 0.18 * rnd(0.85, 1.1), 1.3);
    for (const [at, m, len] of WALTZ.tune[bar]) if (at === s) {
      const when = late(t), v = (len > 1 ? 1 : 0.86) * rnd(0.95, 1.05), dur = len * step * 0.8; h.tine('melody', 1, 'zither', m, when, 0.52 * v); h.tine('melody', 0, 'pizz', m, when, 0.34 * v);
      if (!heat) h.wind('melody', 2, 'clarinet', m, when, dur, 0.5 * v); else { h.wind('melody', 2, heat > 1 ? 'whistle' : 'pipe', heat > 1 ? m + 12 : m, when, dur, 0.62 * v); h.tine('melody', 2, heat > 1 ? 'marimba' : 'box', m + 12, when, 0.3 * v); }
    }
    for (const [at, m, len] of WALTZ.under[bar]) if (at === s) h.wind('counter', 0, heat ? 'strings' : 'clarinet', m, t, len * step * 0.94, 0.75);
    if ((s * 5 + bar * 2) % 6 === 1) h.tine('sparkle', s % 2 ? 0 : 2, 'glass', spread(c, 81, 3)[(s + bar) % 3], late(t), 0.26);
  },
};

const sounds: Want[] = [['soft'], ['brush'], ['tick'], ['drum', 38], ['drum', 45], ...[50, 54, 57, 62, 66, 69, 74].map(m => ['pizz', m] as const), ...[50, 57, 62].map(m => ['wood', m] as const), ...[62, 66, 69, 74, 78, 81, 86].flatMap(m => [['kalimba', m], ['glass', m], ['box', m]] as const), ...[50, 57, 62, 66, 69, 74, 78, 81, 86].map(m => ['harp', m] as const)];
/** Her voice: a very small one, that goes up whatever she says. */
const squeak = (k: Kit, from: number, to: number, t: number, len: number, v: number) => { k.tone(from, to, t, 0.012, len, 0.20 * v, 'sine', 5200); k.tone(from + 12, to + 12, t + 0.004, 0.012, len * 0.7, 0.055 * v, 'triangle', 6000); k.whoosh(2600, 3800, 3000, t, len * 0.6, 0.05 * v, 1.4); };
/** Silk that comes loose all at once and runs out over the hand. */
const silk = (k: Kit, t: number, len: number, v: number) => { k.air('brush', t, 0.34 * v, 1.5); k.whoosh(900, 4200, 1500, t, len, 0.5 * v, 0.7); k.whoosh(260, 900, 220, t + 0.03, len * 1.15, 0.42 * v, 0.6); for (let j = 0; j < 4; j++) k.air('soft', t + 0.05 + j * len * 0.2, 0.06 * v * 0.8 ** j, 0.9 - 0.08 * j); };

function effect(k: Kit, type: string, t: number, n: number, _far: number): boolean {
  switch (type) {
    case 'folderol-wake': // Oh! Feet, on a clean floor. Two claps, and on to the pile.
      Object.assign(now, { heat: 0, act: 'run' }); k.hush(0.35, 0.9, t); squeak(k, 81, 90, t, 0.16, 1); squeak(k, 86, 83, t + 0.26, 0.10, 0.7); squeak(k, 83, 92, t + 0.38, 0.18, 0.9); for (const j of [0, 1]) { k.air('tick', t + 0.66 + j * 0.13, 0.4, 1.2); k.note('block', j ? 74 : 69, t + 0.66 + j * 0.13, 0.34, 0.2); } [62, 66, 69, 74].forEach((m, j) => k.note('pizz', m, t + 0.86 + j * 0.055, 0.36, 0.3)); k.air('soft', t + 1.08, 0.09, 0.6); return true;
    case 'folderol-run': // Off again: silk on boards, on four corners.
      Object.assign(now, { heat: Math.max(0, Math.min(2, n)), act: 'run' }); k.whoosh(420, 1300, 600, t, 0.34, 0.34, 0.8); for (let j = 0; j < 5; j++) k.air('soft', t + j * (0.085 - 0.01 * n), 0.06 + 0.009 * j, 0.55 + 0.08 * (j % 2)); return true;
    case 'folderol-sway': // The tell, always the same: a creak that leans over, and two bright notes. Now.
      Object.assign(now, { heat: Math.max(0, Math.min(2, n)), act: 'sway' }); k.drum(45, t, 0.4, 0.9, 0.2); k.tone(45, 52, t + 0.03, 0.05, 0.34, 0.13, 'triangle', 700); k.tone(52, 44, t + 0.36, 0.05, 0.4, 0.11, 'triangle', 640); k.note('wood', 50, t + 0.02, 0.4, 0.5); k.note('box', 81, t + 0.05, 0.36, 0.8); k.note('box', 86, t + 0.17, 0.42, 1.2); k.note('glass', 86, t + 0.17, 0.2, 1); return true;
    case 'folderol-pull': // Each night opens on its own chord: a warm one, a cold one, and the one she never lent.
      now.act = 'stare'; k.hush(0.16, n > 2 ? 2.2 : 1.05, t); silk(k, t, n > 2 ? 1.3 : 0.8, 1); k.drum(45, t, 0.5, 1.1);
      if (n === 2) { [86, 81, 78, 74, 69, 66].forEach((m, j) => k.note('box', m, t + 0.05 + j * 0.075, 0.34 - 0.02 * j, 1.4)); [81, 78, 74].forEach((m, j) => k.note('glass', m, t + 0.09 + j * 0.15, 0.2, 1.8)); k.air('soft', t + 0.6, 0.18, 0.45); k.drum(38, t + 0.6, 0.5, 0.8, 0.3); k.whoosh(700, 400, 160, t + 0.55, 0.4, 0.3, 0.6); }
      else if (n > 2) { [50, 57, 62, 66, 69, 74, 78, 81, 86].forEach((m, j) => k.note('harp', m, t + 0.06 + j * 0.085, 0.42 - 0.015 * j, 2.4)); [74, 78, 81, 86].forEach((m, j) => k.note('glass', m, t + 0.75 + j * 0.16, 0.22, 2.4)); for (const m of [50, 57, 62, 66]) k.tone(m, m, t + 0.2, 0.5, 2.6, 0.06, 'triangle', 1300); }
      else { [62, 66, 69, 74, 78, 81].forEach((m, j) => k.note('kalimba', m, t + 0.05 + j * 0.065, 0.4)); for (let j = 0; j < 6; j++) k.note('glass', [81, 86, 78][j % 3], t + 0.5 + j * 0.11, 0.12, 0.7); }
      return true;
    case 'folderol-fright': { // She squeaks, and the waltz falls down the stairs.
      squeak(k, 84, 95, t + 0.05, 0.22, 1); let at = t + 0.24; [74, 69, 71, 66, 62, 57, 54].forEach((m, j) => { k.note('pizz', m, at, 0.36 - 0.02 * j, 0.25); if (j % 2) k.air('tick', at, 0.24, 1.3 - 0.08 * j); at += [0.09, 0.07, 0.13, 0.06, 0.1, 0.17, 0.2][j]; }); for (let j = 0; j < 6; j++) k.air('tick', at + 0.10 * (1 - 0.72 ** j) / 0.28, 0.3 * 0.75 ** j, 1.5); return true;
    }
    case 'spring': // On to the pile and off it again.
      k.note('pizz', 50, t, 0.55, 0.3); k.tone(50, 74, t, 0.01, 0.24, 0.24, 'triangle', 2000); k.air('soft', t, 0.12, 0.6); k.whoosh(400, 1400, 900, t, 0.24, 0.36, 0.8); [66, 74].forEach((m, j) => k.note('marimba', m, t + 0.05 + j * 0.06, 0.24, 0.4)); return true;
    case 'folderol-done': // Her feet are on the floor, and it is dark outside. Oh.
      now.act = 'stare'; k.hush(0.4, 2.2, t); k.air('soft', t, 0.09, 0.6); k.tone(76, 81, t + 0.35, 0.1, 0.5, 0.10, 'sine', 3000); k.tone(81, 78, t + 0.85, 0.12, 0.7, 0.09, 'sine', 2600); [74, 69, 66, 69, 62].forEach((m, j) => { k.note('kalimba', m, t + 0.5 + j * 0.24, 0.34 - 0.03 * j); k.note('box', m + 12, t + 0.51 + j * 0.24, 0.12, 1.2); }); return true;
  }
  return false;
}
export const FOLDEROL: Land = { score, sounds, effect };

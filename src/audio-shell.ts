/**
 * "She Has Not Turned Round Yet": an original piece written for this game, on Nana Fathom's back. It is the lullaby of World 3 in her own heavy slow three, and its first note is missing, as everywhere.
 *   Each fright adds somebody: first plucked strings on tiptoe, then a clarinet that has heard them.
 *   When her eyes turn round everybody holds his breath, and only glass is left.
 *   Her lamp climbs: a harp goes up with it, landing by landing.
 *   Then she blows the first note herself, on her horn. The ferry has the second and the third, the church the fourth, and at last the lullaby begins at its beginning.
 * Played from `fright` on, and to the end (docs/world3/plan.md 8.3 and 9). What has happened comes with the events.
 */
import type { Land } from './audio-land';
import { FIRST, HORN, LULLABY_BARS, LULLABY_STEPS, lullaby, lullabyChords } from './audio-lullaby';
import type { Kit } from './audio-noon-fx';
import type { Levels, Mood, Score } from './audio-pieces';
import { spread, type Chord } from './audio-score';
import type { Want } from './audio-synth';

type Act = 'one' | 'two' | 'look' | 'lamp' | 'wait' | 'sing';
const ACTS: readonly Act[] = ['one', 'two', 'look', 'lamp', 'wait', 'sing'], rnd = (a: number, b: number) => a + Math.random() * (b - a), late = (t: number) => t + rnd(0, 0.006);
/** What the last events said, and in which bar the whole lullaby began, -1 before. A measuring tool can say it instead, as `cue` 10 to 15. */
const now: { act: Act; from: number } = { act: 'one', from: -1 }, actOf = (p: { cue?: number }): Act => (p.cue! >= 10 ? ACTS[Math.min(5, p.cue! - 10)] : now.act);
const WHOLE = lullaby(true), HALF = lullaby(false), CHORDS = lullabyChords(), on = (l: Partial<Levels>): Levels => ({ pad: 0, pluck: 0, echo: 0, bass: 0, melody: 0, perc: 0, counter: 0, sparkle: 0, ...l });
/** Which bar of the lullaby it is. The whole one begins when she has blown her note, wherever the piece is by then. */
const barOf = (bar: number, act: Act) => (act === 'sing' ? (bar - Math.max(0, now.from) + LULLABY_BARS) % LULLABY_BARS : bar);
const LEVELS: Record<Act, Levels> = {
  one: on({ pad: 0.45, pluck: 0.9, bass: 0.9, melody: 0.7, perc: 0.7, sparkle: 0.3 }), two: on({ pad: 0.6, pluck: 1, bass: 1, melody: 1, perc: 0.9, counter: 0.9, sparkle: 0.45 }),
  look: on({ pad: 0.55, sparkle: 0.8 }), lamp: on({ pad: 1, pluck: 0.9, bass: 0.6, sparkle: 0.9 }), wait: on({ pad: 0.7, sparkle: 0.3 }), sing: on({ pad: 1, pluck: 0.9, echo: 0.5, bass: 0.9, melody: 1, counter: 1, perc: 0.45, sparkle: 0.8 }),
};
let turned: Chord[] = CHORDS, turnedBy = 0;
const score: Score = {
  bars: LULLABY_BARS, steps: LULLABY_STEPS, step: 0.3, beat: 2, key: 0, trim: 1.2, melody: HALF, counter: HALF, dusk: CHORDS, pace: (p: Mood) => ({ one: 0.86, two: 0.8, look: 1.15, lamp: 0.95, wait: 1.1, sing: 1 })[actOf(p)],
  harmony: (p: Mood) => { const act = actOf(p); if (act === 'look' || act === 'wait') return CHORDS.map(() => CHORDS[0]); if (act !== 'sing') return CHORDS; const by = Math.max(0, now.from); if (by !== turnedBy || turned === CHORDS) { turnedBy = by; turned = CHORDS.map((_, i) => CHORDS[(i - by + LULLABY_BARS) % LULLABY_BARS]); } return turned; },
  mix: { pad: [0.46, 0.8], pluck: [0.54, 0.5], echo: [0.4, 0.4], bass: [0.46, 0], melody: [0.74, 0.25], perc: [0.5, 0.4], counter: [0.42, 0.35], sparkle: [0.4, 0.7] },
  pad: { low: 54, count: 4, attack: 0.9, release: 1.4, level: 0.1 }, live: { room: () => 0.85, moods: ACTS.map((_, i) => ({ cue: 10 + i })), slow: 0.5 },
  levels: p => LEVELS[actOf(p)],
  play(h, s, t, { bar, chord: c, step, cue }) {
    const act = actOf({ cue }), b = barOf(bar, act), notes = spread(c, 54, 6), low = c.bass < 31 ? c.bass + 12 : c.bass;
    if (act === 'look' || act === 'wait') { if (s === 0 && bar % 2 === 0) h.tine('sparkle', 1, 'glass', [74, 81, 78, 86][(bar >> 1) % 4], t, 0.26); if (s === 3 && bar % 2) h.tine('sparkle', 2, 'glass', 69, late(t), 0.16); return; }
    if (act === 'lamp') { if (s === 0) h.tine('bass', 1, 'bass', low, t, 0.4, step * 5); h.tine('pluck', s % 3 as 0 | 1 | 2, 'harp', spread(c, 50 + 3 * (bar % 4), 8)[s], late(t), 0.24 + 0.03 * s); if (s % 3 === 2) h.tine('sparkle', 2, 'glass', notes[s % 4] + 12, late(t), 0.14); return; }
    const sing = act === 'sing', tuneNow = (sing ? WHOLE : HALF)[b];
    // Her step: heavy, but on a soft foot. Then two that are lighter.
    if (s === 0) { h.tine('bass', 1, 'bass', low, t, sing ? 0.46 : 0.56, step * 4.5); if (!sing) { h.hit('perc', 1, 38, t, 0.34, 0.7); h.air('perc', 1, 'brush', t, 0.06, 0.45); } }
    if (s === 2 || s === 4) { if (sing) { h.tine('pluck', s === 2 ? 0 : 2, 'harp', notes[s === 2 ? 1 : 2], late(t), 0.26); h.tine('pluck', s === 2 ? 0 : 2, 'harp', notes[s === 2 ? 3 : 4], late(t + 0.03), 0.22); } else { h.tine('pluck', s === 2 ? 0 : 2, 'pizz', notes[s === 2 ? 1 : 2], late(t), 0.36); h.air('perc', s === 2 ? 0 : 2, 'tick', t, 0.06, 0.6); } }
    if (act === 'two' && s % 2) h.tine('pluck', s === 3 ? 0 : 2, 'pizz', notes[(s + bar) % 4 + 1], late(t), 0.17);
    for (const [at, m, len] of tuneNow) if (at === s) {
      if (sing) { h.tine('melody', 1, 'box', m + 12, late(t), 0.42); h.tine('melody', 1, 'kalimba', m, t, 0.32); h.wind('counter', 0, 'clarinet', m - 12, t, len * step * 0.94, 0.7); if (len > 3) h.tine('sparkle', 2, 'glass', m, late(t + step * 2), 0.14); }
      else { h.tine('melody', 1, 'kalimba', m, late(t), 0.4); if (act === 'two') h.wind('counter', 2, 'clarinet', m - 12, t, len * step * 0.8, 0.75); }
    }
    if (sing && s === 0 && b % 4 === 0) h.tine('sparkle', 0, 'bell', 62, t, 0.16);
    if (!sing && s === 5 && bar % 4 === 3) h.tine('sparkle', 2, 'glass', notes[3] + 12, late(t), 0.14);
  },
};

const sounds: Want[] = [['soft'], ['brush'], ['tick'], ['drum', 38], ['drum', 45], ...[50, 54, 57, 62, 66, 69, 74, 78, 81].flatMap(m => [['glass', m], ['harp', m]] as const), ...[86, 90].map(m => ['harp', m] as const), ...[62, 66, 69, 74].map(m => ['kalimba', m] as const), ...[57, 62, 64, 76].map(m => ['bell', m] as const), ...[50, 57, 62].map(m => ['pizz', m] as const)];
/** Her voice: very low, and very soft. */
const says = (k: Kit, t: number, row: [at: number, from: number, to: number, len: number][], v = 1) => { for (const [at, a, b, len] of row) { k.tone(a, b, t + at, 0.09, len, 0.26 * v, 'triangle', 620); k.tone(a + 12, b + 12, t + at + 0.02, 0.10, len * 0.85, 0.07 * v, 'sine', 900); k.whoosh(260, 420, 200, t + at, len, 0.05 * v, 0.7); } };
/** A horn that has to be heard across a bay, and does not want to wake anybody. */
const horn = (k: Kit, m: number, t: number, len: number, v: number) => { k.tone(m - 12 - 0.4, m - 12, t, 0.16, len, 0.30 * v, 'sawtooth', 560); k.tone(m - 24, m - 24, t, 0.12, len * 1.05, 0.30 * v, 'triangle', 500); k.tone(m, m, t + 0.05, 0.22, len * 0.92, 0.13 * v, 'triangle', 1500); k.tone(m - 12 + 0.12, m - 12 + 0.08, t + 0.04, 0.2, len * 0.95, 0.14 * v, 'sawtooth', 760); k.whoosh(300, 640, 220, t, len + 0.5, 0.12 * v, 0.6); };

function effect(k: Kit, type: string, t: number, n: number, far: number): boolean {
  const v = 1 - 0.4 * far;
  switch (type) {
    case 'window': // Lights go on behind a row of curtains, one after the other.
      if (n >= 3) { now.act = 'look'; k.hush(0.35, 1.4, t); } [62, 66, 69, 74, 78, 81].slice(0, 3 + n).forEach((m, j) => { k.note('glass', m, t + j * 0.075, 0.2 * v, 1.5); k.note('harp', m, t + j * 0.075 + 0.02, 0.2 * v, 1.2); k.air('tick', t + j * 0.075, 0.07 * v, 0.8); }); return true;
    case 'fright': // Oh! And everything on her back rattles.
      now.act = n >= 2 ? 'two' : 'one'; now.from = -1; says(k, t + 0.04, [[0, 50, 62, 0.24]], 1.1 * v); k.note('pizz', 50, t, 0.5 * v, 0.5); k.drum(38, t, 0.4 * v, 0.6, 0.5); for (let j = 0; j < 11; j++) { const at = t + 0.06 + j * 0.062, q = 1 - j / 13; k.air('tick', at, 0.12 * q * v, 0.55 + 0.3 * (j % 3)); if (j % 2) k.note('glass', j % 4 === 1 ? 81 : 78, at, 0.08 * q * v, 0.3); } k.whoosh(700, 260, 120, t + 0.1, 0.9, 0.28 * v, 0.6); return true;
    case 'swell': // It gathers in the middle and runs out to both sides.
      k.whoosh(130, 620, 1100, t, 1.0, 0.42 * v, 0.6); k.whoosh(900, 1500, 500, t + 0.5, 1.2, 0.14 * v, 0.5); k.drum(45, t, 0.26 * v, 0.6, 0.6); [57, 62, 66].forEach((m, j) => k.note('kalimba', m === 57 ? 62 : m, t + j * 0.06, 0.14 * v)); return true;
    case 'eye': // A very large thing turns round as quietly as it can.
      now.act = 'look'; k.hush(0.4, 1.8, t); says(k, t, n === 1 ? [[0, 45, 50, 1.3]] : [[0, 45, 54, 1.0], [1.05, 54, 57, 0.7]], 0.8); (n === 1 ? [62, 69, 74] : [66, 74, 81]).forEach((m, j) => k.note('glass', m, t + 0.5 + j * 0.32, 0.17, 2.2)); return true;
    case 'lamp-hers': // Landing by landing. And the wick.
      now.act = 'lamp'; [50, 57, 62, 66, 69, 74, 78, 81, 86, 90].forEach((m, j) => { k.note('harp', m, t + j * 0.16, 0.3 + 0.012 * j, 2); if (m >= 62 && m <= 81) k.note('glass', m, t + j * 0.16 + 0.03, 0.12, 1.8); }); k.whoosh(200, 1500, 700, t + 1.35, 0.9, 0.2, 0.6); [62, 69, 74, 78].forEach(m => k.note('harp', m, t + 1.72, 0.3, 3)); k.note('bell', 62, t + 1.72, 0.22, 3.5); says(k, t + 1.95, [[0, 50, 57, 0.4], [0.45, 57, 54, 0.9]], 0.9); return true;
    case 'first-note': // The one that was missing. The ferry has the next two, the church the fourth; and then everybody knows how it goes.
      now.act = 'wait'; now.from = -1; k.hush(0.2, 3.2, t); horn(k, FIRST, t, 1.35, 1); HORN.forEach((m, j) => { horn(k, m + 0.0, t + 1.15 + j * 0.62, 0.5 + 0.35 * j, 0.42); }); k.note('bell', 64, t + 2.3, 0.34, 3); k.note('bell', 76, t + 2.3, 0.14, 2.4); setSing(k.grid(t + 2.4)); return true;
  }
  return false;
}
/** The tune comes in on the first bar line after the church. */
let singAt = Infinity; const setSing = (t: number) => { singAt = t; };
{ const play = score.play; score.play = (h, s, t, p) => { if (now.act === 'wait' && s === 0 && t >= singAt - 0.05 && !(p.cue! >= 10)) { now.act = 'sing'; now.from = p.bar; singAt = Infinity; } play(h, s, t, p); }; }
export const SHELL: Land = { score, sounds, effect };

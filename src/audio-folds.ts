/**
 * "Spring Cleaning, Any Season": an original piece written for this game. A brisk housekeeping waltz on spoons and thread, E minor and G, 32 bars of 0.95 s.
 *   A  (0-15)   the game's rising fifth that leans back a step, and steps down to rest: here with its sleeves rolled up. Twice, the second time it gets home
 *   B  (16-23)  G major, longer notes: somebody has stopped in front of a shelf
 *   C  (24-31)  and back to work
 * By day it is thread, spoons and a bass that keeps counting. Every flower that is awake brings a part: the tune on a music box, a middle voice, a second box that comes two beats late, a reed, light.
 * In the long row it does twice the work in the same time.
 * Every night that lands plays two bars of its own, on its own instrument, out of whatever chord is sounding. On the long shelf there is hardly anything left of it.
 */
import type { Ear } from './audio';
import { FOLDEROL } from './audio-folderol';
import type { Land } from './audio-land';
import type { Kit } from './audio-noon-fx';
import type { Levels, Mood, Score } from './audio-pieces';
import { chord, line, spread, tune, type Chord, type Note } from './audio-score';
import type { TineName } from './audio-synth';
import { level } from './level';
import { HANGS } from './levels/folds';
import { boltMode } from './sim-bolt';

const rnd = (a: number, b: number) => a + Math.random() * (b - a), late = (t: number) => t + rnd(0, 0.006);
const H: Record<string, Chord> = {
  'Am/C': chord('C2', 'A C E'), Em: chord('E2', 'E G B'), Em7: chord('E2', 'E G B D'), Am: chord('A1', 'A C E'), Am7: chord('A1', 'A C E G'), B7: chord('B1', 'B D# F# A'), Bm7: chord('B1', 'B D F# A'), C: chord('C2', 'C E G'), D: chord('D2', 'D F# A'), D7: chord('D2', 'D F# A C'), 'D/F#': chord('F#1', 'D F# A'), G: chord('G1', 'G B D'), 'G/B': chord('B1', 'G B D'), G6: chord('G1', 'G B D E'),
};
const TUNE = tune(`E4:2 B4:3 A4:1 | G4:2 F#4:2 E4:2 | C5:2 A4:2 C5:2 | B4:4 -:2 | E4:2 B4:3 A4:1 | G4:2 C5:2 E5:2 | D5:2 A4:2 F#4:2 | A4:4 -:2
  | E4:2 B4:3 A4:1 | G4:2 F#4:2 E4:2 | C5:2 E5:2 C5:2 | D5:2 C5:2 A4:2 | B4:2 D5:2 G5:2 | E5:2 D5:1 C5:1 G4:2 | F#4:2 A4:2 D#5:2 | E5:4 -:2
  | G5:4 D5:2 | F#5:4 D5:2 | E5:2 D5:2 C5:2 | D5:5 -:1 | E5:4 C5:2 | D5:4 B4:2 | C5:2 B4:2 A4:2 | A4:4 -:2
  | B4:1 C5:1 B4:2 G4:2 | G4:2 E4:2 G4:2 | A4:1 B4:1 C5:2 E5:2 | D#5:2 B4:4 | E5:2 B4:2 G4:2 | A4:2 C5:2 E5:2 | F#5:2 D#5:2 B4:2 | E5:4 -:2`, 6);
const DUSK = line('Em Em Am B7  Em C D B7  Em Em Am D7  G C B7 Em  G Bm7 C G/B  C G/B Am B7  Em G/B Am B7  Em Am/C B7 Em', H), DAWN = line('G Em7 Am7 Bm7  G C D7 G/B  G Em7 Am7 D7  G C B7 Em7  G D/F# C G/B  C G/B Am7 D7  G C Am7 B7  Em7 Am7 B7 G6', H);
/** A middle voice, a note to a bar: the nearest note of the chord that neither rubs against the tune nor doubles it. */
const UNDER: Note[][] = (() => { let was = 55; return DUSK.map((c, b) => { let best = was, least = 1e9; for (let m = 50; m <= 64; m++) { if (!c.pcs.includes(m % 12)) continue; let cost = Math.abs(m - was) + (m === was ? 1.2 : 0) + Math.abs(m - 57) * 0.2; for (const [, n, l] of TUNE[b]) if (l > 1) cost += [1, 11].includes((n - m) % 12) ? 9 : (n - m) % 12 === 0 ? 1.2 : 0; const old = b ? TUNE[b - 1][TUNE[b - 1].length - 1][1] : 0, now = TUNE[b][0][1]; if (b) for (const [p0, p1] of [[old, now], [DUSK[b - 1].bass, c.bass]]) if ((p0 - was) % 12 === (p1 - m) % 12 && [0, 7, -5].includes((p1 - m) % 12) && p0 !== p1) cost += 8; if (cost < least) { least = cost; best = m; } } was = best; return [[0, best, 6] as const]; }); })();

/** cue: how many flowers are awake, and 10 more in the long row. */
const awake = (p: Mood) => (p.dawn > 0 ? 5 : (p.cue ?? 0) % 10), racing = (p: Mood) => (p.cue ?? 0) >= 10 && !p.dawn;
const ramp = (x: number, a: number, b: number) => Math.max(0, Math.min(1, (x - a) / (b - a)));
const score: Score = {
  bars: 32, steps: 6, step: 0.158, beat: 2, key: 5, trim: 1.12, melody: TUNE, counter: UNDER, dusk: DUSK, dawn: DAWN,
  mix: { pad: [0.5, 0.8], pluck: [0.58, 0.55], echo: [0.42, 0.6], bass: [0.42, 0], melody: [0.80, 0.16], perc: [0.62, 0.55], counter: [0.46, 0.4], sparkle: [0.34, 0.8] },
  pad: { low: 52, count: 3, attack: 0.5, release: 0.9, level: 0.08 },
  live: { room: p => 0.35 + 0.65 * p.progress, moods: [0, 1, 2, 3, 4, 5, 11, 12].map(cue => ({ cue })) },
  levels(p): Levels {
    const n = awake(p), run = racing(p), hush = p.dawn > 0 ? 1 : 1 - 0.75 * ramp(p.x ?? 0, 184, 193) * ((p.y ?? 0) > 7 ? 1 : 0), dark = p.progress;
    return { pad: (0.25 + 0.55 * dark + 0.06 * n) * (0.5 + 0.5 * hush), pluck: (run ? 1.15 : 1 + 0.03 * n) * hush, echo: (n > 2 ? 0.85 : 0.25 * dark) * hush, bass: (run ? 0.85 : 0.5 + 0.05 * n) * hush, melody: Math.max(run ? 1.05 : 0, n > 0 ? 0.84 + 0.035 * n : 0.8), perc: (0.7 + 0.06 * n) * hush, counter: n > 1 ? 0.62 + 0.08 * n : 0.3 * dark, sparkle: n > 4 ? 0.9 : 0.5 * dark };
  },
  play(h, s, t, p) {
    const { bar, pass, chord: c, step, on } = p, n = awake(p), run = racing(p), low = c.bass < 31 ? c.bass + 12 : c.bass, fifth = c.pcs.includes((low + 7) % 12) ? low + 7 : low + 12, notes = spread(c, 55, 4), calm = bar >= 16 && bar < 24;
    // One, two, three: a thumb on the string, and two stitches.
    if (on.bass > 0.01) { if (s === 0) h.tine('bass', 1, 'bass', bar % 2 && !run ? fifth - (fifth > 45 ? 12 : 0) : low, t, 0.6, step * (run ? 1.8 : 4.4)); if (run && (s === 2 || s === 4)) h.tine('bass', 1, 'bass', s === 2 ? low + 12 : fifth, t, 0.42, step * 1.7); }
    if (on.pluck > 0.01) {
      if (s === 2 || s === 4) for (const j of [0, 1]) h.tine('pluck', s === 2 ? 0 : 2, 'pizz', notes[(j + (s === 4 ? 1 : 0)) % 3 + (s === 4 && j ? 1 : 0)], late(t) + j * 0.008, (s === 2 ? 0.46 : 0.40) * rnd(0.92, 1.06));
      if (run) { h.tine('pluck', s % 2 ? 2 : 0, 'pizz', notes[[0, 2, 1, 3, 2, 1][s]] + 12, late(t), 0.26 * rnd(0.9, 1.08)); h.tine('pluck', s % 2 ? 0 : 2, 'pizz', notes[[1, 3, 2, 1, 3, 2][s]] + 12, t + step / 2, 0.17 * rnd(0.9, 1.08)); } else if (n > 0 && calm && s % 2) h.tine('pluck', 1, 'zither', notes[(s >> 1) + 1] + 12, late(t), 0.18);
    }
    if (on.melody > 0.01) for (const [at, m, len] of TUNE[bar]) if (at === s) {
      const v = rnd(0.94, 1.05), when = late(t), dur = len * step * 0.95;
      h.tine('melody', 1, n ? 'box' : 'pizz', m + 12, when, (n ? 0.50 : 0.42) * v); h.tine('melody', 1, 'pizz', m, when, 0.34 * v); if (n > 3 || calm && n > 0) h.wind('melody', 0, n > 3 ? 'clarinet' : 'alto', m, when, dur, (n > 3 ? 0.62 : 0.5) * v); if (n > 4 && calm) h.wind('melody', 2, 'strings', m, when, dur, 0.5 * v);
      if (run && len > 1) for (let j = 1; j < len * 2; j++) h.tine('melody', j % 2 ? 2 : 0, 'pizz', m + (j % 4 === 2 ? 12 : 0), t + (j * step) / 2, 0.22 * v);
    }
    // The second box is always two beats late with everything.
    if (on.echo > 0.02) { const b = s >= 4 ? bar : (bar + 31) % 32, q = (s + 2) % 6; for (const [at, m, len] of TUNE[b]) if (at === q && (len > 1 || n > 3) && c.pcs.includes(m % 12)) h.tine('echo', s % 4 ? 2 : 0, 'box', m + 24, late(t), 0.24); }
    if (on.counter > 0.01 && s === 0) for (const [, m] of UNDER[bar]) if (p.bright ? c.pcs.includes(m % 12) : true) h.wind('counter', 0, 'strings', m, t, step * 5.6, 0.72);
    if (on.perc > 0.01) {
      // Two spoons on a knee, and somebody who shakes out a cloth every fourth bar.
      const spoon = (at: number, v: number, r: number) => { h.air('perc', 0, 'tick', at, v, r); h.air('perc', 2, 'tick', at + 0.011, v * 0.6, r * 1.13); }; const roll = bar % 8 === 7;
      if (s === 2 || s === 4) spoon(late(t), 0.42 * rnd(0.9, 1.06), 0.92); if (roll && s > 2) { spoon(t, 0.26, 0.86 + s * 0.03); spoon(t + step / 2, 0.22, 0.88 + s * 0.03); } else if (n > 1 && s === 5) spoon(late(t), 0.24, 1.05); if (run) { spoon(t, s % 2 ? 0.24 : 0.36, 0.95); spoon(t + step / 2, 0.18, 1.08); }
      if (s === 0) h.hit('perc', 1, run ? 45 : 50, t, run ? 0.5 : 0.24, 0.95); if (run && s === 3) h.hit('perc', 1, 50, t, 0.34, 1); if (bar % 4 === 3 && s === 0) h.air('perc', 2, 'brush', t, 0.32, 0.75); if (n > 2 && s === 0 && bar % 2 === 0) h.air('perc', 0, 'shaker', t, 0.24, 0.8);
    }
    if (on.sparkle > 0.01 && (s * 5 + bar * 7 + pass) % 9 < 1) h.tine('sparkle', s % 2 ? 0 : 2, 'glass', spread(c, 79, 4)[(s + bar) % 4], late(t), 0.26 * rnd(0.7, 1));
  },
};

/** Two bars of each night: instrument, from which note, and in eighths when, which note of the chord, how loud. */
const OWN: Record<(typeof HANGS)[number], [name: TineName, from: number, notes: readonly (readonly [at: number, n: number, level: number])[]]> = {
  lanterns: ['kalimba', 57, [[0, 0, 1], [2, 1, 0.8], [4, 2, 0.8], [5, 3, 0.7], [6, 4, 1], [9, 5, 0.6]]],
  fireflies: ['glass', 72, [[0, 2, 0.8], [1.5, 4, 0.6], [2, 1, 0.7], [4.5, 5, 0.6], [6, 3, 0.8], [7.5, 0, 0.6], [10, 4, 0.5]]],
  snow: ['box', 69, [[0, 5, 0.8], [2, 4, 0.7], [4, 3, 0.7], [6, 2, 0.7], [8, 1, 0.6], [10, 0, 0.6]]],
  harbour: ['bell', 45, [[0, 0, 1], [4, 2, 0.6], [6, 1, 0.9], [10, 3, 0.5]]],
  falling: ['glass', 69, [[0, 7, 0.9], [0.5, 6, 0.8], [1, 5, 0.7], [1.5, 4, 0.6], [2, 3, 0.5], [6, 6, 0.8], [6.5, 5, 0.6], [7, 3, 0.5], [7.5, 2, 0.4]]],
  city: ['lute', 52, [[0, 0, 1], [1, 2, 0.6], [2, 3, 0.8], [3, 2, 0.6], [5, 4, 0.8], [6, 3, 1], [8, 1, 0.7], [10, 2, 0.7]]],
  moon: ['bowl', 57, [[0, 0, 1], [3, 2, 0.8], [6, 4, 1], [9, 3, 0.7]]],
  fireworks: ['kalimba', 57, [[0, 0, 0.6], [0.5, 1, 0.65], [1, 2, 0.7], [1.5, 3, 0.75], [2, 4, 0.8], [2.5, 5, 0.9], [3, 7, 1], [3.06, 8, 0.8], [3.12, 6, 0.7], [6, 7, 0.7], [6.06, 5, 0.6], [6.12, 8, 0.6]]],
  train: ['marimba', 50, [[0, 0, 0.9], [1, 2, 0.6], [1.5, 2, 0.6], [3, 0, 0.9], [4, 3, 0.6], [4.5, 3, 0.6], [6, 0, 0.9], [7, 2, 0.6], [7.5, 2, 0.6], [9, 1, 0.8], [10, 4, 0.7]]],
  storm: ['zither', 45, [[0, 0, 1], [0.5, 3, 0.7], [1, 1, 0.8], [3, 4, 0.7], [6, 2, 1], [6.5, 5, 0.7], [7, 3, 0.8], [10, 0, 0.7]]],
  aurora: ['bowl', 64, [[0, 0, 0.9], [1.5, 2, 0.8], [3, 4, 0.8], [4.5, 3, 0.7], [6, 5, 0.9], [9, 4, 0.7]]],
  milky: ['harp', 50, [[0, 0, 1], [1, 1, 0.8], [2, 2, 0.8], [3, 3, 0.8], [4, 4, 0.8], [5, 5, 0.8], [6, 6, 0.9], [8, 7, 0.8], [10, 8, 0.7]]],
};
const E = 0.158, bolts: number[] = []; let of: unknown = null;
const kind = (i: number) => { if (of !== level.solids) { of = level.solids; bolts.length = 0; level.solids.forEach((o, j) => o.kind === 'bolt' && bolts.push(j)); } return HANGS[Math.max(0, bolts.indexOf(i)) % HANGS.length]; };
function effect(k: Kit, type: string, t: number, n: number, far: number, i: number): boolean {
  if (type.startsWith('folderol-')) return FOLDEROL.effect(k, type, t, n, far, i);
  const v = Math.max(0, 1 - 0.65 * far);
  switch (type) {
    case 'slip': // It has noticed him: the staff rattles on its two hooks, quicker and quicker.
      for (let j = 0; j < 9; j++) { const at = t + 0.44 * (j / 9) ** 0.85; k.air('tick', at, (0.16 + 0.022 * j) * v, 0.55 + 0.05 * (j % 2) + 0.02 * j); } k.note('wood', 50, t, 0.20 * v, 0.3); k.whoosh(300, 900, 500, t + 0.1, 0.45, 0.12 * v, 0.8); return true;
    case 'unroll': { // Silk runs out, the roll lands soft and heavy, and what was folded in it can be heard.
      k.drum(38, t, 0.46 * v, 0.82, 0.5); k.drum(45, t + 0.02, 0.2 * v, 0.7, 0.3); k.air('brush', t, 0.34 * v, 0.5); k.whoosh(1700, 300, 700, t, 0.5, 0.24 * v, 0.6);
      const [name, from, notes] = OWN[kind(i)], at0 = k.grid(t, 1); for (const [at, m, l] of notes) k.note(name, k.tone4(from, m), at0 + at * E, 0.44 * l * v, name === 'marimba' ? 0.7 : 1.7); if (kind(i) === 'harbour') { k.drop(79, at0 + 2 * E, 0.12 * v); k.drop(86, at0 + 8 * E, 0.10 * v); } if (kind(i) === 'storm') k.drum(33, at0 + 1.5 * E, 0.3 * v, 0.7, 0.9); if (kind(i) === 'train') for (let j = 0; j < 8; j++) k.air('brush', at0 + j * 1.5 * E, 0.09 * v, 1.6); return true;
    }
    case 'windup': for (let j = 0; j < 12; j++) k.air('tick', t + j * 0.115, 0.10 * v * (1 - 0.05 * j), 0.7 + 0.012 * j); return true;
    case 'door': // Up: a run on the cord's wheel and the counter bell. Down: only wood on wood.
      if (n) { k.whoosh(260, 1500, 700, t, 0.34, 0.22 * v, 0.7); [0, 1, 2].forEach(j => k.note('zither', k.tone4(62, j), t + j * 0.045, 0.24 * v, 0.7)); k.note('desk', k.tone4(74, 2), t + 0.16, 0.24 * v, 1.2); k.note('wood', 57, t + 0.2, 0.2 * v, 0.4); }
      else { k.whoosh(900, 260, 400, t, 0.26, 0.10 * v, 0.7); k.note('wood', 45, t + 0.2, 0.26 * v, 0.5); k.air('tick', t + 0.2, 0.10 * v, 0.5); } return true;
    case 'rush': // The first case leans over.
      k.hush(0.8, 0.6, t); k.tone(38, 45, t, 0.2, 1.4, 0.16, 'sawtooth', 260); k.whoosh(120, 700, 400, t, 1.2, 0.4, 0.6); for (let j = 0; j < 6; j++) k.note('wood', 40 + 2 * j, t + 0.1 + 0.13 * j, 0.24, 0.5); return true;
    case 'creak': // One case into the next.
      k.drum(38, t, 0.32 * v, 0.7 + 0.03 * (n % 4), 0.4); k.note('wood', 43 + 2 * (n % 5), t, 0.36 * v, 0.6); k.note('block', 50 + 2 * (n % 5), t + 0.05, 0.18 * v, 0.4); for (let j = 0; j < 5; j++) k.air('brush', t + 0.08 + j * 0.06 + rnd(0, 0.02), 0.12 * v, rnd(0.6, 1.1)); return true;
    case 'caught': // Wrapped up: everything goes soft, and two notes shake their heads.
      k.hush(0.3, 1, t); k.whoosh(2200, 160, 500, t, 0.6, 0.5, 0.5); k.drum(33, t, 0.5, 0.8, 0.8); for (let j = 0; j < 6; j++) k.air('brush', t + j * 0.07, 0.24 - 0.03 * j, 0.7 - 0.05 * j); [66, 62].forEach((m, j) => k.note('bowl', m, t + 0.42 + j * 0.24, 0.34, 1.4)); return true;
  }
  return false;
}
/** Flowers and the row for the score; the cases as they fall; and under it all, while the wave runs, its long breath. */
function ear(): Ear {
  let cases = -1, wave = false;
  return (s, _t, x, _y, to) => {
    const r = level.rush, q = s.noon?.rush?.x ?? null; if (!r) return; to.cue(s.blooms.filter(Boolean).length + (q !== null || x > r.x0 - 2 && x < r.x1 && level.solids.some((o, i) => o.kind === 'bolt' && o.x > r.x0 - 4 && o.x < r.x1 && boltMode(s, i) !== 'shelf') ? 10 : 0));
    const at = q === null ? -1 : Math.floor((Math.max(q + 8.6, Math.min(x - 0.8, q + 14)) - r.x0 + 4.6) / 3.7); if (at > cases && at < 13 && q !== null) to.sound('creak', at); cases = q === null ? -1 : Math.max(at, cases);
    if ((q !== null) !== wave) { wave = q !== null; to.hold(wave ? (k, when) => k.held(33, 40, when, 0.8, 9, 0.10, 'sawtooth', 200, [260, 900, 0.30]) : null); }
  };
}
export const FOLDS: Land = {
  score, effect, ear, sounds: [['soft'], ['brush'], ['tick'], ['shaker'], ['drum', 38], ['drum', 45], ['drum', 33], ['drum', 50], ...([['kalimba', 57, 78], ['glass', 69, 93], ['box', 66, 87], ['harp', 51, 78], ['bell', 45, 60], ['bowl', 57, 81], ['lute', 51, 69], ['marimba', 48, 66], ['zither', 45, 72], ['wood', 42, 57], ['desk', 75, 84]] as [TineName, number, number][]).flatMap(([n, a, b]) => Array.from({ length: Math.floor((b - a) / 3) + 1 }, (_, i) => [n, a + 3 * i] as const))],
};

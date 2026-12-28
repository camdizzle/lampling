/** The three encounters of World 4. Each is told by the place's own ear (audio-four.ts) what is going on, as `Mood.cue`.
 *   bees      "Say It With Your Feet", a quick waltz on three chords, so that every cell of the floor (`CELLS`) fits at any time. While the bees show the way it holds its breath
 *   foulfair  the Weather House's own eight bars, hot: whoever is out leads
 *   nose      "Please Don't": tiptoe, then everything leans one way, then nothing is left standing. When he wakes, the place's own piece returns */
import type { Mood, Score } from './audio-pieces';
import { line, spread, tune } from './audio-score';
import { H, fifth, house, late, on, rnd, root } from './audio-tall';

/** What the four cells of the Honey House's floor say. */
export const CELLS = [62, 66, 69, 74] as const;
/** What `Mood.cue` means. */
export const BEES = { show: 1, turn: 2, cheer: 3 } as const, NOSE = { wait: 1, in: 2, out: 3, sniff: 4 } as const;

const JIG = tune(`A5:1 F#5:1 D5:1 A5:2 B5:1 | A5:2 F#5:1 D5:3 | B5:1 G5:1 D5:1 B5:2 C#6:1 | B5:2 G5:1 E5:3 | A5:1 F#5:1 D5:1 A5:2 D6:1 | C#6:2 A5:1 E5:3 | G5:1 F#5:1 E5:1 C#5:2 E5:1 | D5:6
  | F#5:1 G5:1 A5:1 D6:3 | B5:1 A5:1 G5:1 D5:3 | E5:1 F#5:1 G5:1 C#6:3 | A5:1 G5:1 F#5:1 D5:3 | B5:2 D6:1 A5:2 F#5:1 | G5:2 B5:1 E5:2 G5:1 | F#5:1 E5:1 D5:1 C#5:3 | D5:6`, 6);
const bees: Score = {
  bars: 16, steps: 6, step: 0.158, beat: 3, key: -2, trim: 1.02, melody: JIG, counter: JIG, dusk: line('D D G G D A A7 D D G A D G Em A7 D', H),
  mix: { pad: [0.42, 0.9], pluck: [0.52, 0.7], echo: [0.4, 0.8], bass: [0.56, 0], melody: [0.7, 0.2], perc: [0.52, 0.6], counter: [0.4, 0.5], sparkle: [0.36, 0.8] }, pad: { low: 50, count: 4, attack: 0.5, release: 0.8, level: 0.09 },
  live: { room: p => (p.cue === BEES.show ? 0.9 : 0.5), moods: [{ cue: 1 }, { cue: 2 }, { cue: 3 }], slow: 0.22 },
  levels: p => (p.cue === BEES.show ? on({ pad: 0.9, pluck: 0.35, perc: 0.35 }) : p.cue === BEES.cheer ? on({ pad: 0.9, pluck: 1, bass: 1, melody: 1, perc: 1, counter: 1, sparkle: 1 }) : on({ pad: 0.7, pluck: 0.9, bass: 0.95, melody: 0.62, perc: 0.9, counter: 0.3 })),
  play(h, s, t, { bar, chord: c, step }) {
    const r = root(c), n = spread(c, 50, 5); if (s === 0) { h.tine('bass', 1, 'pizz', bar % 2 ? fifth(c, r) : r + (r < 36 ? 12 : 0), t, 0.6); h.tine('bass', 1, 'bass', r, t, 0.34, step * 3); h.hit('perc', 1, 38, t, 0.46); } if (s === 3) h.tine('bass', 1, 'pizz', fifth(c, r), t, 0.38);
    h.tine('pluck', s % 2 ? 2 : 0, 'bow', n[[0, 2, 3, 1, 3, 2][s]], late(t), (s % 3 ? 0.17 : 0.27) * rnd(0.9, 1.08)); h.air('perc', s % 2 ? 2 : 0, 'shaker', t, s % 3 ? 0.1 : 0.2); if (s === 3) h.air('perc', 0, 'brush', t, 0.18, 1.2);
    for (const [at, m, len] of JIG[bar]) if (at === s) { h.tine('melody', 1, 'box', m, late(t), 0.42); h.wind('melody', 0, 'pipe', m, t, len * step * 0.86, 0.5); if (len > 1) h.wind('counter', 2, 'clarinet', m - 12, t, len * step * 0.9, 0.7); }
    if (s === 5 && bar % 2) h.tine('sparkle', 2, 'glass', spread(c, 83, 2)[bar % 4 >> 1], late(t), 0.24);
  },
};
const foulfair = house(1, 0.176, p => !!p.cue, p => on({ pad: 0.7, pluck: 1, echo: 1, bass: 1, melody: 0.95, perc: 1, counter: p.cue ? 0.9 : 0.7, sparkle: 0.8 }), [{}, { cue: 1 }], true);

const HUSHED = tune(`-:2 D5:1 E5:1 F#5:2 -:2 | -:2 E5:1 D5:1 B4:2 -:2 | -:2 D5:1 E5:1 G5:2 -:2 | -:2 F#5:1 E5:1 C#5:2 -:2 | -:2 D5:1 E5:1 A5:2 -:2 | -:2 B5:1 A5:1 F#5:2 -:2 | E5:1 -:1 C#5:1 -:1 A4:1 -:3 | D5:2 -:6`);
const CREEP = line('Bm Gj Em7 A Bm G A7 D', H), PULL = line('D E/D D E/D D E/D D E/D', H);
const nose: Score = {
  bars: 8, steps: 8, step: 0.21, beat: 2, key: -3, trim: 1.04, melody: HUSHED, counter: HUSHED, dusk: CREEP, harmony: (p: Mood) => (p.cue === NOSE.in ? PULL : CREEP),
  mix: { pad: [0.5, 0.9], pluck: [0.54, 0.6], echo: [0.42, 0.8], bass: [0.54, 0], melody: [0.72, 0.2], perc: [0.56, 0.6], counter: [0.48, 0.4], sparkle: [0.36, 0.8] }, pad: { low: 50, count: 5, attack: 0.5, release: 0.8, level: 0.1 },
  live: { room: p => (p.cue === NOSE.out ? 1.1 : 0.6), moods: [1, 2, 3, 4].map(cue => ({ cue })), slow: 0.2 },
  levels: p => (p.cue === NOSE.in ? on({ pad: 1, pluck: 1, bass: 0.6, counter: 1, sparkle: 0.9 }) : p.cue === NOSE.out ? on({ pad: 0.5, perc: 1 }) : p.cue === NOSE.sniff ? on({ pad: 0.5, pluck: 0.4 }) : on({ pad: 0.4, pluck: 0.8, bass: 0.9, melody: 0.95, perc: 0.8, echo: 0.6 })),
  play(h, s, t, { bar, chord: c, step, cue }) {
    const r = root(c), n = spread(c, 57, 5);
    if (cue === NOSE.out) { if (s % 2 === 0) h.hit('perc', 1, s % 4 ? 45 : 38, t, 0.4); h.air('perc', s % 2 ? 2 : 0, 'brush', t, 0.24, 0.8); return; }
    if (cue === NOSE.in) { h.tine('pluck', (s % 3) as 0 | 1 | 2, 'bow', n[s % 5], t, 0.16 + 0.018 * s); if (s === 0) { h.tine('bass', 1, 'bass', r, t, 0.5, step * 7); h.wind('counter', 0, 'strings', n[bar % 2 ? 3 : 2], t, step * 7.6, 1); } if (s % 2) h.tine('sparkle', 2, 'glass', spread(c, 74 + bar % 2, 4)[s >> 1], late(t), 0.18); return; }
    if (s === 0 || s === 4) h.tine('bass', 1, 'pizz', s ? fifth(c, r) : r < 36 ? r + 12 : r, t, 0.5); if (s === 2 || s === 6) h.tine('pluck', s === 2 ? 0 : 2, 'pizz', n[1], late(t), 0.28); if (s === 6) h.tine('pluck', 2, 'pizz', n[2], late(t), 0.2);
    for (const [at, m, len] of HUSHED[bar]) if (at === s) { h.wind('melody', 1, 'clarinet', m, late(t), len * step * 0.7, 0.7); h.tine('melody', 0, 'block', m, late(t), 0.2, 0.4); }
    if (s % 2 === 0) h.air('perc', s % 4 ? 2 : 0, 'tick', t, 0.12, 0.7); if (s === 7 && bar % 4 === 3) h.tine('echo', 0, 'marimba', n[4], late(t), 0.2);
  },
};
export const BOUT_SCORES = { bees, foulfair, nose };

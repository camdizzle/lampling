/**
 * Music and sounds of the house `spare`. "Seven, Counted Twice": the third part of the board's waltz (audio-paper.ts), the one that is half asleep, in the same key and at the same pace.
 * A held chord, a low string and nothing else, until he leaves a star behind. From then on it rings, once every four bars, and every new star takes its place behind the one before: what he draws in the air is also a tune, the higher the star, the higher its note.
 * With the seventh it is played through from the first to the last, and then the whole room knows it. The board plays it too (`setDrawing` in audio-paper.ts).
 * `cue`: how many stars hang, 8 when the drawing has risen. Its events: `star-left` (`n`) `drawn`. `gift` and `leave` are common to all houses.
 */
import type { Ear } from './audio';
import type { State } from './sim';
import type { Land } from './audio-land';
import type { Kit } from './audio-noon-fx';
import type { Mood, Score } from './audio-pieces';
import { PAPER_STEP, PAPER_UP, setDrawing, star } from './audio-paper';
import { chord, line, spread, tune, type Chord } from './audio-score';

const UP = PAPER_UP, rnd = (a: number, b: number) => a + Math.random() * (b - a), late = (t: number) => t + rnd(0, 0.01);
/** Open chords, so that no star can ever be wrong. */
const H: Record<string, Chord> = { D: chord('D2', 'D F# A E'), G: chord('G1', 'G B D A'), Bm: chord('B1', 'B D F# A'), Em: chord('E2', 'E G B D'), A: chord('A1', 'A E B D'), 'D/F#': chord('F#1', 'D F# A E') };
const LOW = tune(`D4:6 | F#4:6 | D4:6 | E4:6 | B3:6 | D4:6 | E4:6 | B3:6 | D4:6 | A3:6 | B3:6 | B3:6 | F#4:6 | D4:6 | E4:6 | D4:6`, 6, UP);
const count = (p: Pick<Mood, 'cue'>) => Math.max(0, Math.min(8, p.cue ?? 0));
/** The house as it is now, once the ear has seen it. */
let seen: State | null = null;
/** A star's step on the scale, from its height above the floor: nobody knows yet which will be the lowest and which the highest. */
const stepOf = (y: number) => Math.max(0, Math.min(8, Math.round(y * 1.2 - 1.2)));
const notes = (): readonly number[] => { const all = seen?.house?.spare?.stars; return all?.length ? all.map(q => stepOf(q.y)) : [0, 3, 1, 4, 6, 5, 7]; };

const score: Score = {
  bars: 16, steps: 6, step: PAPER_STEP, beat: 2, key: UP, trim: 1.12, melody: tune(Array(16).fill('-:6').join('|'), 6), counter: LOW,
  dusk: line('Bm Bm G A  Em D/F# A G  Bm D/F# G Em  D G A D', H, UP),
  mix: { pad: [0.54, 0.85], pluck: [0.5, 0.6], echo: [0.6, 0.7], bass: [0.44, 0], melody: [0.6, 0.2], perc: [0.4, 0.5], counter: [0.36, 0.3], sparkle: [0.32, 0.85] },
  pad: { low: 54, count: 4, attack: 1.4, release: 2, level: 0.1 },
  live: { room: () => 1.1, moods: [{ cue: 7 }, { cue: 8 }], slow: 0.8 },
  levels(p) { const n = count(p), whole = n > 7 ? 1 : 0; return { pad: 0.8 + 0.02 * n, pluck: 0.7 + 0.03 * n, echo: 1 - 0.15 * whole, bass: 0.6 + 0.03 * n, melody: whole, perc: 1, counter: n > 2 ? 0.4 + 0.07 * n : 0, sparkle: 0.3 + 0.07 * n }; },
  play(h, s, t, p) {
    const { bar, chord: c, step } = p, n = count(p), v = rnd(0.93, 1.06), root = c.bass < 33 ? c.bass + 12 : c.bass, low = spread(c, 52, 5);
    if (s === 0) { h.tine('bass', 1, 'bass', root, t, 0.44, step * 5.4); h.tine('pluck', 0, 'harp', low[0], late(t), 0.34 * v); } if (s === 2) h.tine('pluck', 1, 'harp', low[2], late(t), 0.24 * v); if (s === 4 && bar % 2) h.tine('pluck', 2, 'harp', low[3], late(t), 0.22 * v);
    // The drawing so far: seven places in four bars, and a rest.
    const at = (bar % 4) * 6 + s, i = at / 3, all = notes(); if (at % 3 === 0 && i < Math.min(n, all.length, 7)) { const m = star(all[i]) + UP, pan = i % 2 ? 2 : 0; h.tine('echo', pan, 'glass', m, late(t), 0.42 * v); h.tine('echo', 1, 'box', m, late(t), 0.24 * v); if (n > 7) { h.tine('melody', 1, 'harp', m - 12, late(t), 0.4 * v); h.wind('melody', 1, 'rim', m - 12, t, step * 2.9, 0.5); } }
    for (const [q, m, len] of LOW[bar]) if (q === s) h.wind('counter', 0, 'strings', m, t, len * step * 0.98, 0.8);
    if ((s * 5 + bar * 7) % 13 < 1) h.tine('sparkle', s % 2 ? 0 : 2, 'glass', spread(c, 86, 3)[(s + bar) % 3], late(t), 0.18 * v);
    if (s === 0 && bar % 8 === 4) h.air('perc', 1, 'surf', t, 0.16, 0.8);
  },
};
function effect(k: Kit, type: string, t: number, n: number): boolean {
  switch (type) {
    case 'star-left': { // It lets go of him and stays; the higher, the higher.
      const all = notes(), m = star(all[Math.min(all.length, seen ? 99 : Math.max(1, n)) - 1]); k.whoosh(1200, 3000, 1900, t, 0.3, 0.1, 0.8); k.note('glass', m, t, 0.46, 2.4); k.note('box', m, t, 0.26, 1.6); k.note('kalimba', m, t, 0.2, 1.2); k.note('glass', m + 12 > 98 ? m : m + 12, t + 0.09, 0.1, 1.6); return true;
    }
    case 'drawn': { // Along the line as it runs, 0.24 s to a star; then the box folds open.
      k.hush(0.2, 3.2, t); k.whoosh(200, 1700, 700, t + 0.2, 2.8, 0.22, 0.5); notes().slice(0, 7).forEach((q, j) => { const m = star(q), at = t + 0.02 + j * 0.24; k.note('glass', m, at, 0.4); k.note('box', m, at, 0.28); k.note('harp', m - 12, at, 0.36); });
      const home = t + 1.8; for (const m of [38, 50, 57, 62, 66, 69]) k.tone(m, m, home - 0.1, 0.4, 3, 0.075, 'triangle', 1400); k.note('bell', 50, home, 0.36); [81, 86, 90, 93, 98].forEach((m, j) => k.note('glass', m, home + 0.1 + j * 0.15, 0.17 - 0.02 * j)); return true;
    }
  }
  return false;
}
/** Counts the stars for the score, and hands the finished drawing on to the board. */
const ear = (): Ear => { let had = -1; return (s, _t, _x, _y, to) => { seen = s; const stars = s.house?.spare?.stars ?? [], now = stars.length; if (now === had) return; if (now > 6) setDrawing(stars); had = now; to.cue(now > 6 ? 8 : now); }; };
export const SPARE: Land = { score, ear, effect, sounds: [['soft'], ...[74, 76, 78, 81, 83, 86, 88, 90, 93, 98].flatMap(m => [['glass', m + UP], ['box', m + UP]] as const), ...[62, 66, 69, 74, 78, 81].map(m => ['harp', m + UP] as const), ['bell', 50 + UP]] };

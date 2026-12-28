/**
 * Music and sounds of the house `sail`. "Wet Feet": the sea's tune from the board (audio-swell.ts) at work in a loft, same key, same pace, same harmony, 16 bars.
 * Until the sheet goes up somebody whistles only the first half of each line, over a plucked bass. The other two bars in four are left to his feet: each print is a note of the chord just playing, the further along the sheet the higher, and each colour has a voice of its own, kalimba, lute or marimba.
 * Every colour he has stepped in joins the band as well. When the sheet is hoisted there is wind in it, and the tune is whole.
 * `cue`: twelves of marks on the sheet, 9 at most; 10 for each colour used; 100 once it hangs. Its events: `dip` (`n` the colour) `print` (`n` the mark) `hoisted`. `gift` and `leave` are common to all houses.
 */
import type { Ear } from './audio';
import type { Land } from './audio-land';
import type { Kit } from './audio-noon-fx';
import type { Mood, Pan, Score } from './audio-pieces';
import { spread } from './audio-score';
import { SEA_CHORDS, SEA_TUNE, SEA_UNDER, SWELL_STEP } from './audio-swell';
import type { TineName } from './audio-synth';
import type { Mark, SailState } from './sim-sail';

const rnd = (a: number, b: number) => a + Math.random() * (b - a), late = (t: number) => t + rnd(0, 0.01);
const TINTS: readonly TineName[] = ['kalimba', 'lute', 'marimba'], LOW = SEA_UNDER.slice(0, 16);
const marks = (p: Mood) => (p.cue ?? 0) % 10, tints = (p: Mood) => Math.floor((p.cue ?? 0) / 10) % 10, hangs = (p: Mood) => (p.cue ?? 0) >= 100;
/** The sheet as it is now, once the ear has seen it. */
let seen: SailState | null = null;

const score: Score = {
  bars: 16, steps: 6, step: SWELL_STEP, beat: 2, key: 0, trim: 1.14, melody: SEA_TUNE, counter: LOW, dusk: SEA_CHORDS,
  mix: { pad: [0.5, 0.85], pluck: [0.54, 0.6], echo: [0.46, 0.6], bass: [0.5, 0], melody: [0.74, 0.18], perc: [0.5, 0.5], counter: [0.4, 0.35], sparkle: [0.34, 0.8] },
  pad: { low: 54, count: 4, attack: 0.8, release: 1.3, level: 0.1 },
  live: { room: p => (hangs(p) ? 1 : 0.5), moods: [{ cue: 0 }, { cue: 13 }, { cue: 25 }, { cue: 39 }, { cue: 139 }], slow: 0.6 },
  levels(p) { const n = marks(p) / 9, up = hangs(p); return { pad: up ? 1 : 1 + 0.1 * n, pluck: up ? 0.9 : 1.25, echo: tints(p) ? 0.7 + 0.2 * n : 0, bass: up ? 0.95 : 1.15, melody: up ? 0.95 : 1.4, perc: up ? 0.7 : 1, counter: up ? 0.95 : 0, sparkle: up ? 0.9 : 0.4 }; },
  play(h, s, t, p) {
    const { bar, chord: c, step } = p, up = hangs(p), n = tints(p), root = c.bass < 33 ? c.bass + 12 : c.bass, v = rnd(0.93, 1.06), row = spread(c, 55, 5);
    if (up || bar % 4 < 2) for (const [at, m, len] of SEA_TUNE[bar]) if (at === s) { const d = len * step * 0.92, when = late(t); if (up) { h.wind('melody', 1, 'alto', m, when, d, 0.7 * v); h.tine('melody', 0, 'harp', m - 12, when, 0.34 * v); } else { h.wind('melody', 1, 'whistle', m, when, d * 0.9, 0.62 * v); h.tine('melody', 0, 'pizz', m - 12, when, 0.34 * v); } }
    if (up) { for (const [at, m, len] of LOW[bar]) if (at === s) h.wind('counter', at ? 2 : 0, 'strings', m, t, len * step * 0.98, 0.8); h.tine('pluck', (s % 3) as Pan, 'harp', spread(c, 45, 7)[(bar % 2 ? [1, 3, 5, 6, 4, 3] : [0, 2, 4, 5, 4, 2])[s]], late(t), (s ? 0.24 : 0.32) * v); if (s === 0) h.tine('bass', 1, 'bass', root, t, 0.54, step * 5.4); if (s === 3 && bar % 4 === 0) h.air('perc', bar % 8 ? 2 : 0, 'surf', t, 0.3, 1); }
    else { // A loft with a wooden floor.
      if (s === 0) { h.tine('bass', 1, 'pizz', root + 12, t, 0.56 * v); h.tine('bass', 1, 'bass', root, t, 0.46, step * 2.4); } if (s === 4 && bar % 2) h.tine('bass', 1, 'pizz', root + 12 + (c.pcs.includes((root + 7) % 12) ? -5 : 0), t, 0.3);
      if (s === 2 || s === 4) { h.tine('pluck', s === 2 ? 0 : 2, 'pizz', row[s === 2 ? 0 : 1], late(t), 0.4 * v); h.tine('pluck', s === 2 ? 0 : 2, 'pizz', row[s === 2 ? 2 : 3], late(t) + 0.01, 0.32 * v); }
      if (s === 2) h.air('perc', 2, 'brush', late(t), 0.12 * v, 1.3); if (s === 0 && bar % 2 === 0) h.hit('perc', 1, 50, t, 0.16); if (bar % 8 === 5 && s === 3) h.air('perc', 0, 'drop', t, 0.18, 0.9);
    }
    // One player for each colour, in turn.
    for (let k = 0; k < n; k++) if (bar % 3 === k && s % 2 === (up ? 1 : 0)) h.tine('echo', (k % 3) as Pan, TINTS[k], spread(c, 66, 4)[(s >> 1) + (bar & 1)], late(t), 0.2 * v);
    if ((s * 5 + bar * 7) % (up ? 9 : 17) === 0) h.tine('sparkle', s % 2 ? 0 : 2, 'glass', spread(c, 79, 4)[(s + bar) % 4], late(t), 0.22 * v);
  },
};
const last = (n: number): Mark | undefined => { const all = seen?.marks; return all && (all[n] ?? all[all.length - 1]); };
function effect(k: Kit, type: string, t: number, n: number): boolean {
  switch (type) {
    case 'dip': { // Both feet in the tray.
      const name = TINTS[n] ?? 'kalimba'; k.drop(62 + 4 * n, t, 0.34); k.drop(69 + 4 * n, t + 0.1, 0.22); k.whoosh(700, 1500, 420, t, 0.35, 0.16, 0.7); [57, 62, 66].forEach((m, j) => k.note(name, m + 12, t + 0.04 + j * 0.08, 0.3 - 0.03 * j, 1.2)); return true;
    }
    case 'print': { // A wet foot on canvas, and its note. A landing splashes, a dash is one long stroke.
      const q = last(n), name = TINTS[q?.tint ?? 0] ?? 'kalimba', i = Math.max(0, Math.min(6, Math.round((q?.x ?? 8) * 0.42))), m = k.tone4(62, i), kind = q?.kind ?? 0;
      if (kind === 1) { k.drum(57, t, 0.16, 1.1, 0.12); k.whoosh(300, 820, 260, t, 0.3, 0.26, 0.7); for (let j = 0; j < 3; j++) { k.note(name, k.tone4(62, Math.max(0, i - 1) + j), t + j * 0.045, 0.26, 1.1); k.drop([74, 78, 81][j], t + 0.05 + j * 0.06, 0.1); } return true; }
      if (kind === 2) { k.whoosh(500, 1700, 700, t, 0.34, 0.2, 0.7); k.air('brush', t, 0.2, 0.8); for (let j = 0; j < 4; j++) k.note(name, k.tone4(62, i + j), t + j * 0.05, 0.24 - 0.02 * j, 1); return true; }
      k.note(name, m, t, 0.2 * rnd(0.9, 1.08), 0.8); k.air('brush', t, 0.07, 0.8 + 0.08 * (n % 2)); return true;
    }
    case 'hoisted': { // Up on two ropes, hand over hand; then the wind finds it.
      k.hush(0.4, 2.4, t); for (let j = 0; j < 9; j++) { k.air('brush', t + j * 0.13, 0.12 + 0.008 * j, 0.6 + 0.06 * j); if (j % 2 === 0) k.note('harp', [62, 66, 69, 74, 78][j / 2], t + j * 0.13, 0.3, 1.8); } k.whoosh(200, 900, 380, t + 0.2, 1.4, 0.3, 0.6);
      k.drum(45, t + 1.25, 0.4, 0.9, 0.4); k.air('brush', t + 1.25, 0.34, 0.4); k.whoosh(780, 460, 200, t + 1.25, 1.6, 0.32, 0.6); for (const m of [38, 50, 57, 62, 66, 69]) k.tone(m, m, t + 1.2, 0.35, 2.6, 0.07, 'triangle', 1300); [81, 86, 90].forEach((m, j) => k.note('glass', m, t + 1.35 + j * 0.13, 0.15)); return true;
    }
  }
  return false;
}
/** Counts marks and colours for the score. */
const ear = (): Ear => { let used = 0, had = 0; return (s, _t, _x, _y, to) => { const q = s.house?.sail ?? null; seen = q; if (!q) return; if (q.marks.length < had) { had = used = 0; } for (; had < q.marks.length; had++) used |= 1 << Math.max(0, Math.min(2, q.marks[had].tint)); to.cue(Math.min(9, Math.floor(q.marks.length / 12)) + 10 * ((used & 1) + ((used >> 1) & 1) + ((used >> 2) & 1)) + (q.up > 0 ? 100 : 0)); }; };
export const SAIL: Land = { score, ear, effect, sounds: [['soft'], ['brush'], ['drop'], ['drum', 57], ['drum', 45], ...TINTS.flatMap(n => [62, 66, 69, 74, 78, 81, 86].map(m => [n, m] as const)), ...[62, 66, 69, 74, 78].map(m => ['harp', m] as const), ...[81, 86, 90].map(m => ['glass', m] as const)] };

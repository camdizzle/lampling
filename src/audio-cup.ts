/**
 * Music and sounds of the house `cup`. "One Step Higher": up on the foot of the great cup, with the sea's harmony from the board (audio-swell.ts), same key, same pace, 16 bars.
 * On the ground it is a drum, a bowl and a little wind. With every bounce the harmony opens a little further upwards, as the view does: strings, then a harp, then the first notes of the sea's tune, very high.
 * When the other cup is in sight, far off and very large, everybody has the tune, slowly turning to look.
 * Each landing rings the china, one step of the scale higher than the last. The skin gives under him first, so one hears how far he will fly.
 * `cue`: bounces so far, 7 at most, and 10 once he has seen it. Its events: `china` (`n` which landing) `view`. `gift` and `leave` are common to all houses.
 */
import type { Ear } from './audio';
import type { Land } from './audio-land';
import type { Kit } from './audio-noon-fx';
import type { Mood, Pan, Score } from './audio-pieces';
import { penta, spread } from './audio-score';
import { SEA_CHORDS, SEA_TUNE, SEA_UNDER, SWELL_STEP } from './audio-swell';

const rnd = (a: number, b: number) => a + Math.random() * (b - a), late = (t: number) => t + rnd(0, 0.011);
const LOW = SEA_UNDER.slice(0, 16);
const high = (p: Mood) => Math.min(7, (p.cue ?? 0) % 10), saw = (p: Mood) => (p.cue ?? 0) >= 10;

const score: Score = {
  bars: 16, steps: 6, step: SWELL_STEP, beat: 2, key: 0, trim: 1.1, melody: SEA_TUNE, counter: LOW, dusk: SEA_CHORDS,
  mix: { pad: [0.52, 0.9], pluck: [0.54, 0.6], echo: [0.5, 0.7], bass: [0.5, 0], melody: [0.74, 0.2], perc: [0.5, 0.4], counter: [0.42, 0.4], sparkle: [0.36, 0.85] },
  pad: { low: 52, count: 4, attack: 1, release: 1.6, level: 0.1 },
  live: { room: p => 0.7 + 0.06 * high(p), moods: [{ cue: 0 }, { cue: 2 }, { cue: 4 }, { cue: 7 }, { cue: 17 }], slow: 0.7 },
  levels(p) { const n = high(p), k = n / 7, all = saw(p); return { pad: 0.95 + 0.05 * k, pluck: all ? 0.95 : n > 1 ? 0.5 + 0.4 * k : 0, echo: 1 - 0.4 * k, bass: 0.9, melody: all ? 0.95 : n > 3 ? 0.55 + 0.05 * n : 0, perc: 0.9 - 0.4 * k, counter: n > 0 || all ? 0.4 + 0.5 * k : 0, sparkle: 0.3 + 0.6 * k }; },
  play(h, s, t, p) {
    const { bar, chord: c, step } = p, n = high(p), all = saw(p), root = c.bass < 33 ? c.bass + 12 : c.bass, v = rnd(0.93, 1.06), lift = 2 * n;
    if (s === 0) { h.tine('bass', 1, 'bass', root, t, all ? 0.52 : 0.6, step * 5.4); if (!all) h.hit('perc', 1, 50, t, 0.24 * v); } if (s === 4 && bar % 2 && !all) h.hit('perc', 1, 57, t, 0.12 * v); if (s === 2 && bar % 4 === 2) h.air('perc', 0, 'surf', t, 0.22, 0.8);
    if ((s === 0 && bar % 2 === 0) || (s === 3 && bar % 2)) h.tine('echo', s ? 2 : 0, 'bowl', spread(c, 58 + lift, 3)[bar % 3], late(t), (0.5 - 0.02 * n) * v); if (s === 4 && n < 3) h.tine('echo', 1, 'pizz', spread(c, 58, 3)[1], late(t), 0.24 * v);
    if (n > 1 || all) h.tine('pluck', (s % 3) as Pan, 'harp', spread(c, all ? 45 : 48 + lift, 7)[(bar % 2 ? [1, 3, 5, 6, 4, 3] : [0, 2, 4, 5, 4, 2])[s]], late(t), (s ? 0.21 : 0.29) * v);
    for (const [at, m, len] of LOW[bar]) if (at === s && (n > 0 || all)) h.wind('counter', at ? 2 : 0, 'strings', m, t, len * step * 0.98, 0.8);
    for (const [at, m, len] of SEA_TUNE[bar]) if (at === s && (n > 3 || all)) { const d = len * step * 0.95; if (all) { h.wind('melody', 1, 'alto', m, late(t), d, 0.7 * v); h.wind('melody', 0, 'horn', m - 12, t, d, 0.36 * v); h.tine('melody', 2, 'bowl', m, late(t), 0.26 * v); } else if (len > 2 || n > 5) { h.wind('melody', 1, 'rim', m, late(t), d, 0.7 * v); h.tine('melody', 2, 'box', m + 12, late(t), 0.18 * v); } }
    if ((s * 5 + bar * 7) % (18 - n) === 0) h.tine('sparkle', s % 2 ? 0 : 2, 'glass', spread(c, 76 + n, 4)[(s + bar) % 4], late(t), 0.22 * v);
  },
};
function effect(k: Kit, type: string, t: number, n: number): boolean {
  switch (type) {
    case 'china': { // The towel first, then the whole cup under it.
      const j = Math.max(1, Math.min(8, n)), m = penta(j - 6), v = 1 + 0.03 * j; k.drum(45, t, 0.34, 1 + 0.03 * j, 0.3); k.tone(50 + j, 57 + 2 * j, t, 0.03, 0.26 + 0.02 * j, 0.1, 'triangle', 800); k.air('brush', t, 0.12, 0.6); k.note('bell', m, t + 0.02, 0.28 * v, 2.6); k.note('glass', m + 12, t + 0.02, 0.17 * v, 2); k.note('block', m, t + 0.02, 0.1, 0.2); if (j > 3) k.whoosh(300, 700 + 170 * j, 420, t + 0.08, 0.5 + 0.05 * j, 0.1 + 0.012 * j, 0.6); return true;
    }
    case 'view': // It has been there all the time. It is only very far.
      k.hush(0.45, 2.6, t); k.whoosh(240, 1500, 500, t, 2.8, 0.24, 0.5); [38, 45, 50, 57, 62, 66, 69].forEach((m, j) => k.tone(m, m, t + 0.09 * j, 0.8, 3.2, 0.06, 'triangle', 1200)); k.note('bell', 50, t + 0.3, 0.34, 3.2); k.note('bell', 57, t + 0.9, 0.2, 3.2); [69, 74, 78, 81, 86, 90].forEach((m, j) => { k.note('bowl', m, t + 0.5 + j * 0.24, 0.2 - 0.014 * j, 2.4); k.note('glass', m + 12 > 98 ? m : m + 12, t + 0.52 + j * 0.24, 0.07, 2); }); return true;
  }
  return false;
}
const ear = (): Ear => (s, _t, _x, _y, to) => { const q = s.house?.cup; if (q) to.cue(Math.min(7, q.n) + (q.seen > 0 ? 10 : 0)); };
export const CUP: Land = { score, ear, effect, sounds: [['soft'], ['drum', 45], ...[62, 64, 66, 69, 71, 74, 76, 78].flatMap(m => [['bell', m], ['glass', m + 12], ['block', m]] as const), ['bell', 50], ['bell', 57], ...[69, 74, 78, 81, 86, 90].map(m => ['bowl', m] as const), ...[81, 86, 90, 93, 98].map(m => ['glass', m] as const)] };

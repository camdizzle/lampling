/** Music and sounds of `gorge`: one chord, held for as long as the sea stands still. Every flower lets it down by a third, D, B minor, G, E minor, and over it somebody plays four notes on a low horn and waits until the gorge has given them back. Aboard, her engine is the beat, the faster she goes the closer together, and whoever sleeps on her deck snores in time. On the way up the chord climbs the same thirds again, and at the rim it opens and the tune comes to its end.
 * Written in D, sounding in C. */
import type { Ear } from './audio';
import { HER_NOTES, herSounds, paddle } from './audio-ferry';
import type { Land } from './audio-land';
import type { Kit } from './audio-noon-fx';
import type { Mood, Pan, Score } from './audio-pieces';
import { chord, spread, type Chord } from './audio-score';
import { level } from './level';
import { GORGE_AT } from './levels/gorge';
import { FERRY, isBack } from './sim-ferry';

const UP = -2, rnd = (a: number, b: number) => a + Math.random() * (b - a), late = (t: number) => t + rnd(0, 0.012);
/** `Mood.cue`: how deep the sea lies (0 to 3, 4 on the way home at the rim), 10 for each guest aboard, 100 for each tenth of her speed, 1000 while he is on her deck. */
const deep = (p: Mood) => (p.cue ?? 0) % 10, guests = (p: Mood) => Math.floor((p.cue ?? 0) / 10) % 10, speed = (p: Mood) => (Math.floor((p.cue ?? 0) / 100) % 10) / 9, aboard = (p: Mood) => (p.cue ?? 0) >= 1000;
const HELD: Chord[] = [chord('D3', 'D F# A E'), chord('B2', 'B D F# C#'), chord('G2', 'G B D F#'), chord('E2', 'E G B F#')].map(c => ({ ...c, bass: c.bass + UP, pcs: c.pcs.map(q => (q + 12 + UP) % 12) }));
/** At the rim, with everybody aboard: it moves at last. */
const HOME: Chord[] = [chord('D3', 'D F# A B'), chord('G2', 'G B D A'), chord('A2', 'A C# E G'), chord('D3', 'D F# A E'), chord('B2', 'B D F# A'), chord('G2', 'G B D E'), chord('A2', 'A D E G'), chord('D3', 'D F# A D')].map(c => ({ ...c, bass: c.bass + UP, pcs: c.pcs.map(q => (q + 12 + UP) % 12) }));
/** The call: step, which note of the chord above the middle, how long. Four bars, then four to listen. */
const CALL: [at: number, n: number, len: number][][] = [[[0, 2, 5], [5, 3, 3]], [[0, 5, 6]], [[2, 4, 3], [5, 2, 3]], [[0, 3, 7]], [], [], [], []];
const REPLY: [at: number, n: number, len: number][][] = [[], [], [], [], [[0, 5, 3], [3, 4, 3]], [[0, 6, 6]], [[2, 3, 3], [5, 4, 3]], [[0, 2, 7]]];
const none = Array.from({ length: 8 }, () => []);
const score: Score = {
  bars: 8, steps: 8, step: 0.29, beat: 2, key: UP, trim: 1.12, melody: none, counter: none, dusk: Array.from({ length: 8 }, () => HELD[0]), harmony: p => (deep(p) > 3 || p.dawn > 0.5 ? HOME : Array.from({ length: 8 }, () => HELD[deep(p)])),
  mix: { pad: [0.60, 0.95], pluck: [0.5, 0.7], echo: [0.5, 0.95], bass: [0.6, 0], melody: [0.86, 0.15], perc: [0.6, 0.45], counter: [0.42, 0.6], sparkle: [0.4, 0.95] },
  pad: { low: 50, count: 5, attack: 1.3, release: 1.9, level: 0.115 },
  live: { slow: 0.7, room: p => 0.95 - 0.08 * deep(p), moods: [0, 1, 2, 3, 1003, 1033, 1933, 34].map(cue => ({ cue })) },
  pace: p => (aboard(p) ? 1.05 - 0.2 * speed(p) : 1.08),
  levels(p) { const d = deep(p), home = d > 3 || p.dawn > 0.5, on = aboard(p) && !home; return { pad: 0.9, pluck: home ? 0.9 : on ? 0.55 : 0.3 + 0.08 * d, bass: home || on ? 0.9 : 0.5, melody: on ? 0.55 : 0.8, echo: home ? 0.3 : 0.8, perc: on ? 1 : home ? 0.6 : 0.3, counter: home ? 0.9 : guests(p) ? 0.5 : 0.25, sparkle: home ? 0.8 : 0.45 + 0.1 * d }; },
  play(h, s, t, p) {
    const { bar, chord: c, step } = p, d = deep(p), home = d > 3 || p.dawn > 0.5, on = aboard(p) && !home, notes = spread(c, 52 - (home ? 0 : 2 * d), 9), low = c.bass < 33 ? c.bass + 12 : c.bass, fast = speed(p);
    // What holds it all: a deep string, struck anew every other bar, and a bowl.
    if (s === 0 && (bar % 2 === 0 || on || home)) h.tine('bass', 1, 'bass', low, t, home ? 0.6 : 0.52, step * 7.4); if (s === 0 && bar % 4 === 0) h.tine('pluck', 0, 'bowl', notes[1], t, 0.42, step * 14); if (s === 4 && bar % 4 === 2) h.tine('pluck', 2, 'bowl', notes[2], t, 0.32, step * 12);
    // The call, and how it comes back from the far wall, and once more from farther still.
    for (const [at, n, len] of CALL[bar]) if (at === s) { const m = notes[n], v = rnd(0.86, 0.96); h.wind('melody', 1, home ? 'clarinet' : d > 1 ? 'alto' : 'horn', m, late(t), len * step * 0.95, v); if (!home) { h.wind('echo', 0, 'glassy', m, t + step * 3, len * step * 0.8, 0.5); h.wind('echo', 2, 'glassy', m, t + step * 6, len * step * 0.6, 0.26); } else h.wind('counter', 2, 'strings', notes[n + 2], t, len * step, 0.7); }
    if (home || on) for (const [at, n, len] of REPLY[bar]) if (at === s) h.wind(home ? 'melody' : 'counter', home ? 1 : 2, home ? 'clarinet' : 'strings', notes[home ? n : n - 1], late(t), len * step * 0.95, 0.8);
    // Her engine: two pistons and a breath of steam. Standing still she only ticks over.
    if (on) {
      if (s === 0 || s === 4) h.hit('perc', 1, 43, t, 0.34 + 0.2 * fast); if (s === 1 || s === 5) h.hit('perc', 1, 48, t, 0.16 + 0.16 * fast); if (s % 2 === 0) h.air('perc', 2, 'brush', t, (0.08 + 0.18 * fast) * (s % 4 ? 1 : 0.7), 0.7); if (fast > 0.3 && s % 2) h.air('perc', 0, 'shaker', t, 0.1 * fast, 1.2);
      if (s === 2 || s === 6) h.tine('pluck', s === 2 ? 0 : 2, 'marimba', notes[s === 2 ? 2 : 3], t, 0.28 + 0.14 * fast, step * 1.6); if (s === 4) h.tine('bass', 1, 'bass', low + 7, t, 0.34, step * 2.6);
    } else if (s === 0 && bar % 2 === 0) h.hit('perc', 1, 38, t, 0.22);
    // Whoever has come along snores: in through the nose, out with a small whistle. Each has his own place in the bar.
    for (let g = 0; g < guests(p); g++) { const at = [0, 3, 5][g], side = g as Pan; if (s === at && bar % 2 === g % 2) h.air('perc', side, 'surf', t, 0.13, 1.5 + 0.2 * g); if (s === (at + 3) % 8 && bar % 2 === (g + (at + 3 > 7 ? 1 : 0)) % 2) h.wind('counter', side, 'whistle', spread(c, 74 + g * 4, 1)[0], t, step * 1.7, 0.22); }
    if (home) { if (s % 2 === 0) h.tine('pluck', (s / 2) % 3 as Pan, 'felt', notes[[1, 4, 6, 4][s / 2]], late(t), s ? 0.32 : 0.44, step * 3); if (s === 2 || s === 6) h.air('perc', 0, 'brush', t, 0.2, 1); if ((s * 3 + bar) % 8 < 2) h.tine('sparkle', s % 2 ? 0 : 2, 'glass', spread(c, 76, 5)[(s + bar) % 5], late(t), 0.26); }
    // Drops that fall somewhere into something, always on a note of the chord.
    else if ((s * 5 + bar * 3) % 11 === 0 || (s === 7 && bar % 3 === 1)) { const m = spread(c, 78 - 4 * d, 6)[(s + bar * 2) % 6]; h.tine('sparkle', (s + bar) % 3 as Pan, 'glass', m, late(t), 0.3 * rnd(0.7, 1)); h.tine('sparkle', (s + bar + 1) % 3 as Pan, 'glass', m, t + step * 3, 0.12); }
  },
};
/** Everything he hears that is not an event: how deep he is, her engine, and the fall. `tread` with -1 is the fall. */
function gorgeEar(): Ear {
  let gone = 0, last = 0, pour = 0; const i = GORGE_AT.ship, o = level.solids[i], S = GORGE_AT.SEA;
  return (s, t, x, _y, to) => {
    const n = s.noon; if (!n?.adrift || !n.tide) return; const dt = Math.min(0.1, Math.max(0, t - last)); last = t; const sea = n.tide.h, v = n.adrift.v[i], d = s.won || (s.blooms[3] && sea > 21) ? 4 : sea > (S[0] + S[1]) / 2 ? 0 : sea > (S[1] + S[2]) / 2 ? 1 : sea > (S[2] + S[3]) / 2 ? 2 : 3;
    to.cue(d + 10 * n.ferry!.guest.filter(g => g >= 9).length + 100 * Math.min(9, Math.round((9 * Math.abs(v)) / FERRY.led)) + (s.ride === i ? 1000 : 0));
    const mid = o.x + n.x[i] + o.w / 2; if (!isBack(s, i)) { gone += Math.abs(v) * dt; if (gone > 1.55) { gone = 0; if (Math.abs(mid - x) < 30) to.sound('tread', Math.abs(v), mid); } }
    pour -= dt; if (pour < 0) { pour = 0.62 + 0.2 * Math.abs(Math.sin(t * 5)); if (Math.abs(x - 59) < 22) to.sound('tread', -1, 59); }
  };
}
const effect = (k: Kit, type: string, t: number, n: number, far: number, i: number): boolean => {
  if (type === 'tread') { if (n >= 0) return paddle(k, t, n, far); const v = 0.14 * (1 - far) ** 1.3; k.air('surf', t, v, 0.8); k.whoosh(900, 700, 760, t, 1.1, v * 0.5, 0.35); return true; }
  // Three seconds long: from far back in the slit, nearer and nearer.
  if (type === 'horn') { herSounds(k, type, t, n, Math.max(far, 0.4), i); k.whoosh(140, 300, 220, t + 0.9, 2, 0.16, 0.6); return true; }
  if (type === 'guest') { herSounds(k, type, t, n, far, i); [74, 78, 81][n] && k.note('bell', [74, 78, 81][n], t + 0.7, 0.2, 1.4); k.air('surf', t + 0.9, 0.12, 1.7); return true; }
  return herSounds(k, type, t, n, far, i);
};
export const GORGE: Land = { score, sounds: [...Object.entries(HER_NOTES).flatMap(([n, ms]) => ms.map(m => [n, m + UP] as never)), ['bell', 78 + UP] as never, ['bell', 81 + UP] as never, ['surf'], ['drop'], ['soft'], ['brush']], effect, ear: gorgeEar };

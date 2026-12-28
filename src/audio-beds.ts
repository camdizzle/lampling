/** Music and sounds of `beds`: "Everybody Under Way", a barcarole in E. Thirty-two bars in six: a tune that rocks down and up again, the tune and home, a bend in the river, home.
 * Its first beat belongs to the water: under a bed that sails one hears it slap, faster as the bed goes faster (`tread`). A harp rocks all night long. Every flower that wakes wakes a player: first the pipe that has the tune, then the strings below it, a horn that answers from the reeds, a clarinet a third under the pipe, at last glasses. Ashore they play more softly.
 * On the piano he has the tune himself: his feet are the pianist (`key-note`), and only bass, brush and a little harp are left to go along with him. Whatever he treads on fits.
 * Its events: `aboard` `astern` `key-note`. Written in D. */
import type { Ear } from './audio';
import type { Land } from './audio-land';
import type { Kit } from './audio-noon-fx';
import type { Levels, Mood, Score } from './audio-pieces';
import { chord, line, penta, spread, tune, type Chord } from './audio-score';
import { inBed } from './sim-adrift';
import { level } from './level';

/** `Mood.cue`: how many flowers are awake (0 to 10), 20 while a bed carries him, 40 on the piano. */
const RIDES = 20, PLAYS = 40, flowers = (p: Mood) => (p.dawn > 0.5 ? 10 : (p.cue ?? 0) % 20), rides = (p: Mood) => (p.cue ?? 0) >= RIDES, plays = (p: Mood) => p.dawn <= 0.5 && (p.cue ?? 0) >= PLAYS;
const UP = 2, rnd = (a: number, b: number) => a + Math.random() * (b - a), late = (t: number) => t + rnd(0, 0.012);
const H: Record<string, Chord> = {
  D: chord('D2', 'D F# A'), D6: chord('D2', 'D F# A B'), 'D/F#': chord('F#1', 'D F# A'), G: chord('G1', 'G B D'), G6: chord('G1', 'G B D E'), Em7: chord('E2', 'E G B D'), Bm7: chord('B1', 'B D F# A'), E9: chord('E2', 'E G# B D'), A7: chord('A1', 'A C# E G'), A9: chord('A1', 'A C# E B'),
};
const A = 'F#5:3 E5:2 D5:1 | A4:5 B4:1 | D5:3 B4:2 A4:1 | F#4:6 | G4:3 B4:2 D5:1 | F#5:3 E5:3 | D5:2 E5:1 B4:3 | C#5:5 -:1';
const A2 = 'F#5:3 E5:2 D5:1 | A4:5 B4:1 | D5:3 F#5:2 A5:1 | B5:6 | G5:3 F#5:2 E5:1 | D5:3 B4:3 | C#5:2 D5:1 E5:2 C#5:1 | D5:5 -:1';
const B = 'D5:2 C#5:1 F#5:3 | E5:2 D5:1 B4:3 | A4:2 D5:1 F#5:3 | A5:5 -:1 | G5:2 F#5:1 E5:3 | F#5:2 E5:1 D5:3 | E5:3 G#4:2 B4:1 | C#5:5 -:1';
const U = 'A4:6 | F#4:6 | B4:6 | A4:3 D4:3 | E4:6 | A4:3 F#4:3 | G#4:6 | G4:3 E4:3', U2 = 'A4:6 | F#4:6 | F#4:3 D4:3 | G4:6 | B4:6 | B4:3 G4:3 | G4:6 | F#4:5 -:1', UB = 'F#4:6 | G4:6 | F#4:6 | D4:3 F#4:3 | B4:6 | A4:6 | G#4:6 | E4:3 G4:3';
const melody = tune([A, A2, B, A2].join('|'), 6, UP), counter = tune([U, U2, UB, U2].join('|'), 6, UP);
/** The chord's note next below `m`, at least a third away. */
const below = (c: Chord, m: number) => { for (let q = m - 3; q > m - 13; q--) if (c.pcs.includes(((q % 12) + 12) % 12)) return q; return m - 12; };
const low = (m: number) => { while (m < 35) m += 12; while (m > 47) m -= 12; return m; };

const score: Score = {
  bars: 32, steps: 6, step: 0.262, beat: 3, key: UP, trim: 1.1, melody, counter,
  dusk: line('D D/F# G D/F# Em7 D E9 A7  D D/F# Bm7 G Em7 G6 A7 D6  Bm7 Em7 D D/F# Em7 Bm7 E9 A9  D D/F# Bm7 G Em7 G6 A7 D6', H, UP),
  mix: { pad: [0.46, 0.9], pluck: [0.56, 0.6], echo: [0.44, 0.75], bass: [0.54, 0], melody: [0.8, 0.26], perc: [0.44, 0.5], counter: [0.46, 0.45], sparkle: [0.34, 0.85] },
  pad: { low: 54, count: 4, attack: 0.9, release: 1.3, level: 0.09 },
  live: { slow: 0.7, room: p => (rides(p) ? 0.6 : 0.8), moods: [{ cue: 0 }, { cue: 1 + RIDES }, { cue: 4 }, { cue: 6 + RIDES }, { cue: 7 + PLAYS }, { cue: 8 + RIDES }, { cue: 10, progress: 1 }] },
  levels(p): Levels {
    const n = flowers(p), k = rides(p) || p.dawn > 0.5 ? 1 : 0.72; if (plays(p)) return { bass: 0.8, perc: 0.75, pluck: 0.34, melody: 0, echo: 0, counter: 0, pad: 0.3, sparkle: 0 };
    return { bass: 0.8 * k, perc: rides(p) ? 0.6 : 0.2, pluck: 0.85 * k, melody: (n >= 1 ? 0.85 : 0.4) * (0.4 + 0.6 * k), echo: n >= 5 ? 0.75 * k : 0, counter: n >= 3 ? 0.8 * k : 0, pad: n >= 2 ? 0.7 : 0.45, sparkle: n >= 8 ? 0.85 : 0.3 };
  },
  play(h, s, t, p) {
    const { bar, pass, chord: c, step, on } = p, n = flowers(p), me = plays(p), root = low(c.bass), fifth = low(root + (c.pcs.includes((root + 7) % 12) ? 7 : 5)), up = spread(c, 54, 6), bend = bar >= 16 && bar < 24, last = bar % 8 === 7;
    if (on.bass > 0.01) { if (s === 0) h.tine('bass', 1, 'bass', root, t, 0.58, step * 3.4); if (s === 3) h.tine('bass', 1, 'bass', fifth, t, 0.36, step * 2.6); if (me && s === 5 && bar % 2) h.tine('bass', 1, 'pizz', root + 1, t, 0.26, step); }
    // The oars: a brush on the second and the fifth, a breath between.
    if (on.perc > 0.01) { if (s === 0) h.air('perc', bar % 2 ? 2 : 0, 'surf', t, 0.2, 1.7); if (s === 2 || s === 5) h.air('perc', 1, 'brush', late(t), (me ? 0.17 : 0.1) * rnd(0.85, 1.1), s === 2 ? 0.95 : 1.15); }
    // The harp rocks: up, over, and down again.
    if (on.pluck > 0.01) { const i = (bar % 2 ? [1, 3, 4, 5, 4, 2] : [0, 2, 3, 4, 3, 2])[s]; h.tine('pluck', (s % 3) as 0 | 1 | 2, me ? 'pizz' : 'harp', up[i], late(t), (s === 0 ? 0.32 : s === 3 ? 0.27 : 0.19) * rnd(0.9, 1.06)); if (!me && s === 0 && bar % 4 === 0) h.tine('pluck', 2, 'harp', up[4], late(t) + 0.03, 0.2); }
    if (on.melody > 0.01) for (const [at, m, len] of melody[bar]) if (at === s) {
      const v = rnd(0.94, 1.05) * (len > 2 ? 0.92 : 0.8), d = len * step * 0.95; if (n < 1) { h.tine('melody', 1, 'box', m + 12, late(t), 0.42 * v); continue; } // somebody's music box, in one of the beds
      h.wind('melody', 0, bend ? 'alto' : 'pipe', m, late(t), d, 0.74 * v); if (pass % 2 || n >= 6) h.tine('melody', 1, 'box', m + 12, late(t), 0.2 * v); if (n >= 7 && len > 1) h.wind('melody', 2, 'clarinet', below(c, m), late(t), d, 0.46 * v);
    }
    if (on.counter > 0.01) for (const [at, m, len] of counter[bar]) if (at === s) h.wind('counter', at ? 2 : 0, 'strings', bend ? m : m - 12, t, len * step * 0.98, 0.78);
    // From the reeds: two notes, where the tune holds its breath.
    if (on.echo > 0.01 && (last || bar % 8 === 1 || bar % 8 === 3)) { const q = spread(c, 57, 4); if (s === 3) h.wind('echo', 2, 'horn', q[bar % 3], t, step * 1.8, 0.5); if (s === 5) h.wind('echo', 2, 'horn', q[(bar % 3) + 1], t, step * 2.4, 0.42); }
    if (on.sparkle > 0.01 && (s * 5 + bar * 7 + pass) % (n >= 8 ? 8 : 15) === 0) h.tine('sparkle', s % 2 ? 0 : 2, 'glass', spread(c, 78, 5)[(s + bar) % 5], late(t), 0.24 * rnd(0.7, 1));
  },
};

/** How fast the bed under him goes, and who snores beside it. */
function ear(): Ear {
  let gone = 0, last = 0, next = 3, who = 0; return (s, t, x, _y, to) => {
    const n = s.noon; if (!n?.adrift) return; const dt = Math.min(0.1, Math.max(0, t - last)), b = inBed(s); if (t < last) next = t + 3; last = t; const keys = b >= 0 && level.solids[b].keys; to.cue(Math.min(10, s.blooms.filter(Boolean).length) + (keys ? PLAYS : b >= 0 ? RIDES : 0));
    level.solids.forEach((o, i) => { if (o.kind !== 'adrift') return; const at = o.x + n.x[i] + o.w / 2, v = Math.abs(n.adrift!.v[i]); if (Math.abs(at - x) > 24 || v < 0.7) return; if (i !== b && b >= 0) return; gone += v * dt; if (gone > 1.9 + v * 0.11) { gone = 0; to.sound('tread', v, at); } });
    if (t > next) { next = t + 3.4 + ((who * 7) % 5) * 0.5; if (!s.won) to.sound('murmur', who++ % 5, x + ((who * 5) % 9) - 4); }
  };
}
const own = (k: Kit, type: string, t: number, n: number, far: number, i: number): boolean => {
  const by = 1 - 0.7 * far; switch (type) {
    case 'tread': { const v = (0.05 + 0.011 * n) * by; k.air('surf', t, v * 0.55, 1.7); k.air('drop', t + 0.04, v * 0.8, 0.7 + Math.random() * 0.25); k.drum(45, t, v * 0.55, 1.3, 0.1); return true; }
    case 'murmur': { const m = [45, 50, 42, 54, 47][n], L = 1.0 + (n % 3) * 0.2; k.whoosh(240, 420, 300, t, L, 0.05 * by, 0.7); k.whoosh(520, 380, 260, t + L + 0.25, 0.9, 0.035 * by, 0.8); k.tone(m, m + 2, t + 0.1, 0.3, L * 0.7, 0.018 * by, 'sawtooth', 340); return true; }
    case 'aboard': { // Springs, and somebody who does not wake.
      const o = level.solids[i]; if (o?.keys) { k.drum(40, t, 0.4, 0.8, 0.25); [38, 45, 50, 57].forEach((m, j) => k.note('felt', m, t + j * 0.02, 0.12, 2.4)); return true; }
      k.whoosh(260, 640, 180, t, 0.45, 0.42, 0.7); k.drum(43, t, 0.24, 0.8, 0.18); [57, 61, 66, 62].forEach((m, j) => k.tone(m, m + (j % 2 ? -3 : 4), t + 0.03 + j * 0.075, 0.012, 0.11, 0.07 - j * 0.013, 'triangle', 1300)); if (o?.top) [86, 83, 81].forEach((m, j) => k.note('glass', m, t + 0.1 + j * 0.11, 0.1)); return true; }
    case 'astern': k.whoosh(200, 640, 300, t, 0.9, 0.2 * by, 0.6); [57, 62, 66].forEach((m, j) => k.note('kalimba', m, t + 0.08 + j * 0.13, 0.26 * by)); return true; // Here I come.
    case 'key-note': { const m = penta(n - 7); k.note('felt', m, t, 0.46, 1.3); k.note('felt', m - 12, t + 0.004, 0.16, 1.5); if (n > 6) k.note('glass', m, t + 0.01, 0.07); return true; }
    case 'win': k.whoosh(260, 900, 340, t + 0.35, 1.2, 0.2, 0.7); k.whoosh(240, 560, 160, t + 1.45, 0.5, 0.22, 0.7); return false; // the blanket
  }
  return false;
};
const KEYS = Array.from({ length: 14 }, (_, n) => penta(n - 7));
export const BEDS: Land = { score, sounds: [...new Set([...KEYS, ...KEYS.map(m => m - 12), 38, 45, 50, 57])].map(m => ['felt', m + UP] as never).concat([...[57, 62, 66].map(m => ['kalimba', m + UP]), ...[81, 83, 86, ...KEYS.slice(7)].map(m => ['glass', m + UP]), ['surf'], ['drop'], ['soft'], ['brush']] as never), effect: own, ear };

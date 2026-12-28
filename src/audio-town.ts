/**
 * Music and sounds of `town`. "The Second Beat": the lullaby of World 3 in C, a slow waltz of 32 bars.
 *   A  (0-15)   the lullaby (audio-lullaby.ts). It begins on its second beat, because its first note is missing, and nobody in this town has noticed.
 *   B  (16-31)  an answer of the town's own, in which every phrase waits one beat before it dares
 * Before the sea comes one hears a music box two streets away, and somebody breathing. With the sea come harp, bass and strings.
 * Under water the tune is only there with its low half: horn and glass, and the waltz turns into a slow rocking.
 * Each of the four stoves adds a clarinet: one goes along below the tune, one fills the rests, one has the bass, one plays high above it all.
 * At the bell the tune comes to its end, and the town hums the last bar. */
import type { Kit } from './audio-noon-fx';
import type { Levels, Mood, Score } from './audio-pieces';
import { chord, line, spread, tune, type Chord, type Note } from './audio-score';
import { lullaby, lullabyChords, lullabyLow } from './audio-lullaby';
import type { Land } from './audio-land';

const UP = -2, rnd = (a: number, b: number) => a + Math.random() * (b - a), late = (t: number) => t + rnd(0, 0.012);
const H: Record<string, Chord> = { Bm: chord('B1', 'B D F#'), 'F#m': chord('F#1', 'F# A C#'), G: chord('G1', 'G B D'), D: chord('D2', 'D F# A'), 'D/F#': chord('F#1', 'D F# A'), Em: chord('E2', 'E G B D'), A7: chord('A1', 'A C# E G'), Asus: chord('A1', 'A D E') };
const ANSWER = tune(`-:2 F#4:2 B4:2 | C#5:4 A4:2 | B4:2 D5:2 G5:2 | F#5:6 | -:2 G4:2 B4:2 | C#5:3 D5:1 E5:2 | D5:4 A4:2 | C#5:6
  | -:2 B4:2 D5:2 | A5:4 F#5:2 | G5:2 F#5:2 E5:2 | D5:4 B4:2 | -:2 D5:2 B4:2 | G4:3 A4:1 B4:2 | A4:4 E4:2 | C#5:4 -:2`, 6, UP);
const ANSWER_LOW = tune(`B3:6 | A3:4 C#4:2 | B3:6 | A3:4 F#3:2 | G3:6 | A3:4 G3:2 | F#3:6 | A3:4 E3:2 | G3:6 | A3:4 F#3:2 | E3:4 G3:2 | F#3:6 | G3:6 | E3:4 B3:2 | C#4:4 A3:2 | A3:6`, 6, UP);
const SONG = [...lullaby(false, UP), ...ANSWER], LOW = [...lullabyLow(UP), ...ANSWER_LOW], CHORDS = [...lullabyChords(UP), ...line('Bm F#m G D Em A7 D/F# A7 G D/F# Em Bm G Em Asus A7', H, UP)];

/** What the ear hands on in one number: stoves that burn, and whether he is under water, and whether the sea has come. */
const stoves = (p: Mood) => Math.min(4, (p.cue ?? 0) % 8), under = (p: Mood) => ((p.cue ?? 0) & 8) > 0, came = (p: Mood) => ((p.cue ?? 0) & 16) > 0;
/** The chord's note next below `m`, at least a third away: what a second player would find by ear. */
const below = (c: Chord, m: number, gap = 3) => { for (let q = m - gap; q > m - 13; q--) if (c.pcs.includes(((q % 12) + 12) % 12)) return q; return m - 12; };
const rests = (bar: readonly Note[]) => { const last = bar[bar.length - 1]; return last && last[2] >= 4 ? last[0] + 2 : -1; };

const second: Score = {
  bars: 32, steps: 6, step: 0.315, beat: 2, key: UP, trim: 1.04, melody: SONG, counter: LOW, dusk: CHORDS,
  mix: { pad: [0.5, 0.85], pluck: [0.5, 0.5], echo: [0.5, 0.6], bass: [0.5, 0], melody: [0.8, 0.16], perc: [0.4, 0.5], counter: [0.52, 0.4], sparkle: [0.34, 0.8] },
  pad: { low: 52, count: 4, attack: 1.1, release: 1.5, level: 0.1 },
  live: { room: p => (under(p) ? 1.15 : came(p) ? 0.6 : 0.85), moods: [{ cue: 0 }, ...[16, 17, 18, 19, 20].flatMap(cue => [{ cue }, { cue: cue + 8 }])], slow: 0.8 },
  levels(p): Levels {
    if (p.dawn > 0) return { pad: 0.9, pluck: 0.8, echo: 0, bass: 0.8, melody: 0.95, perc: 0, counter: 0.8, sparkle: 0.7 };
    const n = stoves(p); if (!came(p)) return { pad: 0.62, pluck: 0, echo: 1, bass: 0, melody: 0, perc: 0.6, counter: 0, sparkle: 0 };
    return under(p) ? { pad: 0.95, pluck: 0.62, echo: 0, bass: 0.72, melody: 0, perc: 0.1, counter: 1, sparkle: 0.5 } : { pad: 0.66 + 0.06 * n, pluck: 0.86, echo: 0, bass: 0.86, melody: 1, perc: 0.35, counter: 0.62 + 0.09 * n, sparkle: 0.3 + 0.08 * n };
  },
  play(h, s, t, p) {
    const { bar, pass, chord: c, step, on } = p, n = p.dawn > 0 ? 4 : stoves(p), wet = under(p) && p.dawn <= 0, c4 = spread(c, 55, 5), low = c.bass < 34 ? c.bass + 12 : c.bass, answer = bar > 15;
    // Two streets away, before anything has happened: a box that is nearly run down, and breath.
    if (on.echo > 0.02 && !answer) for (const [at, m] of SONG[bar]) if (at === s) h.tine('echo', bar % 2 ? 2 : 0, 'box', m + 12, late(t) + rnd(0, 0.03), 0.62 * rnd(0.85, 1));
    if (on.echo > 0.02 && answer && s % 6 === 2 && bar % 2 === 0) h.tine('echo', 1, 'box', c4[3] + 12, late(t), 0.2);
    if (on.perc > 0.02 && (!came(p) || n < 1 && !wet)) { if (bar % 2 === 0 && s === 0) h.air('perc', 0, 'surf', t, 0.22, 1.25); if (bar % 2 === 1 && s === 1) h.air('perc', 2, 'surf', t, 0.15, 1.1); }
    if (on.perc > 0.02 && came(p) && !wet && s === 2 && n > 1) h.air('perc', 1, 'brush', late(t), 0.05 + 0.015 * n, 1.1);
    // The waltz: the first beat belongs to the bass alone. Under water it rocks.
    if (on.pluck > 0.01) { if (wet) { const i = [0, 2, 3, 4, 3, 2][s]; h.tine('pluck', (s % 3) as 0 | 1 | 2, 'felt', c4[i] - 12, late(t), (s ? 0.26 : 0.36) * rnd(0.92, 1.05)); } else if (s === 2 || s === 4) { h.tine('pluck', 0, 'harp', c4[s === 2 ? 1 : 2], late(t), 0.30 * rnd(0.92, 1.05)); h.tine('pluck', 2, 'harp', c4[s === 2 ? 3 : 4], late(t) + 0.012, 0.24); } else if (n > 2 && (s === 3 || s === 5) && bar % 2) h.tine('pluck', 1, 'harp', c4[s === 3 ? 4 : 3] + 12, late(t), 0.13); }
    if (on.bass > 0.01) { if (s === 0) h.tine('bass', 1, 'bass', low, t, wet ? 0.5 : 0.56, step * 5.4); if (s === 4 && bar % 4 === 3) h.tine('bass', 1, 'bass', low + (c.pcs.includes((low + 7) % 12) ? 7 : 12), t, 0.26, step * 1.8); }
    if (on.melody > 0.01) for (const [at, m, len] of SONG[bar]) if (at === s) { const v = rnd(0.94, 1.05), d = len * step * 0.95; h.tine('melody', 1, 'box', m + 12, late(t), 0.34 * v); h.wind('melody', 0, answer ? 'pipe' : 'alto', m, t, d, (answer ? 0.62 : 0.78) * v); if (pass % 2 && !answer && len > 1) h.wind('melody', 2, 'strings', m, t, d, 0.42 * v); }
    if (on.counter > 0.01) for (const [at, m, len] of LOW[bar]) if (at === s) { const d = len * step * 0.98; if (wet) { h.wind('counter', 0, 'horn', m, t, d, 0.72); h.wind('counter', 2, 'rim', m + 12, t, d, 0.5); } else h.wind('counter', 1, 'strings', m, t, d, 0.5); }
    // The clarinets, one for each stove.
    if (on.counter > 0.01 && n > 0) {
      const from = wet ? LOW : SONG; if (n > 0) for (const [at, m, len] of from[bar]) if (at === s) h.wind('counter', 0, 'clarinet', wet ? below(c, m + 12, 3) : below(c, m), t, len * step * 0.94, wet ? 0.5 : 0.62);
      if (n > 1) { const q = rests(from[bar]); if (q >= 0 && s === q) { h.wind('counter', 2, 'clarinet', c4[2], t, step * 0.9, 0.42); h.wind('counter', 2, 'clarinet', c4[3], t + step, step * 0.9, 0.46); if (q < 3) h.wind('counter', 2, 'clarinet', c4[wet ? 2 : 4], t + step * 2, step * 1.8, 0.5); } }
      if (n > 2 && (s === 0 || s === 3 && bar % 2 === 1)) h.wind('counter', 1, 'clarinet', low + (s ? (c.pcs.includes((low + 7) % 12) ? 7 : 12) : 12), t, step * (s ? 2.6 : bar % 2 ? 2.7 : 5.4), 0.55);
      if (n > 3 && s === 2 && bar % 2 === 0) { const top = spread(c, wet ? 69 : 76, 3); h.wind('counter', 2, 'clarinet', top[2], t, step * 3.6, 0.32); h.wind('counter', 2, 'clarinet', top[1], t + step * 4, step * 3.6, 0.28); }
    }
    if (on.sparkle > 0.01 && (s * 5 + bar * 7 + pass) % (wet ? 9 : 14) === 0) h.tine('sparkle', s % 2 ? 0 : 2, 'glass', spread(c, wet ? 74 : 79, 4)[(s + bar) % 4], late(t), 0.24 * rnd(0.7, 1));
  },
};

/** Somebody sleeps behind this wall: in, a small rattle, and out. */
const snore = (k: Kit, t: number, m: number, v: number) => { k.whoosh(170, 330, 210, t, 0.95, 0.20 * v, 0.9); for (let i = 0; i < 6; i++) k.tone(m, m - 1, t + 0.12 + i * 0.09, 0.012, 0.06, 0.055 * v * (0.5 + i * 0.1), 'triangle', 420); k.whoosh(420, 260, 130, t + 1.35, 1.1, 0.14 * v, 0.7); k.tone(m + 19, m + 14, t + 1.4, 0.12, 0.5, 0.012 * v, 'sine', 1400); };
/** Where they lie. */
const BEDS = [[62.2, 6.5], [61.2, 3.1], [94.4, 3.1], [137, 0], [143.4, 0], [154.6, 0], [161, 0], [33, 5], [48, 4], [114, 5]] as const, STOVES = [2, 5, 7, 8];

export const TOWN: Land = {
  score: second,
  sounds: [['bell', 48], ['bell', 60], ['wood', 69], ['desk', 84], ...[67, 71, 74, 79, 83, 86].map(m => ['harp', m] as const)],
  effect(k, type, t, n, far, i) {
    const v = 1 - 0.75 * far; void i;
    switch (type) {
      case 'murmur': snore(k, t, 38 + (n % 4) * 3, v); return true;
      case 'chimney': // A cork, a puff, and the common wind behind it.
        k.note('wood', 69, t, 0.34 * v, 0.6); k.whoosh(300, 900, 240, t + 0.03, 0.42, 0.4 * v, 0.7); [74, 78, 81].forEach((m, j) => k.note('harp', m, t + 0.08 + j * 0.07, 0.22 * v)); return false;
      case 'win': { // The bell; then the last two bars, which the whole town hums.
        k.hush(0.05, 7.4, t); for (const [m, a] of [[50, 0.85], [62, 0.32], [57, 0.12]] as const) k.note('bell', m, t, a); k.drum(38, t, 0.4, 0.8); k.whoosh(260, 1000, 380, t + 0.1, 2, 0.2, 0.5); const b = t + 1.5, e = 0.33, at = (q: number) => b + q * e + 0.01 * q * q;
        ([[0, 78], [4, 76], [6, 76], [8, 74], [10, 73], [12, 74]] as const).forEach(([q, m], j) => { k.note('box', m + 12, at(q), 0.32); k.note('harp', m, at(q), 0.34); k.note('bowl', m, at(q), j === 5 ? 0.36 : 0.18); });
        for (const [q, ms, len] of [[0, [50, 57, 66], 1.9], [6, [45, 55, 61], 1.9], [12, [38, 50, 57, 62, 66, 69], 4.4]] as const) for (const m of ms) k.tone(m, m, at(q), 0.3, len, q > 11 ? 0.085 : 0.06, 'triangle', 1100);
        k.note('bell', 50, at(12), 0.34); [86, 90, 93, 98].forEach((m, j) => k.note('glass', m, at(12) + 0.5 + j * 0.27, 0.11 - j * 0.012)); snore(k, at(12) + 3, 41, 0.6); return true;
      }
    }
    return false;
  },
  ear: () => { let cue = -1, wet = 0, last = 0, next = 2, k = 0; return (s, t, x, y, to) => {
    if (t < last) { last = t; next = t + 2; } wet += ((s.wet ? 1 : 0) - wet) * (1 - Math.exp(-(t - last) * 5)); last = t; const now = s.won ? 20 : (s.blooms[0] ? 16 : 0) + (wet > (cue & 8 ? 0.35 : 0.65) ? 8 : 0) + STOVES.filter(i => s.blooms[i]).length; if (now !== cue) to.cue(cue = now);
    if (t > next && !s.won) { next = t + 3.4 + Math.random(); const b = BEDS.filter(q => Math.abs(q[0] - x) < 9 && Math.abs(q[1] - y) < 6); if (b.length) { const q = b[k++ % b.length]; to.sound('murmur', Math.round(q[0]), q[0]); } } };
  },
};

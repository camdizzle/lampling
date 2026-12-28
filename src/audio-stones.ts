/**
 * "What Were We": an original piece written for this game. F major, 24 bars of 4/4 at 84, 69 seconds a pass.
 * It is a tune that cannot remember itself. By day somebody knocks on stones, dull and dry; now and then the first notes come, and then it does not know how to go on.
 * Every flower that wakes gives it one part back: a bass, a slow second voice, a pulse, high stars. Where it is night the same stones ring instead of knocking and the tune gets as far as its second line.
 * Only while a heap is up does it know all of itself. Then it is a stirring song (the spoon), a rowing song (the boat) or a very slow march (the snail).
 *   A  (0-7)   up a fourth and on up, and gently back   B  (8-15)  wide, over the subdominant   A  (16-23)
 * Each stone has a note of its own, its rung on the chord that sounds just then. So a heap touched in any order makes a chord, and when it rises that chord is rolled up into the first notes of the tune. Running over a heap that is up plays it like a row of bars.
 * Its events: `stone` (`n`: how many of its heap are lit, `i`: which platform) `heap-up` `heap-down` (`i`: the heap). From its own ear: `raft` (`n`: which stone he steps on), `creak`: they are about to let go.
 */
import type { Ear } from './audio';
import type { Land } from './audio-land';
import type { Kit } from './audio-noon-fx';
import type { Score } from './audio-pieces';
import { chord, line, penta, spread, tune, type Chord } from './audio-score';
import { level } from './level';
import { heapOf, heapSince, letting, starLit } from './sim-star';

const rnd = (a: number, b: number) => a + Math.random() * (b - a), late = (t: number) => t + rnd(0, 0.009), clamp = (x: number) => Math.max(0, Math.min(1, x));
const HS: Record<string, Chord> = {
  F: chord('F1', 'F A C G'), 'C/E': chord('E1', 'C E G D'), Dm: chord('D2', 'D F A C'), Gm: chord('G1', 'G Bb D F'), 'F/A': chord('A1', 'F A C G'), Bb: chord('Bb1', 'Bb D F A'), C7: chord('C2', 'C E G Bb'), Eb: chord('Eb2', 'Eb G Bb D'), 'F/C': chord('C2', 'F A C G'), C: chord('C2', 'C E G D'),
};
const TUNE = tune(`C5:4 F5:4 G5:2 A5:6 | G5:4 E5:4 C5:8 | D5:4 F5:4 A5:2 C6:6 | Bb5:4 A5:4 G5:8 | C5:4 F5:4 G5:2 A5:6 | C6:4 Bb5:2 A5:2 F5:8 | D5:4 G5:4 F5:4 E5:4 | F5:12 -:4
  | A5:6 C6:2 D6:8 | C6:4 A5:4 F5:8 | Bb5:6 A5:2 G5:4 D5:4 | A5:4 F5:4 D5:8 | G5:6 A5:2 Bb5:8 | A5:4 G5:4 F5:8 | E5:4 G5:4 C6:4 D6:4 | C6:12 -:4
  | C5:4 F5:4 G5:2 A5:6 | G5:4 E5:4 C6:8 | D6:4 C6:4 A5:2 F5:6 | Bb5:4 A5:4 G5:8 | F5:4 A5:4 C6:2 D6:6 | C6:4 A5:4 F5:4 A5:4 | G5:6 F5:2 D5:4 E5:4 | F5:12 -:4`, 16);
const UNDER = tune(`A4:16 | C5:16 | A4:16 | D5:8 Bb4:8 | C5:16 | D5:16 | Bb4:16 | A4:12 C5:4
  | D5:8 F5:8 | C5:16 | Bb4:16 | A4:8 F4:8 | Bb4:16 | C5:16 | G4:8 Bb4:8 | G4:16
  | A4:16 | C5:16 | F4:8 A4:8 | D5:8 Bb4:8 | F4:16 | A4:16 | Bb4:16 | A4:16`, 16);
/** The cue its ear hands on: flowers awake, and ten times the number of the heap that is up (1 spoon, 2 boat, 3 snail). */
const told = (cue = 0) => ({ awake: cue % 10, up: Math.floor(cue / 10) });
const ROW = [0, 3, 1, 4, 2, 5, 3, 1], ROCK = [0, 2, 4, 5, 4, 2, 1, 3];

const score: Score = {
  bars: 24, steps: 16, step: 60 / 84 / 4, beat: 4, key: 3, trim: 1, melody: TUNE, counter: UNDER,
  dusk: line('F C/E Dm Gm F/A Bb C7 F  Bb F/A Gm Dm Eb F/C C7 C  F C/E Dm Gm Bb F/A C7 F', HS),
  mix: { pad: [0.5, 0.8], pluck: [0.6, 0.7], echo: [0.46, 0.5], bass: [0.5, 0], melody: [0.7, 0.2], perc: [0.5, 0.5], counter: [0.36, 0.3], sparkle: [0.36, 0.8] },
  pad: { low: 53, count: 4, attack: 1, release: 1.6, level: 0.1 },
  live: { room: ({ progress, dawn, cue }) => 0.35 + 0.65 * Math.max(progress, dawn, told(cue).up ? 1 : 0), slow: 1.2, moods: [{}, { cue: 1 }, { cue: 3 }, { cue: 5 }, { cue: 11 }, { cue: 22 }, { cue: 34 }] },
  levels({ progress, dawn, cue }) {
    const { awake, up } = told(cue), all = dawn > 0.4 || up > 0 ? 1 : 0, n = progress, k = all ? 5 : awake, on = (from: number) => clamp(k - from + 1);
    return { pad: 0.6 + 0.25 * Math.max(n, all) + 0.03 * k, pluck: 1 - 0.22 * all, bass: all || on(1) * (0.55 + 0.45 * n), counter: all * 0.95 || on(2) * (0.3 + 0.6 * n), perc: all || on(3) * 0.8, sparkle: all * 0.9 || on(4) * 0.4 + 0.5 * n, melody: all, echo: all ? 0 : 1 };
  },
  play(h, s, t, { bar, pass, chord, bright, progress, step, on, cue }) {
    const { awake, up } = told(cue), night = Math.max(progress, bright || up ? 1 : 0), low = spread(chord, 53, 8), root = chord.bass < 31 ? chord.bass + 12 : chord.bass, v0 = rnd(0.88, 1.08);
    // Stones: knocked dry by day, ringing at night.
    if (s % 2 === 0 && up !== 2) {
      const j = s >> 1, skip = night < 0.5 && awake < 2 && (j === 1 || j === 4 || j === 7 || (bar % 2 && j === 2)), m = low[ROW[(j + bar) % 8]], pan = j % 2 ? 2 : 0;
      if (!skip) { if (night < 0.95) { h.tine('pluck', pan, 'wood', m, late(t), 0.42 * v0 * (1 - 0.7 * night)); if (j % 4 === 0) h.tine('pluck', pan, 'block', m + 12, late(t), 0.13 * (1 - night)); } if (night > 0.05) h.tine('pluck', pan, 'harp', m, late(t), 0.46 * v0 * night * (j % 4 ? 0.85 : 1)); }
    }
    if (up === 2) { // The oars: two bars of rocking, a pull and a breath of water.
      if (s % 2 === 0) h.tine('pluck', s % 8 < 4 ? 0 : 2, 'harp', low[ROCK[s >> 1]], late(t), 0.46 * v0); if (s === 0 || s === 8) h.air('perc', s ? 2 : 0, 'surf', t, 0.34 * v0, s ? 1.15 : 0.95); if (s === 4 || s === 12) h.air('perc', 1, 'brush', t, 0.3 * v0, 0.7);
    }
    if (up === 3) { // Somebody very large, going for a walk.
      if (s === 0 || s === 8) h.wind('perc', 1, 'horn', s ? root + 19 : root + 12, t, step * 3.2, 0.62); if (s === 4 || s === 12) { h.tine('perc', 0, 'pizz', low[2], late(t), 0.5); h.tine('perc', 2, 'pizz', low[4], late(t), 0.44); } if (s === 14) h.tine('perc', 2, 'block', low[5] + 12, late(t), 0.2);
    }
    if (up === 1 && s % 4 === 2) h.tine('perc', s % 8 === 2 ? 0 : 2, 'glass', low[4 + ((s >> 2) + bar) % 4], late(t), 0.3 * v0);
    if (on.bass > 0.01) { if (s === 0) h.tine('bass', 1, 'bass', root, t, 0.6, step * 9); if (s === 10) h.tine('bass', 1, 'bass', root + (bar % 2 ? 12 : 7), t, 0.34, step * 5); }
    if (on.perc > 0.01 && up !== 2) { if (s === 0) h.hit('perc', 1, 45, t, 0.42 * v0); if (s === 8) h.hit('perc', 1, 52, t, 0.26 * v0); if (s % 4 === 2) h.air('perc', s % 8 === 2 ? 0 : 2, 'shaker', t + rnd(0, 0.006), 0.22 * v0, 0.95); if (s === 12) h.air('perc', 2, 'tick', t, 0.2, 0.6); }
    // The tune, when it knows itself.
    if (on.melody > 0.01) for (const [at, m, len] of TUNE[bar]) if (at === s) {
      const when = t + rnd(0, 0.006), dur = len * step, v = rnd(0.94, 1.05); h.wind('melody', 1, up === 3 ? 'clarinet' : 'alto', m, when, dur * 0.95, v); h.tine('melody', 0, up === 3 ? 'pizz' : 'harp', m, when, 0.36 * v); if (up === 2 || bright) h.wind('melody', 2, 'strings', m - 12, when, dur, 0.55 * v); if (len >= 6) h.tine('melody', 2, 'glass', m, when, 0.2 * v);
    }
    // What it still knows: by day three notes, and then nothing for a long while; at night a line and a half.
    if (on.echo > 0.02) { const part = bar % 8, far = progress > 0.4 ? (awake > 2 ? 7 : 4) : part === 4 ? -1 : 1, forget = progress > 0.4 ? 99 : awake > 1 ? 16 : 9; if (part < far || far === 1 && part === 0) for (const [at, m, len] of TUNE[bar]) if (at === s && at < forget) { h.tine('echo', 1, progress > 0.4 ? 'harp' : 'felt', m, late(t), (progress > 0.4 ? 0.52 : 0.5) * (len > 4 ? 1.1 : 0.95)); if (progress > 0.4) h.tine('echo', 2, 'glass', m, late(t), 0.14); } }
    if (on.counter > 0.01) for (const [at, m, len] of UNDER[bar]) if (at === s) h.wind('counter', 0, 'strings', m, t, len * step * 0.98, 0.92);
    if (on.sparkle > 0.01 && (s * 5 + bar * 3 + pass) % 7 < 1) h.tine('sparkle', s % 2 ? 0 : 2, 'glass', spread(chord, 81, 5)[(s + bar) % 5], late(t), 0.26 * rnd(0.7, 1));
  },
};

/** The note of stone `n` of its heap: its rung on the chord that sounds now. The first is the lowest. */
const rung = (k: Kit, n: number) => k.tone4(57, Math.max(0, Math.min(8, n)));
function effect(k: Kit, type: string, t: number, n: number, far: number, i: number): boolean {
  switch (type) {
    case 'stone': { // A dull knock, and then it turns out that it can ring.
      const o = level.solids[i], j = o ? Math.max(0, heapOf(o.group ?? 0).indexOf(i)) : n, m = rung(k, j); k.drum(45, t, 0.2, 0.85, 0.3); k.note('wood', m - 12, t, 0.3); k.note('harp', m, t + 0.015, 0.5, 1.8); k.note('glass', m + 12, t + 0.05, 0.2, 2); k.note('bowl', m, t + 0.05, 0.26, 2.2); k.whoosh(900, 2600, 1500, t + 0.02, 0.4, 0.09, 0.7); return true;
    }
    case 'raft': k.note('harp', rung(k, n), t, 0.4, 1.4); k.note('glass', rung(k, n) + 12, t + 0.02, 0.11, 1.2); return true;
    case 'heap-up': {
      // All their notes, rolled up from the ground; the earth lets go; and the first notes of the tune, for the first time with the rest after them.
      const many = Math.min(9, heapOf(i).length || 4); k.hush(0.35, 1.5, t); k.drum(38, t, 0.4, 0.9, 0.7); k.whoosh(140, 900, 2400, t, 1.5, 0.3, 0.6); for (let j = 0; j < 5; j++) k.air('tick', t + 0.05 + j * 0.09 + rnd(0, 0.03), 0.2 - 0.03 * j, rnd(0.45, 0.8));
      for (let j = 0; j < many; j++) { const at = t + 0.10 + j * (0.62 / many); k.note('harp', rung(k, j), at, 0.42); k.note('bowl', rung(k, j), at, 0.2, 2.4); } k.tone(50, 62, t, 0.5, 1.9, 0.12, 'triangle', 900);
      [69, 74, 76, 78].forEach((m, j) => { const at = t + [0.82, 1.0, 1.18, 1.27][j]; k.note('glass', m + 12, at, 0.26, 2.2); k.note('box', m, at, 0.26, 1.8); k.note('harp', m, at, 0.34, 2); }); return true;
    }
    case 'heap-down': // It slips their mind again.
      [7, 5, 4, 2, 0, -1].forEach((q, j) => k.note('glass', penta(q), t + j * 0.075, (0.24 - 0.025 * j) * Math.max(0, 1 - 0.6 * far), 1.2)); k.whoosh(1900, 700, 160, t, 0.6, 0.22 * Math.max(0, 1 - 0.5 * far), 0.6); [57, 50, 53, 45].forEach((m, j) => { const at = t + 0.24 + j * 0.07 + rnd(0, 0.02); k.note('wood', m, at, 0.36 * Math.max(0, 1 - 0.6 * far)); k.drum(45 - j, at, 0.2 * Math.max(0, 1 - 0.6 * far), 0.9, 0.3); }); return true;
    case 'creak': // They are about to let go.
      for (let j = 0; j < 8; j++) k.note('glass', penta(6 + (j % 2)), t + j * 0.11, 0.17 * (1 - 0.06 * j), 0.5); return true;
  }
  return false;
}
/** Flowers and heaps for the score, a note for every stone he steps on, and a warning before they let go. */
const awake = (b: readonly boolean[]) => { let n = 0; for (const x of b) if (x) n++; return n; };
function ear(): Ear {
  let on = -1, warned = -1, flying = false; const was = new Set<number>();
  return (s, _t, x, _y, to) => {
    let up = 0, soon = -1; level.heaps?.forEach((h, g) => { const k = heapSince(s, g); if (!k) return; const a = s.noon!.x; let near = false; for (const i of heapOf(g)) if (Math.abs(level.solids[i].x + level.solids[i].w / 2 + a[i] - x) < 12) near = true; if (near) up = g + 1; if (h.stay && letting(s, g) > 0 && near) soon = g; });
    to.cue(awake(s.blooms) + 10 * up); if (soon >= 0 && warned !== soon) to.sound('creak', 0); warned = soon;
    const now = s.ride >= 0 && level.solids[s.ride].kind === 'star' ? s.ride : -1; if (now !== on && now >= 0 && was.has(now)) to.sound('raft', heapOf(level.solids[now].group!).indexOf(now)); on = now;
    for (let i = 0; i < level.solids.length; i++) if (level.solids[i].kind === 'star') { if (starLit(s, i)) was.add(i); else was.delete(i); }
    const fly = now >= 0 && heapSince(s, level.solids[now].group!) > 0 && !!level.heaps![level.solids[now].group!].secs; if (fly !== flying) { flying = fly; to.hold(fly ? (k, at) => k.held(50, 57, at, 1.2, 9, 0.05, 'triangle', 700, [420, 1100, 0.13]) : null); }
  };
}
export const STONES: Land = { score, sounds: [['soft'], ['tick'], ['surf'], ['drum', 45], ['drum', 38], ...[53, 57, 60, 65, 69, 72, 77, 81].flatMap(m => [['harp', m], ['bowl', m]] as const), ...[77, 81, 84, 89].map(m => ['glass', m] as const), ...[48, 53, 57, 60].map(m => ['wood', m] as const)], effect, ear };

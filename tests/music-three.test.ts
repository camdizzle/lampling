/** World 3's board tune, its small sounds and its two houses: played to nobody, note by note. */
import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { SWELL, SWELL_BOARD, SEA_CHORDS, SEA_TUNE } from '../src/audio-swell';
import { SAIL } from '../src/audio-sail';
import { CUP } from '../src/audio-cup';
import { FIRST } from '../src/audio-lullaby';
import type { Hands, Levels, Mood, Score } from '../src/audio-pieces';
import type { Chord } from '../src/audio-score';
import type { Kit } from '../src/audio-noon-fx';
import type { Land } from '../src/audio-land';
import { LANDS_THREE, OWN_STATE, nightEffect, seaIs } from '../src/audio-three';
import { levels, nightPlaces, useLevel } from '../src/level';
import { create, step, type State } from '../src/sim';

type Heard = { layer: string; name: string; m: number; t: number; bar: number; s: number };
/** Everything a piece plays in one pass; the time it is told begins at `from`. */
function hear(score: Score, mood: Partial<Mood>, from = 0): Heard[] {
  const out: Heard[] = []; let bar = 0, s = 0; const put = (layer: string, name: string, m: number, t: number) => { expect(Number.isFinite(m) && Number.isFinite(t), `${name} in bar ${bar}.${s}`).toBe(true); out.push({ layer, name, m, t, bar, s }); };
  const h: Hands = { tine: (l, _p, n, m, t) => put(l, n, m, t), hit: (l, _p, m, t) => put(l, 'drum', m, t), air: (l, _p, k, t) => put(l, k, 0, t), wind: (l, _p, k, m, t, len) => { expect(len).toBeGreaterThan(0); put(l, k, m, t); }, reed: () => {} };
  const p: Mood = { bar: 0, pass: 0, progress: 0, dawn: 0, heat: 0, side: 0, slow: -9, ...mood }, on = score.levels(p);
  for (bar = 0; bar < score.bars; bar++) for (s = 0; s < score.steps; s++) score.play(h, s, from + (bar * score.steps + s) * score.step, { ...p, bar, chord: score.dusk[bar], bright: false, step: score.step, on });
  return out;
}
/** What a sound asks for. */
function ask(run: (k: Kit) => void): number {
  let n = 0; const note = (...a: unknown[]) => { n++; for (const x of a.flat(3)) if (typeof x === 'number') expect(Number.isFinite(x)).toBe(true); };
  const k = new Proxy({ tone4: (from: number, i: number) => { expect(Number.isFinite(from + i)).toBe(true); return 62; }, grid: (t: number) => t, hush: () => {} } as unknown as Kit, { get: (o, key) => (o as unknown as Record<string, unknown>)[key as string] ?? note }); run(k); return n;
}
const ALL = ['1', '2', '3', 'D', '4', '5', '6', '7', '8', 'M', '9', 'K'];

describe('the board of World 3 as one hears it', () => {
  it('keeps to four bars a breath, and every part has as many bars as the others', () => {
    expect(SWELL.score.step * SWELL.score.steps * 4).toBeCloseTo(8); for (const { score: s } of [SWELL, SAIL, CUP]) expect([s.dusk.length, s.melody.length, s.counter.length]).toEqual([s.bars, s.bars, s.bars]);
    expect([SEA_TUNE.length, SEA_CHORDS.length]).toEqual([16, 16]);
  });
  it('has lost the first note of the lullaby until the last lamp is lit', () => {
    const lost = (places: string[]) => hear(SWELL.score, { places }).filter(q => q.layer === 'melody' && (q.bar === 24 || q.bar === 0) && q.s === 0);
    for (const sea of [[], ['sea']]) { expect(lost([...ALL.slice(0, 11), ...sea])).toEqual([]); const whole = lost([...ALL, ...sea]); expect(whole.some(q => q.bar === 24 && q.m === FIRST)).toBe(true); expect(whole.some(q => q.bar === 0 && q.m === FIRST)).toBe(true); }
  });
  it('waits for her light with that note, and not for ever', () => {
    const at = (t: number) => hear(SWELL.score, { places: [...ALL, 'sea'] }, t).some(q => q.bar === 0 && q.s === 0 && q.m === FIRST && q.layer === 'melody'), say = (kind: string, t: number, n = 0) => ask(k => SWELL_BOARD.effect(k, kind, t, n));
    say('flood', 100, 11); expect(at(109)).toBe(false); expect(at(115)).toBe(true); say('flood', 200, 11); say('beam', 204); expect(at(204.1)).toBe(true); expect(SWELL_BOARD.again).toBe('beam');
  });
  it('gains something from every place, at both seas', () => {
    for (const sea of [[], ['sea']]) { const none = hear(SWELL.score, { places: sea }).length; for (const id of [...ALL, 'T', 'P']) { expect(SWELL_BOARD.places).toContain(id); expect(hear(SWELL.score, { places: [id, ...sea] }).length, id).toBeGreaterThan(none); } }
  });
  it('knows every sound that is asked for', () => {
    const dir = new URL('../src/boards/three/', import.meta.url), names = new Set(['step', 'arrive', 'refuse', 'flood', 'square', 'cap', 'bell', 'sail', 'sea-up', 'sea-down']);
    for (const f of readdirSync(dir)) { const text = readFileSync(new URL(f, dir), 'utf8'); for (const [, name] of text.matchAll(/\bcue\([^;]*?, '([a-z-]+)'/g)) names.add(name); const leave = /leaveSound: \{([^}]*)\}/.exec(text); for (const [, name] of leave?.[1].matchAll(/'([a-z-]+)'/g) ?? []) names.add(name); }
    for (const name of names) for (const n of [0, 1, 7, 11, 35]) expect(ask(k => SWELL_BOARD.effect(k, name, 1, n)), `${name} ${n}`).toBeGreaterThan(0);
  });
});
describe('its two houses', () => {
  it('play in every state, and answer to every event', () => {
    for (const [land, types] of [[SAIL, ['dip', 'print', 'hoisted']], [CUP, ['china', 'view']]] as [Land, string[]][]) { for (const m of land.score.live!.moods) expect(hear(land.score, m).length).toBeGreaterThan(40); for (const type of types) for (const n of [0, 1, 2, 7, 159]) expect(ask(k => land.effect(k, type, 0, n, 0, 0)), type).toBeGreaterThan(1); expect(land.effect({} as Kit, 'gift', 0, 0, 0, 0)).toBe(false); }
  });
  it('keep the tune back until it is earned', () => {
    const tune = (l: Land, cue: number) => hear(l.score, { cue }).filter(q => q.layer === 'melody' && l.score.levels({ cue } as Mood).melody > 0).length; expect(tune(SAIL, 39)).toBeLessThan(tune(SAIL, 139)); expect(tune(CUP, 2)).toBe(0); expect(tune(CUP, 5)).toBeLessThan(tune(CUP, 17));
  });
});

const HANDS = { tine() {}, hit() {}, air() {}, wind() {}, reed() {} } as unknown as Hands;
/** Replays the recorded run of a place as audio.ts would hear it: its events, then its ear, sixty times a second. `each` is told after every step. */
function listen(id: string, each: (s: State, types: string[], cue: (piece: string) => number, sounds: string[]) => void, passes = 1): void {
  nightPlaces(true); useLevel(levels.findIndex(l => l.id === id)); let land = LANDS_THREE[id]; const run = (JSON.parse(readFileSync(`tests/runs/run-${id}.json`, 'utf8')).inputs as [number, number][]).flatMap(([a, n]) => Array<number>(n).fill(a)), ear = land.ear!(); let given = 0;
  for (let pass = 0; pass < passes; pass++) {
    const s = create(); run.concat(Array(3600).fill(1)).forEach((a, k) => { step(s, { x: a % 3 - 1, jump: a % 6 >= 3, dash: a >= 6 }); const sounds: string[] = []; if (id === 'fathom' && s.events.some(e => e.type === 'fright' || e.type === 'eye')) land = LANDS_THREE.shell; if (id === 'doors' && s.events.some(e => e.type === 'wend-light')) land = LANDS_THREE.wend; for (const e of s.events) ask(q => land.effect(q, e.type, s.t, e.n ?? 0, 0, e.i ?? 0) || nightEffect(q, e.type, s.t, e.n ?? 0, e.i ?? 0));
      if (k % 2) { seaIs(s.noon!.tide?.h ?? 0); ear(s, s.t, s.x, s.y, { sound: kind => { sounds.push(kind as string); ask(q => land.effect(q, kind as string, s.t, 0, 0, 0)); }, hold: () => {}, cue: n => { given = n; } }); } each(s, s.events.map(e => e.type), piece => (OWN_STATE.has(piece) ? 0 : given), sounds); });
  }
}
describe('the encounters follow their own events, whatever the place around them counts', () => {
  it('Mr. Wend plays his tune while he walks round the house', () => {
    let on = false, tune = 0, steps = 0; listen('doors', (_s, types, cue) => { if (types.includes('wend-light')) on = true; if (types.includes('wend-done')) on = false; if (on) { steps++; if (LANDS_THREE.wend.score.levels({ cue: cue('wend') } as Mood).melody > 0) tune++; } });
    expect(steps).toBeGreaterThan(1200); expect(tune / steps).toBeGreaterThan(0.5);
  });
  it('on her shell the lullaby waits for the first note', () => {
    const { score } = LANDS_THREE.shell, say = (cue: number) => JSON.stringify(score.levels({ cue } as Mood)), names = ['one', 'two', 'look', 'lamp', 'wait', 'sing'], of = new Map(names.map((n, i) => [say(10 + i), n])), seen: string[] = []; let on = false, note = false, bars = 0;
    listen('fathom', (_s, types, cue) => { if (types.includes('first-note')) note = true; if (types.includes('fright') || types.includes('eye')) on = true; if (!on) return; if (note && ++bars % 60 === 0) score.play(HANDS, 0, _s.t, { bar: 0, chord: score.dusk[0], step: score.step, cue: cue('shell'), on: score.levels({} as Mood) } as Mood & { on: Levels; chord: Chord; bright: boolean }); const act = of.get(say(cue('shell')))!; if (act === 'sing') expect(note, 'sings before her note').toBe(true); if (seen.at(-1) !== act) seen.push(act); });
    expect(seen).toEqual(names);
  });
});
describe('the sea is heard the way it goes', () => {
  /** The first pitch of its five glass notes: 62 upwards, 81 downwards. */
  const first = (n: number) => { let m = 0; nightEffect(new Proxy({ note: (_: string, x: number) => { m ||= x; } } as unknown as Kit, { get: (o, key) => (o as unknown as Record<string, unknown>)[key as string] ?? (() => {}) }), 'tide', 0, n, 0); return m; };
  it('whatever was heard before, in another place', () => { for (const [h, to, m] of [[-6, -1, 62], [5, -1, 81], [-1, 5, 62], [6, 0, 81]]) { first(99); first(-99); seaIs(h); expect(first(to), `${h} to ${to}`).toBe(m); } });
  it('says it small if the sea is there already', () => { seaIs(3); expect(first(3)).toBe(69); });
});
it('Start over: the ears of the beds and of the pears begin again too', () => {
  for (const id of ['beds', 'pears']) { let t = 9e9, pass = -1; const n: Record<string, number>[] = []; listen(id, (s, _types, _cue, sounds) => { if (s.t < t) { pass++; n.push({}); } t = s.t; for (const k of sounds) n[pass][k] = (n[pass][k] ?? 0) + 1; }, 2); expect(n.length).toBe(2); expect(Object.keys(n[1]).sort()).toEqual(Object.keys(n[0]).sort()); for (const k in n[0]) expect(Math.abs(n[1][k] - n[0][k]), `${id} ${k}`).toBeLessThanOrEqual(Math.max(2, n[0][k] * 0.1)); }
});

/** Nana Fathom's shell: people who climb it, late and in three windows, seeing only what is in their picture; one who understands nothing; and what happens once she has seen him. docs/world3/plan.md 8.3, 9 and 12. */
import { beforeAll, describe, expect, it } from 'vitest';
import { SHELL as SOUND } from '../src/audio-shell';
import { END } from '../src/nana-end';
import { nightPlaces, useHouse } from '../src/level';
import { DT, clone, create, step, type State } from '../src/sim';
import { SHELL } from '../src/sim-shell';
import { A, ROOM, WIDE, X, climb, many, type Window } from './shell-player';

beforeAll(() => { nightPlaces(true); useHouse(ROOM); });
const say = (...a: unknown[]) => process.stderr.write(a.join(' ') + '\n');
const NOTHING = { x: 0, jump: false, dash: false }, windows = Object.keys(WIDE) as Window[];

describe('people on her shell', () => {
  for (const late of [0.25, 0.35, 0.45]) it(`${late} s late, in three windows: all get up, at most one bruise in the middle, nothing unseen`, () => {
    for (const window of windows) { const m = many({ late, window }, 10); say(late, window, JSON.stringify(m)); expect(m.won, window).toBe(10); expect(m.hurts[0] + m.hurts[1], window).toBeLessThanOrEqual(1); expect(m.half, window).toBeLessThan(60); expect(m.unseen, window).toBe(0); }
  }, 240000);
  it('gentle, and very slow', () => { const m = many({ late: 0.6, window: 'phone', gentle: true }, 10); say('gentle', JSON.stringify(m)); expect(m.won).toBe(10); }, 120000);
  it('somebody who knows the way but never minds the swell gets there all the same', () => { const m = many({ late: 0.35, window: 'laptop', head: 'calm' }, 10); say('calm', JSON.stringify(m)); expect(m.won).toBe(10); }, 120000);
  it('somebody who understands nothing', () => { const m = many({ late: 0.35, window: 'laptop', head: 'lost', limit: 400 }, 6); say('lost', JSON.stringify(m)); expect(m.lit).toBeGreaterThanOrEqual(5); }, 240000);
});
/** On her third landing, the sea just there. */
const top = (): State => { const m = climb({ late: 0.25, window: 'laptop', until: s => s.noon!.shell!.lit === 3 }); return m.s; };
describe('she sees him', () => {
  it('two eyes, her lamp by herself, then the morning, the ebb and one note, in this order', () => {
    const s = top(), said: string[] = []; for (let n = 0; n < 120 * 26; n++) { step(s, NOTHING); for (const e of s.events) said.push(e.type + (e.type === 'eye' ? e.n : '')); }
    const row = said.filter(e => /eye|lamp-hers|win|tide$|first-note/.test(e)); expect(row).toEqual(['eye1', 'eye2', 'lamp-hers', 'win', 'tide', 'first-note']); expect(s.noon!.tide!.h).toBeCloseTo(-1.2, 1); expect(Math.abs(s.x - A.goal.x)).toBeLessThan(0.5); expect(s.y).toBeCloseTo(A.goal.y, 1);
  });
  it('wherever he is by then, and whatever he presses, he ends up between her eyes', () => {
    const from = top(); for (const x of [-4, 2, 8, 14, 18.5, 26]) for (const keys of [NOTHING, { x: 1, jump: true, dash: false }, { x: -1, jump: false, dash: true }]) { const s = clone(from); Object.assign(s, { x: X + x, y: x < 0 ? 13 : 14.4, vx: 0, vy: 0, grounded: false, wet: true }); let n = 0; for (; n < 120 * 30 && !s.won; n++) step(s, keys); expect(s.won, `from ${x}`).toBe(true); }
  });
  it('watched again from the board it begins where the camera takes over', () => { const s = create(); Object.assign(s, { x: A.goal.x, y: A.goal.y, won: true }); step(s, NOTHING); expect(s.noon!.shell!.done).toBeGreaterThan(END.from - 0.1); });
  it('nothing in the ending comes before the camera is there to see it', () => { expect(END.from).toBeLessThan(END.bump); expect(END.bump).toBeLessThan(SHELL.horn); expect(END.church).toBeLessThan(END.near); expect(END.over - END.from).toBeLessThan(18); });
});
describe('washed off', () => { it('from every place at every height of the sea there is a way on', () => {
  for (const lit of [0, 1, 2]) for (const x of [-6, 1, 7, 12, 18, 25]) { const at = climb({ late: 0.25, window: 'laptop', until: s => s.noon!.shell!.lit === lit && s.noon!.shell!.t === 0 && s.x > X }).s, s = clone(at); Object.assign(s, { x: X + x, y: Math.max(0, s.noon!.tide!.h - 1), vx: 0, vy: 0, grounded: false }); const m = climb({ late: 0.35, window: 'laptop', from: s, limit: 60, until: q => q.noon!.shell!.lit > lit }); expect(m.s.noon!.shell!.lit, `lit ${lit}, x ${x}`).toBeGreaterThan(lit); }
}, 120000); });
describe('the lullaby', () => { it('begins at its beginning once, and only after her horn', () => {
  const heard: number[] = [], hands = { tine(l: string, _p: number, name: string, m: number) { if (l === 'melody' && name === 'kalimba') heard.push(m); }, hit() {}, air() {}, wind() {}, reed() {} }, kit = new Proxy({ grid: (t: number) => t }, { get: (o, k) => (k in o ? (o as never)[k] : () => 0) });
  let bar = 0, t = 0; const S = SOUND.score, bars = (n: number) => { heard.length = 0; for (let i = 0; i < n; i++, bar = (bar + 1) % 16) { const p = { bar, pass: 0, progress: 0, dawn: 0, heat: 0, side: 0, slow: 0 }, c = S.harmony!(p)[bar]; for (let s = 0; s < 6; s++, t += 0.3) S.play(hands as never, s, t, { ...p, chord: c, bright: false, step: 0.3, on: S.levels(p) }); } return heard.slice(); };
  SOUND.effect(kit as never, 'fright', t, 1, 0, 0); expect(bars(1)).toEqual([74, 78]); SOUND.effect(kit as never, 'eye', t, 1, 0, 0); expect(bars(4)).toEqual([]); SOUND.effect(kit as never, 'first-note', t, 0, 0, 0); expect(bars(2)).toEqual([]); expect(bars(3)).toEqual([69, 74, 78, 76, 74, 71, 76, 79]);
}); });
void DT;

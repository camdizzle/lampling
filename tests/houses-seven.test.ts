import { afterEach, describe, expect, it, vi } from 'vitest';
import { SEVEN as WEB } from '../src/boards/seven/web';
import { forgetGifts } from '../src/gifts';
import { HOUSES } from '../src/houses';
import { useHouse } from '../src/level';
import { houseRoom } from '../src/levels/houses';
import { PRACTICE_KEYS, STANDS } from '../src/levels/houses-seven';
import { loadSave } from '../src/save';
import { clone, create, step, type GameEvent, type Input, type State } from '../src/sim';
import { DOOR } from '../src/sim-house-kit';
import { PRACTICE, TANGLE, TANGLE_END, TANGLE_TOP, tanglePath, tangleRound } from '../src/sim-music';
import { PEOPLE, type Who } from './house-players';
import { ROOMS_SEVEN as ROOMS, visitor } from './house-players-seven';

const no: Input = { x: 0, jump: false, dash: false }, left: Input = { x: -1, jump: false, dash: false };
const enter = (house: string) => { useHouse(houseRoom(house)!); return create(); };
const run = (s: State, sec: number, f: (s: State, n: number) => Input = () => no) => { const seen: GameEvent[] = []; for (let n = 0; n < sec * 120; n++) { step(s, f(s, n)); seen.push(...s.events.map(e => ({ ...e }))); } return seen; };
const until = (s: State, f: (s: State) => Input, limit = 240) => { const seen: GameEvent[] = []; for (let n = 0; n < limit * 120; n++) { step(s, f(s)); seen.push(...s.events.map(e => ({ ...e }))); if (s.house!.gift) return { t: n / 120, seen }; } return { t: 999, seen }; };
const drop = (s: State, [a, b, y]: readonly [number, number, number]) => Object.assign(s, { x: (a + b) / 2, y: y + 0.5, vx: 0, vy: -1, grounded: false });

describe('the rooms of World 7', () => {
  it('stand behind the two house stops of the board, under the same names', () => { const all = WEB.nodes.filter(n => n.kind === 'house'); expect(all.map(n => n.house).sort()).toEqual(['practice', 'tangle']); for (const n of all) expect(houseRoom(n.house)!.name).toBe(n.name); });
  it('hold nothing that hurts, no lamp posts and no Old Flames', () => { for (const h of ROOMS) { const l = houseRoom(h)!; for (const k of ['spawns', 'thorns', 'posts', 'relics', 'blooms', 'motes', 'waters'] as const) expect(l[k], k).toHaveLength(0); expect(l.boss).toBeUndefined(); } });
  it('the door lets him go at any time, but not by brushing past it', () => { for (const h of ROOMS) { const s = enter(h); expect(run(s, 0.3 + DOOR.shy * 0.6, () => left).some(e => e.type === 'leave')).toBe(false); expect(run(s, 2, () => left).filter(e => e.type === 'leave')).toHaveLength(1); expect(s.house!.gift).toBe(0); } });
  it('a copy goes its own way', () => { for (const h of ROOMS) { const s = enter(h), v = visitor('steady', 3, h); run(s, 0.5, v); const c = clone(s), was = JSON.stringify(s.house); run(c, 5, v); expect(JSON.stringify(s.house)).toBe(was); expect(JSON.stringify(c.house)).not.toBe(was); } });
});
describe('everybody gets the gift', () => {
  it.each(ROOMS.flatMap(h => (Object.keys(PEOPLE) as Who[]).map(w => [h, w] as const)))('%s: %s', (h, who) => {
    const t = Array.from({ length: 10 }, (_, i) => { const s = enter(h), v = until(s, visitor(who, i * 77 + 5, h)); expect(s.hp).toBe(3); return v.t; }).sort((a, b) => a - b); console.log(h, who, t.map(v => v.toFixed(0)).join(' '));
    expect(t[0]).toBeGreaterThan(3); expect(t[5]).toBeLessThan(who === 'aimless' ? 150 : 60); expect(t[9]).toBeLessThan(240);
  });
});
describe('A, the Tangle Room', () => {
  const pick = (s: State, i: number) => { drop(s, STANDS[i]); return run(s, 0.3); }, right = (s: State) => { const [to, at] = tangleRound(s.house!.tangle!.round); return to[at]; };
  it('no two lights take the same way, whichever visit it is', () => { for (const turn of [0, 1, 2]) { useHouse(houseRoom('tangle', turn)!); for (const n of [0, 1, 2]) { const [to, at] = tangleRound(n); expect(to.slice().sort()).toEqual([0, 1, 2]); expect(at).toBeGreaterThanOrEqual(0); } } });
  it('every pipe begins under its mouth and ends over a stand', () => { for (const n of [0, 1, 2]) for (const a of [0, 1, 2]) for (const b of [0, 1, 2]) { const mid = (i: number) => (STANDS[i][0] + STANDS[i][1]) / 2, p = tanglePath(a, b, n, 0), q = tanglePath(a, b, n, 1); expect([p[0], p[1]]).toEqual([expect.closeTo(mid(a), 3), expect.closeTo(TANGLE_TOP, 3)]); expect([q[0], q[1]]).toEqual([expect.closeTo(mid(b), 3), expect.closeTo(TANGLE_END, 3)]); } });
  it('three right ones are the gift; a wrong one is played again and costs nothing', () => {
    const s = enter('tangle'), wrong = (right(s) + 1) % 3; expect(pick(s, wrong).filter(e => e.type === 'tangle-go')).toHaveLength(1); expect(run(s, TANGLE.run + 0.2).filter(e => e.type === 'tangle-out').map(e => e.n)).toEqual([0]); run(s, TANGLE.look); expect([s.house!.tangle!.mode, s.house!.tangle!.round, s.hp]).toEqual(['ask', 0, 3]);
    for (let n = 0; n < 3; n++) { pick(s, right(s)); expect(run(s, TANGLE.run + 0.2).filter(e => e.type === 'tangle-out').map(e => e.n)).toEqual([1]); run(s, TANGLE.look); } expect(run(s, 3).filter(e => e.type === 'gift').length + s.house!.gift).toBeGreaterThan(0);
  });
  it('standing there is not choosing: it needs a landing', () => { const s = enter('tangle'); pick(s, (right(s) + 1) % 3); run(s, TANGLE.run + TANGLE.look + 0.4); expect(run(s, 3).some(e => e.type === 'tangle-go')).toBe(false); });
});
describe('B, the Practice Room', () => {
  const play = (s: State, i: number) => { drop(s, PRACTICE_KEYS[i]); return run(s, 0.4); };
  it('plays back whatever he has played, in his order, and that is the gift', () => { const s = enter('practice'), tune = [0, 2, 4, 1]; for (const i of tune) expect(play(s, i).filter(e => e.type === 'practice-note').map(e => [e.i, e.n])).toEqual([[i, 1]]); const back = run(s, PRACTICE.wait + PRACTICE.beat * 6 + 1); expect(back.filter(e => e.type === 'practice-note').map(e => [e.i, e.n])).toEqual(tune.map(i => [i, 0])); expect(back.filter(e => e.type === 'gift')).toHaveLength(1); });
  it('a few notes are not a tune yet', () => { const s = enter('practice'); for (const i of [0, 1, 2].slice(0, PRACTICE.least - 1)) play(s, i); expect(run(s, 6).some(e => e.type === 'practice-note')).toBe(false); });
  it('remembers the last eight', () => { const s = enter('practice'); for (let n = 0; n < 11; n++) play(s, n % 5); expect(s.house!.practice!.notes).toEqual([3, 4, 0, 1, 2, 3, 4, 0]); });
});
describe('what they give', () => {
  const kept = new Map<string, string>(), storage = { getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => void kept.set(k, v), removeItem: (k: string) => void kept.delete(k) };
  afterEach(() => { kept.clear(); forgetGifts(); vi.unstubAllGlobals(); });
  it('the visit is kept, and is news only once', () => { vi.stubGlobal('localStorage', storage); for (const h of ['tangle', 'practice'] as const) { const stop = WEB.kept(WEB.nodes.find(n => n.house === h)!.id); expect(HOUSES[h].give(loadSave(), stop, 0).first).toBe(true); expect(HOUSES[h].give(loadSave(), stop, 0).first).toBe(false); } });
});

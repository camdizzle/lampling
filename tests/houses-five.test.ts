import { afterEach, describe, expect, it, vi } from 'vitest';
import { FIVE as WEB } from '../src/boards/five/web';
import { forgetGifts } from '../src/gifts';
import { HOUSES } from '../src/houses';
import { useHouse } from '../src/level';
import { houseRoom } from '../src/levels/houses';
import { BASKETS_AT, TREADLES_AT } from '../src/levels/houses-five';
import { loadSave } from '../src/save';
import { clone, create, step, type GameEvent, type Input, type State } from '../src/sim';
import { DOOR } from '../src/sim-house-kit';
import { ODD, pace, shown } from '../src/sim-lost';
import { PEOPLE, type Who } from './house-players';
import { ROOMS_FIVE as ROOMS, visitor } from './house-players-five';

const no: Input = { x: 0, jump: false, dash: false }, left: Input = { x: -1, jump: false, dash: false };
const enter = (house: string) => { useHouse(houseRoom(house)!); return create(); };
const run = (s: State, sec: number, f: (s: State, n: number) => Input = () => no) => { const seen: GameEvent[] = []; for (let n = 0; n < sec * 120; n++) { step(s, f(s, n)); seen.push(...s.events.map(e => ({ ...e }))); } return seen; };
const until = (s: State, f: (s: State) => Input, limit = 240) => { const seen: GameEvent[] = []; for (let n = 0; n < limit * 120; n++) { step(s, f(s)); seen.push(...s.events.map(e => ({ ...e }))); if (s.house!.gift) return { t: n / 120, seen }; } return { t: 999, seen }; };
const drop = (s: State, [a, b, y]: readonly [number, number, number]) => Object.assign(s, { x: (a + b) / 2, y: y + 0.5, vx: 0, vy: -1, grounded: false });

describe('the rooms of World 5', () => {
  it('stand behind the two house stops of the board, under the same names', () => { const all = WEB.nodes.filter(n => n.kind === 'house'); expect(all.map(n => n.house).sort()).toEqual(['lost', 'odd']); for (const n of all) expect(houseRoom(n.house)!.name).toBe(n.name); });
  it('hold nothing that hurts, no lamp posts and no Old Flames', () => { for (const h of ROOMS) { const l = houseRoom(h)!; for (const k of ['spawns', 'thorns', 'posts', 'relics', 'blooms', 'motes', 'waters'] as const) expect(l[k], k).toHaveLength(0); expect(l.boss).toBeUndefined(); } });
  it('the door lets him go at any time, but not by brushing past it', () => { for (const h of ROOMS) { const s = enter(h); expect(run(s, 0.3 + DOOR.shy * 0.6, () => left).some(e => e.type === 'leave')).toBe(false); expect(run(s, 2, () => left).filter(e => e.type === 'leave')).toHaveLength(1); expect(s.house!.gift).toBe(0); } });
  it('a copy goes its own way', () => { for (const h of ROOMS) { const s = enter(h), v = visitor('steady', 3, h); run(s, 0.5, v); const c = clone(s), was = JSON.stringify(s.house); run(c, 5, v); expect(JSON.stringify(s.house)).toBe(was); expect(JSON.stringify(c.house)).not.toBe(was); } });
});
describe('everybody gets the gift', () => {
  it.each(ROOMS.flatMap(h => (Object.keys(PEOPLE) as Who[]).map(w => [h, w] as const)))('%s: %s', (h, who) => {
    const t = Array.from({ length: 10 }, (_, i) => { const s = enter(h), v = until(s, visitor(who, i * 77 + 5, h)); expect(s.hp).toBe(3); return v.t; }).sort((a, b) => a - b); console.log(h, who, t.map(v => v.toFixed(0)).join(' '));
    expect(t[0]).toBeGreaterThan(3); expect(t[5]).toBeLessThan(who === 'aimless' ? 150 : who === 'child' ? 75 : 60); expect(t[9]).toBeLessThan(240);
  });
});
describe('A, Lost Property', () => {
  it('one basket opens, whichever he stands on, and the others stay shut', () => { for (const i of [0, 1, 2]) { const s = enter('lost'); drop(s, BASKETS_AT[i]); const seen = run(s, 1); expect(seen.filter(e => e.type === 'open').map(e => e.i)).toEqual([i]); drop(s, BASKETS_AT[(i + 1) % 3]); const more = run(s, 4); expect(more.some(e => e.type === 'open')).toBe(false); expect(more.filter(e => e.type === 'gift')).toHaveLength(1); expect(s.house!.lost!.pick).toBe(i); } });
});
describe('B, the Odd Drawer', () => {
  const stop = (s: State, i: number, k: number) => { const q = s.house!.odd!; q.turn[i] = k + 0.2; drop(s, TREADLES_AT[i]); const seen: GameEvent[] = []; for (let n = 0; n < 60 && q.at[i] < 0; n++) { q.turn[i] = k + 0.2; step(s, no); seen.push(...s.events.map(e => ({ ...e }))); } return seen; };
  it('three parts of one picture are a match', () => { for (const k of [0, 1, 2]) { const s = enter('odd'), seen = [0, 1, 2].flatMap(i => stop(s, i, k)); expect(seen.filter(e => e.type === 'reel').map(e => [e.i, e.n])).toEqual([[0, k], [1, k], [2, k]]); expect(seen.filter(e => e.type === 'match')).toHaveLength(1); expect(run(s, 4).filter(e => e.type === 'gift')).toHaveLength(1); } });
  it('any others set off again, slower, and after a few times it comes right by itself', () => {
    const s = enter('odd'), q = s.house!.odd!; for (let m = 0; m < ODD.mercy; m++) { const was = pace(0, q.missed); [0, 1, 2].forEach(i => stop(s, i, i)); expect(q.done).toBe(0); expect(run(s, ODD.wait + 0.3).filter(e => e.type === 'again')).toHaveLength(1); expect(q.at).toEqual([-1, -1, -1]); expect(pace(0, q.missed)).toBeGreaterThan(was); }
    [0, 1, 2].forEach(i => stop(s, i, i)); expect(q.done).toBeGreaterThan(0);
  });
  it('walking on to a treadle or standing there does nothing twice', () => { const s = enter('odd'); stop(s, 0, 1); expect(run(s, 3).filter(e => e.type === 'reel')).toHaveLength(0); });
  it('a drum rests on each picture and never turns back', () => { let last = 0; for (let t = 0; t < 6; t += 0.01) { const v = shown(t); expect(v).toBeGreaterThanOrEqual(last - 1e-9); last = v; } expect(shown(2.3)).toBe(2); });
});
describe('what they give', () => {
  const kept = new Map<string, string>(), storage = { getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => void kept.set(k, v), removeItem: (k: string) => void kept.delete(k) };
  afterEach(() => { kept.clear(); forgetGifts(); vi.unstubAllGlobals(); });
  it('the visit is kept, and is news only once', () => { vi.stubGlobal('localStorage', storage); for (const h of ['lost', 'odd'] as const) { const stop = WEB.kept(WEB.nodes.find(n => n.house === h)!.id); expect(HOUSES[h].give(loadSave(), stop, 0).first).toBe(true); expect(HOUSES[h].give(loadSave(), stop, 0).first).toBe(false); } });
  it('each basket has something of its own to say', () => { vi.stubGlobal('localStorage', storage); const said = [0, 1, 2].map(i => { const s = enter('lost'); drop(s, BASKETS_AT[i]); run(s, 1); return HOUSES.lost.give(loadSave(), 'x', 0, s.house).says; }); expect(new Set(said).size).toBe(3); });
});

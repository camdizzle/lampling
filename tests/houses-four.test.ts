import { afterEach, describe, expect, it, vi } from 'vitest';
import { FOUR as WEB } from '../src/boards/four/web';
import { forgetGifts } from '../src/gifts';
import { HOUSES } from '../src/houses';
import { useHouse } from '../src/level';
import { houseRoom } from '../src/levels/houses';
import { DRAWERS_AT, POST_AT } from '../src/levels/houses-four';
import { loadSave } from '../src/save';
import { clone, create, step, type GameEvent, type Input, type State } from '../src/sim';
import { DOOR } from '../src/sim-house-kit';
import { PEOPLE, type Who } from './house-players';
import { ROOMS_FOUR as ROOMS, visitor } from './house-players-four';

const no: Input = { x: 0, jump: false, dash: false }, left: Input = { x: -1, jump: false, dash: false };
const enter = (house: string) => { useHouse(houseRoom(house)!); return create(); };
const run = (s: State, sec: number, f: (s: State, n: number) => Input = () => no) => { const seen: GameEvent[] = []; for (let n = 0; n < sec * 120; n++) { step(s, f(s, n)); seen.push(...s.events.map(e => ({ ...e }))); } return seen; };
const until = (s: State, f: (s: State) => Input, limit = 240) => { const seen: GameEvent[] = []; for (let n = 0; n < limit * 120; n++) { step(s, f(s)); seen.push(...s.events.map(e => ({ ...e }))); if (s.house!.gift) return { t: n / 120, seen }; } return { t: 999, seen }; };

describe('the rooms of World 4', () => {
  it('stand behind the two house stops of the board, under the same names', () => { const all = WEB.nodes.filter(n => n.kind === 'house'); expect(all.map(n => n.house).sort()).toEqual(['drawers', 'post']); for (const n of all) { expect(houseRoom(n.house)!.name).toBe(n.name); expect(houseRoom(n.house)!.line).toBe(n.line); } });
  it('hold nothing that hurts, no lamp posts and no Old Flames', () => { for (const h of ROOMS) { const l = houseRoom(h)!; for (const k of ['spawns', 'thorns', 'posts', 'relics', 'blooms', 'motes', 'waters'] as const) expect(l[k], k).toHaveLength(0); expect(l.boss).toBeUndefined(); } });
  it('the door lets him go at any time, but not by brushing past it', () => { for (const h of ROOMS) { const s = enter(h); expect(run(s, 0.3 + DOOR.shy * 0.6, () => left).some(e => e.type === 'leave')).toBe(false); expect(run(s, 2, () => left).filter(e => e.type === 'leave')).toHaveLength(1); expect(s.house!.gift).toBe(0); } });
  it('a copy goes its own way', () => { for (const h of ROOMS) { const s = enter(h), v = visitor('steady', 3, h); run(s, 6, v); const c = clone(s), was = JSON.stringify(s.house); run(c, 14, v); expect(JSON.stringify(s.house)).toBe(was); expect(JSON.stringify(c.house)).not.toBe(was); } });
});
describe('everybody gets the gift', () => {
  it.each(ROOMS.flatMap(h => (Object.keys(PEOPLE) as Who[]).map(w => [h, w] as const)))('%s: %s', (h, who) => {
    const t = Array.from({ length: 10 }, (_, i) => { const s = enter(h), v = until(s, visitor(who, i * 77 + 5, h)); expect(s.hp).toBe(3); return v.t; }).sort((a, b) => a - b); console.log(h, who, t.map(v => v.toFixed(0)).join(' '));
    expect(t[0]).toBeGreaterThan(9); expect(t[5]).toBeLessThan(who === 'aimless' ? 150 : 60); expect(t[9]).toBeLessThan(240);
  });
});
describe('A, the Doorpost', () => {
  it('seven lines light up in order, then his own, then the gift', () => { const s = enter('post'), { seen } = until(s, visitor('steady', 5, 'post')); expect(seen.filter(e => e.type === 'mark').map(e => e.n)).toEqual([1, 2, 3, 4, 5, 6, 7]); const at = (k: string) => seen.findIndex(e => e.type === k); expect(at('measured')).toBeGreaterThan(seen.map(e => e.type).lastIndexOf('mark')); expect(at('gift')).toBeGreaterThan(at('measured')); expect(seen.filter(e => e.type === 'measured')).toHaveLength(1); });
  it('a peg he skips counts as well', () => { const s = enter('post'); Object.assign(s, { x: 9.4, y: POST_AT[2][2], vy: 0, grounded: true }); const seen = run(s, 1); expect(seen.filter(e => e.type === 'mark').map(e => e.n)).toEqual([1, 2, 3]); });
  it('whoever stays up there is written down all the same', () => { const s = enter('post'); Object.assign(s, { x: 9.4, y: POST_AT[6][2], vy: 0, grounded: true }); const seen = run(s, 24); expect(seen.filter(e => e.type === 'gift')).toHaveLength(1); expect(s.y).toBeGreaterThan(9); });
  it('standing at its foot before the climb writes nothing', () => { const s = enter('post'); Object.assign(s, { x: 7 }); expect(run(s, 8).filter(e => e.type !== 'land')).toHaveLength(0); });
});
describe('B, the Seed Drawers', () => {
  it('any order will do, and each comes up once', () => { for (const order of [[0, 1, 2, 3, 4, 5, 6], [6, 2, 5, 0, 3, 1, 4]]) { const s = enter('drawers'), seen: GameEvent[] = []; for (const i of [...order, order[0]]) { Object.assign(s, { x: (DRAWERS_AT[i][0] + DRAWERS_AT[i][1]) / 2, y: DRAWERS_AT[i][2], vx: 0, vy: 0, grounded: true }); seen.push(...run(s, 0.4)); } const up = seen.filter(e => e.type === 'drawer'); expect(up.map(e => e.i)).toEqual(order); expect(up.map(e => e.n)).toEqual([1, 2, 3, 4, 5, 6, 7]); expect(s.house!.drawers!.last).toBe(order[6]); expect(run(s, 4).filter(e => e.type === 'gift')).toHaveLength(1); } });
});
describe('what they give', () => {
  const kept = new Map<string, string>(), storage = { getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => void kept.set(k, v), removeItem: (k: string) => void kept.delete(k) };
  afterEach(() => { kept.clear(); forgetGifts(); vi.unstubAllGlobals(); });
  it('the visit is kept, and is news only once', () => { vi.stubGlobal('localStorage', storage); for (const h of ['post', 'drawers'] as const) { const stop = WEB.kept(WEB.nodes.find(n => n.house === h)!.id); expect(HOUSES[h].give(loadSave(), stop, 0).first).toBe(true); expect(HOUSES[h].give(loadSave(), stop, 0).first).toBe(false); } });
});

import { afterEach, describe, expect, it, vi } from 'vitest';
import { SIX as WEB } from '../src/boards/six/web';
import { forgetGifts } from '../src/gifts';
import { HOUSES } from '../src/houses';
import { useHouse } from '../src/level';
import { houseRoom } from '../src/levels/houses';
import { BELLOWS, GLOBES_AT } from '../src/levels/houses-six';
import { loadSave } from '../src/save';
import { clone, create, step, type GameEvent, type Input, type State } from '../src/sim';
import { DOOR } from '../src/sim-house-kit';
import { GLOBE, WARM } from '../src/sim-warm';
import { PEOPLE, type Who } from './house-players';
import { ROOMS_SIX as ROOMS, visitor } from './house-players-six';

const no: Input = { x: 0, jump: false, dash: false }, left: Input = { x: -1, jump: false, dash: false };
const enter = (house: string) => { useHouse(houseRoom(house)!); return create(); };
const run = (s: State, sec: number, f: (s: State, n: number) => Input = () => no) => { const seen: GameEvent[] = []; for (let n = 0; n < sec * 120; n++) { step(s, f(s, n)); seen.push(...s.events.map(e => ({ ...e }))); } return seen; };
const until = (s: State, f: (s: State) => Input, limit = 240) => { const seen: GameEvent[] = []; for (let n = 0; n < limit * 120; n++) { step(s, f(s)); seen.push(...s.events.map(e => ({ ...e }))); if (s.house!.gift) return { t: n / 120, seen }; } return { t: 999, seen }; };
const drop = (s: State, [a, b, y]: readonly [number, number, number]) => Object.assign(s, { x: (a + b) / 2, y: y + 0.5, vx: 0, vy: -1, grounded: false });

describe('the rooms of World 6', () => {
  it('stand behind the two house stops of the board, under the same names', () => { const all = WEB.nodes.filter(n => n.kind === 'house'); expect(all.map(n => n.house).sort()).toEqual(['globes', 'stove']); for (const n of all) expect(houseRoom(n.house)!.name).toBe(n.name); });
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
describe('A, the Warm Kitchen', () => {
  const land = (s: State) => { drop(s, BELLOWS); return run(s, 0.4); };
  it('every landing makes the fire bigger, and the last one makes soup', () => { const s = enter('stove'); for (let n = 1; n < WARM.puffs; n++) expect(land(s).filter(e => e.type === 'puff').map(e => e.n)).toEqual([n]); expect(land(s).filter(e => e.type === 'soup')).toHaveLength(1); expect(run(s, 4).filter(e => e.type === 'gift')).toHaveLength(1); expect(land(s).filter(e => e.type === 'puff')).toHaveLength(0); });
  it('left alone it sinks, but never further than one landing', () => { const s = enter('stove'); land(s); land(s); land(s); const high = s.house!.stove!.fire; run(s, 60); expect(s.house!.stove!.fire).toBeLessThan(high); expect(s.house!.stove!.fire).toBeGreaterThan(2); expect(land(s).filter(e => e.type === 'puff').map(e => e.n)).toEqual([4]); });
  it('walking on to it or standing there does nothing', () => { const s = enter('stove'); land(s); expect(run(s, 3, (_, n) => ({ ...no, x: n % 40 < 20 ? 1 : -1 })).filter(e => e.type === 'puff')).toHaveLength(0); });
});
describe('B, the Globe Maker', () => {
  const at = (s: State, i: number) => { drop(s, GLOBES_AT[i]); return run(s, 0.3); };
  it('each order holds three pairs, and the first visit begins with the first order', () => { for (const o of GLOBE.orders) expect(o.slice().sort()).toEqual([0, 0, 1, 1, 2, 2]); expect(enter('globes').house!.globes!.inside).toEqual(GLOBE.orders[0]); });
  it('two that are alike stay clear; three pairs are the gift', () => { const s = enter('globes'), q = s.house!.globes!, seen = [0, 1, 2].flatMap(k => q.inside.flatMap((v, i) => (v === k ? at(s, i) : []))); expect(seen.filter(e => e.type === 'pair').map(e => e.n)).toEqual([1, 2, 3]); expect(q.kept.every(Boolean)).toBe(true); expect(run(s, 4).filter(e => e.type === 'gift')).toHaveLength(1); });
  it('two that differ cloud over again, and until then a third says nothing', () => { const s = enter('globes'), q = s.house!.globes!; at(s, 0); at(s, 1); expect(at(s, 2).some(e => e.type === 'globe')).toBe(false); expect(run(s, GLOBE.look).filter(e => e.type === 'cloud')).toHaveLength(1); expect(q.clear.every(c => c < 0)).toBe(true); expect(q.pairs).toBe(0); });
  it('landing twice beside the same one does not turn it back', () => { const s = enter('globes'); at(s, 3); expect(at(s, 3).some(e => e.type === 'globe')).toBe(false); expect(s.house!.globes!.open).toEqual([3]); });
});
describe('what they give', () => {
  const kept = new Map<string, string>(), storage = { getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => void kept.set(k, v), removeItem: (k: string) => void kept.delete(k) };
  afterEach(() => { kept.clear(); forgetGifts(); vi.unstubAllGlobals(); });
  it('the visit is kept, and is news only once', () => { vi.stubGlobal('localStorage', storage); for (const h of ['stove', 'globes'] as const) { const stop = WEB.kept(WEB.nodes.find(n => n.house === h)!.id); expect(HOUSES[h].give(loadSave(), stop, 0).first).toBe(true); expect(HOUSES[h].give(loadSave(), stop, 0).first).toBe(false); } });
});

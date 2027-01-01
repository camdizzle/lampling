import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ALL, FACES, TABLE, addPoints, flip, lay, readTable, type Face } from '../src/cards';
import { ROOM, loadKits, mine, startAgain, storeKits, type Pack } from '../src/kit';
import { PALE, foesOn, visitor, walkOn } from '../src/foes';
import { webOf } from '../src/boards/webs';
import { called } from '../src/levels/house-chest';
import { level, levels, nightPlaces, tallPlaces, airyPlaces, coldPlaces, pipedPlaces, duskPlaces, useHouse, worldOf } from '../src/level';
import { PICTURES, worth } from '../src/sim-trove';
import { DT, create, step } from '../src/sim';

const box = new Map<string, string>(); vi.stubGlobal('localStorage', { getItem: (k: string) => box.get(k) ?? null, setItem: (k: string, v: string) => void box.set(k, v), removeItem: (k: string) => void box.delete(k) });
beforeEach(() => box.clear());
for (const places of [nightPlaces, tallPlaces, airyPlaces, coldPlaces, pipedPlaces, duskPlaces]) places(true);
const fresh = (more: Partial<Pack> = {}): Pack => Object.assign(mine(loadKits()), { tables: 1 }, more);
const pairOf = (deck: string, from = 0) => { for (let i = from; i < deck.length; i++) { const j = deck.indexOf(deck[i], i + 1); if (j > i) return [i, j]; } throw new Error('none'); };

describe('the table', () => {
  it('is laid for every 80,000 points, and only for points he has not had before', () => {
    const p = fresh({ tables: 0 }); addPoints(p, 79999); expect(p.tables).toBe(0); addPoints(p, 80000); expect(p.tables).toBe(1); addPoints(p, 80010); addPoints(p, 500); expect(p).toMatchObject({ tables: 1, score: 80010 }); addPoints(p, 250000); expect(p.tables).toBe(3);
  });
  it('gives pairs, and is cleared after the second miss but keeps what lies on it', () => {
    const p = fresh({ table: lay(() => 0.3) }), deck = p.table!.deck, [a, b] = pairOf(deck), face = deck[a] as Face; expect(flip(p, a)).toEqual({ face }); expect(flip(p, a)).toBeNull(); expect(flip(p, b)).toMatchObject({ pair: true, other: a });
    const c = [...deck].findIndex((_, i) => i !== a && i !== b), d = [...deck].findIndex((f, i) => i !== a && i !== b && f !== deck[c]); expect(flip(p, a)).toBeNull();
    flip(p, c); expect(flip(p, d)).toMatchObject({ pair: false }); expect(p.tables).toBe(1); flip(p, c); expect(flip(p, d)).toMatchObject({ pair: false, over: 'missed' }); expect(p.tables).toBe(0); expect(flip(p, c)).toBeNull(); expect(p.table).toMatchObject({ deck, open: (1 << a) | (1 << b), misses: 0 });
  });
  it('played without a miss gives all of it, and a full pocket loses nothing else', () => {
    for (const full of [false, true]) { const p = fresh({ wicks: 4, purse: 75, pocket: full ? Array(ROOM).fill('kite') : [] }); flip(p, 0); const deck = p.table!.deck; const order: number[] = [0]; const left = new Set([...deck].map((_, i) => i)); left.delete(0); while (left.size) { const last = order.length % 2 ? order[order.length - 1] : -1, i = [...left].find(j => last < 0 || deck[j] === deck[last])!; order.push(i); left.delete(i); } let last: ReturnType<typeof flip> = null; for (const i of order.slice(1)) last = flip(p, i);
      expect(last).toMatchObject({ over: 'cleared' }); expect(p).toMatchObject({ table: null, tables: 0, wicks: 6, purse: 5 }); expect(p.pocket).toHaveLength(full ? ROOM : 6); }
  });
  it('is kept in the save, and rubbish is not believed', () => {
    const k = loadKits(), p = mine(k); Object.assign(p, { tables: 2, score: 161000, cards: ['moth', 'star'] }); flip(p, 3); k.foes.one = [{ at: 'x', prize: 'wind', naps: 0, gift: 'pale' }]; storeKits(k); expect(loadKits()).toEqual(k);
    for (const bad of [5, {}, { deck: 'ssss' }, { deck: 'x'.repeat(18) }]) expect(readTable(bad)).toBeNull(); const t = lay(); expect(readTable({ ...t, open: ALL, pick: 99, misses: 7 })).toEqual(t); expect(Object.keys(FACES)).toHaveLength(6); expect(TABLE.misses).toBe(2);
  });
  it('a new start takes the points, not the table or the pictures', () => { const k = loadKits(), p = mine(k); Object.assign(p, { tables: 1, score: 90000, cards: ['moth'] }); startAgain(k); expect(p).toMatchObject({ tables: 1, score: 0, cards: ['moth'] }); });
  it('three pictures are always worth something, alike more, stars most', () => { const [a, b, c] = PICTURES; expect(worth([a, b, c])).toBeGreaterThan(0); expect(worth([a, a, a])).toBeGreaterThan(worth([a, b, c])); expect(worth([c, c, c])).toBeGreaterThan(worth([a, a, a])); });
});
describe('visitors', () => {
  it('the Pale House comes for nine motes in ten, once in each world', () => PALE.forEach((id, w) => {
    expect(worldOf(levels.findIndex(l => l.id === id)), id).toBe(w); const k = loadKits(), web = webOf(w)!, at = web.stopOf(id); k.foes[web.id] = [];
    expect(visitor(k, web, w, at, id, 8, 10, 0)).toBeNull(); expect(visitor(k, web, w, at, 'other', 10, 10, 0)).toBeNull(); expect(visitor(k, web, w, at, id, 9, 10, 0)).toMatchObject({ gift: 'pale', at }); expect(visitor(k, web, w, at, id, 10, 10, 0)).toBeNull();
    walkOn(foesOn(k, web, w), web, { done: new Set(), walked: new Set() } as never, 'x', () => 0); expect(k.foes[web.id][0].at).toBe(at); k.foes[web.id].length = 0; expect(visitor(k, web, w, at, id, 10, 10, 0)).toBeNull();
  }));
  it('the Mote Barge comes for a purse of a multiple of eleven', () => { const k = loadKits(), web = webOf(0)!, at = web.stopOf('downs'); k.foes[web.id] = []; for (const n of [0, 10, 12]) expect(visitor(k, web, 0, at, 'downs', 0, 9, n)).toBeNull(); expect(visitor(k, web, 0, at, 'downs', 0, 9, 44)).toMatchObject({ gift: 'barge' }); k.foes[web.id].length = 0; expect(visitor(k, web, 0, at, 'downs', 0, 9, 44)).toBeNull(); });
  it('in the Pale House nobody is home, and its chest gives the prize', () => {
    useHouse(called('pale', 'wind')); const s = create(false, { shade: null, wicks: 4, purse: 0 }); expect(s.house!.chest!.guards).toHaveLength(0); expect(level.prize).toBe('wind'); const seen: string[] = []; for (let i = 0; i < 14 / DT && !seen.includes('leave'); i++) { const d = 12.5 - s.x; step(s, { x: Math.abs(d) < 0.25 ? 0 : Math.sign(d), jump: false, dash: false, act: i % 40 < 4 }); seen.push(...s.events.map(e => e.type)); } expect(seen).toContain('prize'); expect(seen).toContain('leave');
    s.x = 6; s.y = 4.4; step(s, { x: 0, jump: false, dash: false }); expect(s.motes.some(Boolean)).toBe(true); expect(s.kit!.purse).toBeGreaterThan(0);
  });
  it('the barge can be won, and its hold fills a good part of the purse', () => {
    let won = 0; for (const shade of [null, 'spark', 'moth'] as const) { useHouse(called('barge', 'kite')); const s = create(false, { shade, wicks: 4, purse: 0 }); expect(s.house!.chest!.guards).toHaveLength(2); expect(s.motes.length).toBeGreaterThan(50);
      for (let i = 0; i < 90 / DT && s.kit!.wicks >= 4; i++) { const g = s.house!.chest!.guards.filter(g => !g.out).sort((a, b) => Math.abs(a.x - s.x) - Math.abs(b.x - s.x))[0], to = g ? g.x : 12.5, d = to - s.x; step(s, { x: Math.abs(d) < 0.25 ? 0 : Math.sign(d), jump: !!g && (Math.abs(d) < 3.4 && s.grounded && g.y < 0.3 || !s.grounded && s.vy > 0), dash: false, act: i % 40 < 4 }); if (s.events.some(e => e.type === 'prize')) { won++; break; } } }
    expect(won).toBe(3);
  });
});

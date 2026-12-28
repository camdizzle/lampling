import { afterEach, describe, expect, it, vi } from 'vitest';
import type { SaveData } from '../src/contracts';
import { THREE } from '../src/boards/three/web';
import { seeDrafts } from '../src/boards/webs';
import { WORLDS, indexOfLevel, levels, useLevel, worldOf } from '../src/level';
import { isOpen, keepMarks, keepSea, loadSave, progressOf, record, setSpot, spotOf, store, visit, worldOpen } from '../src/save';
import { create } from '../src/sim';
import { cannotReach, everyState, nameOf, type Stand } from './board-walk';

/** Every save of docs/world3/plan.md 10. */
seeDrafts(); const KEY = 'lampling.world1', SPARE = 'lampling.boards', W = 2, ids = (w: number) => levels.filter((_, i) => worldOf(i) === w).map(l => l.id), OLD = [...ids(0), ...ids(1)], MINE = ids(W), level = (stop: string) => THREE.node(stop).level!;
let kept: Record<string, string> = {}; afterEach(() => vi.unstubAllGlobals());
const box = (d: unknown) => { kept = d ? { [KEY]: JSON.stringify(d) } : {}; vi.stubGlobal('localStorage', { getItem: (k: string) => kept[k] ?? null, setItem: (k: string, v: string) => { kept[k] = v; }, removeItem: (k: string) => { delete kept[k]; } }); return loadSave(); };
const recs = (list: string[]) => Object.fromEntries(list.map(k => [k, { done: true, time: 50, blooms: 1, motes: 1, relics: [true, false, false] }])), save = (stops: string[], board?: unknown, more: object = {}) => ({ v: 3, place: 'fathom', records: recs([...OLD, ...stops.map(level)]), open: [], ...(board === undefined ? {} : { boards: { three: board } }), ...more });
const finish = (d: SaveData, stop: string) => { const i = indexOfLevel(level(stop)); useLevel(i); return record(d, i, create()); }, sea = (d: SaveData) => progressOf(d, W).sea;
const all = everyState(THREE), stuck = new Set([...cannotReach(all, s => s.done.size === 12), ...cannotReach(all, s => s.at === 'start')]);
/** He stands at a stop that he can be at, and can go on from there to everything. A torn save can be one that playing never leads to, so that is asked from where he stands. */
const sound = (d: SaveData, what = '') => {
  const p = progressOf(d, W), s: Stand = { done: new Set([...p.done].filter(k => THREE.played.includes(k))), sea: p.sea, at: spotOf(d, W) }, me = nameOf(s); expect(THREE.reached(p).has(s.at), `${what}: ${me}`).toBe(true); if (all.has(me)) { expect(stuck.has(me), `${what}: ${me}`).toBe(false); return d; }
  const on = everyState(THREE, s); for (const goal of [(t: Stand) => t.done.size === 12, (t: Stand) => t.at === 'start']) expect(cannotReach(on, goal).size, `${what}: ${me}`).toBe(0); return d;
};
const ORDERS = ['1 2 3 D 4 6 7 9 K', '1 2 3 D 4 6 8 9 K', '1 2 3 D 5 6 7 9 K', '1 2 3 D 5 6 8 9 K', '1 2 3 D 5 4 6 7 M 8 9 K'].map(s => s.split(' ')), LIES = [1, 1, 0, 1, 0, 1, 0, 1, 1];

describe('World 3 opens', () => {
  it('not for somebody new, and not before the Legs are done', () => { expect(worldOpen(box(null), W)).toBe(false); expect(worldOpen(box({ v: 3, place: 'legs', records: recs(OLD.filter(k => k !== 'legs')) }), W)).toBe(false); });
  it('with the Legs, and nothing else changes', () => {
    const had = { v: 3, place: 'legs', spot: 'K', records: recs(OLD), open: ['bridge', 'reef', 'mark:two.over'], boards: { two: { spot: 'K', walked: ['start-1'] } } }, d = box(had); expect(worldOpen(d, W)).toBe(true); expect([spotOf(d, W), sea(d), MINE.filter(k => isOpen(d, indexOfLevel(k)))]).toEqual(['start', 0, ['town']]); expect([levels[d.at].id, d.records, d.boards, d.open]).toEqual(['legs', had.records, had.boards, had.open]);
    store(d); expect(loadSave().boards!.two).toEqual(had.boards.two); sound(loadSave());
  });
  it('for whoever finished the Legs when they still lay without a road', () => { const d = box({ v: 3, place: 'legs', records: recs([...ids(0), 'legs']), open: ['known:two.K'], boards: { two: { spot: 'K', walked: [] } } }); expect(worldOpen(d, W)).toBe(true); sound(d); });
  it('at the moment the Legs are done', () => { const d = box({ v: 3, place: 'legs', records: recs(OLD.filter(k => k !== 'legs')) }), i = indexOfLevel('legs'); useLevel(i); expect(record(d, i, create()).opened).toEqual([WORLDS[W][0]]); });
});

describe('the sea in the save', () => {
  it.each(ORDERS.map(o => [o.join(' '), o] as const))('goes with the lamps: %s', (_, order) => {
    let d = box(save([])); d.at = WORLDS[W][0]; order.forEach((stop, i) => {
      expect(isOpen(d, indexOfLevel(level(stop))), stop).toBe(true); setSpot(d, W, stop); finish(d, stop); /* he goes away while it is turning: only what is stored counts */ d = loadSave(); sound(d, stop); if (order.length === 9) expect(sea(d), stop).toBe(LIES[i]);
      const now = sea(d); finish(d, stop); expect(sea(loadSave()), `${stop} once more`).toBe(now);
      // An older page in another tab keeps the board without its sea, and forgets nothing else.
      const was = { ...kept }, o = JSON.parse(kept[KEY]); delete o.boards.three.sea; kept = { ...kept, [KEY]: JSON.stringify(o), [SPARE]: JSON.stringify(o.boards) }; sound(loadSave(), `${stop}, from an older page`); expect(spotOf(loadSave(), W)).toBe(stop); kept = was;
    }); expect(sea(d)).toBe(1); expect(progressOf(d, W).done.size).toBe(order.length);
  });
  it('is kept the moment he rings, whichever way', () => { const d = box(save(['1', '2', '3', 'D'], { spot: 'X', walked: ['3-D', 'D-X'], sea: 1 })); for (const s of [0, 1, 0] as const) { keepSea(d, W, s); store(d); const t = loadSave(); expect([sea(t), spotOf(t, W), progressOf(t, W).walked.size]).toEqual([s, 'X', 2]); sound(t); } });
  it.each([['T'], ['P']])('is high for somebody out at %s, whatever is written', at => { for (const n of [2, 3, 4, 8]) for (const wet of [undefined, 0, 1, 2, '1', null]) { const d = box(save(THREE.played.slice(0, n), { spot: at, walked: ['2-T'], sea: wet })); expect([spotOf(d, W), sea(d)], `${n} ${String(wet)}`).toEqual([at, 1]); sound(d); store(d); sound(loadSave()); } });
  it('is worked out where it is missing or damaged', () => { for (const wet of [undefined, 2, '1', null, [], -1, 0.5]) for (let n = 0; n <= 4; n++) { const d = box(save(THREE.played.slice(0, n), { spot: 'start', walked: [], sea: wet })); expect(sea(d), `${n} ${String(wet)}`).toBe([0, 1, 1, 0, 1][n]); sound(d); } });
  it('is worked out for each of the sets of lamps there can be, at each stop he can reach', () => { const sets = new Map([...all.values()].map(v => [[...v.s.done].sort().join(), v.s])); for (const s of sets.values()) { const d = box(save([...s.done])); for (const at of THREE.reached(progressOf(d, W))) sound(box(save([...s.done], { spot: at, walked: [] })), at); } });
  it('does not follow an unknown stop', () => { const d = box(save(['1', '2'], { spot: 'Q', walked: ['Q-1', 7], sea: 1 })); expect(['1', '2', 'start']).toContain(spotOf(d, W)); expect(progressOf(d, W).walked.size).toBe(0); sound(d); for (const board of [7, null, [], 'x', {}]) sound(box(save(['1'], board)), JSON.stringify(board)); });
  it('stays out of worlds that have none', () => { const d = box(save([], undefined, { boards: { two: { spot: 'K', walked: [] } } })); expect('sea' in progressOf(d, 1)).toBe(false); expect('sea' in progressOf(d, 0)).toBe(false); keepSea(d, 1, 1); store(d); expect(loadSave().boards!.two).toEqual({ spot: 'K', walked: [] }); });
});

it('houses and marks of World 3 are kept, through an older page too', () => {
  const d = box(save(['1', '2'], { spot: 'T', walked: ['2-T'], sea: 1 })); expect([visit(d, 'three.T'), visit(d, 'three.T'), visit(d, 'three.P')]).toEqual([true, false, true]); keepMarks(d, W, ['rung', 'deep', 'followed']); store(d); const o = JSON.parse(kept[KEY]); delete o.open; kept[KEY] = JSON.stringify(o);
  const p = progressOf(loadSave(), W); expect([...p.done].sort()).toEqual(['1', '2', 'P', 'T']); expect([...p.marks!].sort()).toEqual(['deep', 'followed', 'rung']); expect(sea(loadSave())).toBe(1);
});

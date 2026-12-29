import { afterAll, afterEach, describe, expect, it, vi } from 'vitest';
import type { SaveData } from '../src/contracts';
import { LANDS } from '../src/boards';
import { SAMPLE, enlist } from '../src/boards/sample';
import { ONE } from '../src/boards/one/web';
import { STATES } from '../src/boards/one/states';
import { SCENES } from '../src/boards/scenes';
import { WEBS, seeDrafts, webOf } from '../src/boards/webs';
import { presets, saveOf } from '../src/board/presets';
import { createWeb, played, type Dir, type Progress, type Web } from '../src/board/web';
import { HOUSES } from '../src/houses';
import { WORLDS, indexOfLevel, levels, useLevel, worldOf, type HouseKind } from '../src/level';
import { houseRoom } from '../src/levels/houses';
import { ended, eraseData, isOpen, levelAt, loadSave, progressOf, record, setSpot, spotOf, store, visit, worldOpen } from '../src/save';
import { create } from '../src/sim';
import { cannotReach, everyState, type Stand } from './board-walk';
import { endWords, greeting } from '../src/world-words';

/** Every board of the game, those still being made, and the sample behind them. A new world is tested here as soon as it stands in WEBS or DRAFTS. */
seeDrafts(); const LAST = enlist(), BOARDS = WEBS.map((web, w) => [web?.id ?? '', w] as const).filter(([id]) => id);
const at = (...done: string[]): Progress => ({ done: new Set(done), walked: new Set() }), DIRS: Dir[] = ['up', 'right', 'down', 'left'];

describe.each(BOARDS)('the board %s', (_, w) => {
  const web = webOf(w)!, { nodes, roads, node, reached, ways, route, last } = web, all: Progress = { ...at(...web.played), gates: new Set(Object.keys(web.gates).filter(g => web.gates[g].mark)) };
  it('lies on a grid inside its edges, one step at a time, no two things on one square', () => {
    for (const r of roads) { const c = web.cells(r); for (let i = 1; i < c.length; i++) expect(Math.abs(c[i][0] - c[i - 1][0]) + Math.abs(c[i][1] - c[i - 1][1]), `${r.a}-${r.b}`).toBe(1); }
    const spots = [...nodes.map(n => [n.x, n.y]), ...roads.flatMap(r => r.via)]; expect(new Set(spots.map(s => s.join())).size).toBe(spots.length); for (const [c, r] of spots) { expect(c >= 0 && c < web.cols, `${c}, ${r}`).toBe(true); expect(r >= 0 && r < web.rows, `${c}, ${r}`).toBe(true); }
  });
  it('names everything once and refers to nothing that is not there', () => {
    expect(new Set(nodes.map(n => n.id)).size).toBe(nodes.length); expect(nodes[0]).toMatchObject({ id: 'start', kind: 'start' }); expect(new Set(roads.map((_, i) => web.roadName(i))).size).toBe(roads.length);
    for (const r of roads) { expect(node(r.a) && node(r.b), `${r.a}-${r.b}`).toBeTruthy(); if (r.gate) expect(Object.keys(web.gates)).toContain(r.gate); }
    for (const g of Object.keys(web.gates)) { expect(roads.some(r => r.gate === g), g).toBe(true); for (const k of web.gates[g].needs) expect(web.played, g).toContain(k); if (web.gates[g].mark) expect(web.gates[g].needs, g).toEqual([]); }
    if (web.islands) expect(web.marks, 'the end of a world with islands').toContain('over'); for (const n of nodes) if (n.leaves) expect(web.marks, n.id).toContain(n.leaves); for (const k in LANDS[w].text!.marks ?? {}) expect(web.marks).toContain(k);
    expect([...web.played].sort()).toEqual(nodes.filter(played).map(n => n.id).sort()); expect(node(last).kind).toBe('castle'); for (const e of [web.onward, web.back]) if (e) expect(node(e.stop)).toBeTruthy();
    for (const n of nodes) expect(/^\w+$/.test(n.id), n.id).toBe(true);
  });
  it('leaves every stop by a different side, the ways to other worlds too', () => { for (const n of nodes) { const d = [...ways(n.id).map(k => k.dir), ...[web.onward, web.back].filter(e => e?.stop === n.id).map(e => e!.dir)]; expect(new Set(d).size, n.id).toBe(d.length); } });
  it('has a level behind every played stop, in the order of the list, and a room behind every house', () => {
    const mine = levels.filter((_, i) => worldOf(i) === w).map(l => l.id), stops = web.played.map(k => node(k).level!); expect(mine).toEqual(stops.filter(k => mine.includes(k)));
    for (const k of mine) expect(web.stopOf(k), k).not.toBe(''); for (const n of nodes) if (n.kind === 'house') { expect(HOUSES[n.house as HouseKind], n.id).toBeTruthy(); expect(houseRoom(n.house), n.id).toBeTruthy(); }
  });
  it('can always be finished, whatever is played first, and always be walked back', () => {
    const seen = new Set<string>(), todo: string[][] = [[]]; while (todo.length) {
      const done = todo.pop()!, key = done.slice().sort().join(); if (seen.has(key)) continue; seen.add(key); const p = at(...done), r = reached(p), next = web.played.filter(k => r.has(k) && !p.done.has(k)); if (!p.done.has(last)) expect(next.length, `stuck after ${key}`).toBeGreaterThan(0);
      for (const id of r) expect(route(p, id, 'start', true), `${id} with ${key}`).not.toBeNull(); for (const k of next) todo.push([...done, k]);
    }
    expect(reached(all).size).toBe(nodes.length); expect([...reached(at())].filter(k => played(node(k))).length).toBeGreaterThan(0);
  });
  it('never locks him in, wherever he stands, whatever he has lit, and however its sea lies', () => {
    const all = everyState(web), some = (what: (s: Stand) => boolean) => [...cannotReach(all, what)].slice(0, 3); expect(some(s => s.done.has(last))).toEqual([]); expect(some(s => s.done.size === web.played.length)).toEqual([]); expect(some(s => s.at === 'start')).toEqual([]);
  });
  it('calls no place walked past while they are lit in their order', () => { web.played.forEach((_, i) => { const p = at(...web.played.slice(0, i)); expect(web.played.filter(k => web.passed(p, k)), `${i} lit`).toEqual([]); }); });
  it('says why a road is shut, and what a dark place he passed is', () => {
    for (const id of web.passable) { expect(played(node(id)), id).toBe(true); expect(web.passed(at(), id)).toBe(false); }
    const p = at(), r = reached(p); for (const road of roads) if (!web.roadOpen(p, road, r)) { const why = web.reason(p, road); expect(why.length, `${road.a}-${road.b}`).toBeGreaterThan(8); expect(why).not.toMatch(/\u2014|undefined/); }
  });
  it('has words for all of it', () => {
    const { text } = LANDS[w]; expect(text).toBeTruthy(); for (const n of nodes) { if (n.kind === 'square') expect(text!.squares[n.id], n.id).toBeTruthy(); else expect(n.line, n.id).toBeTruthy(); if (played(n) || n.kind === 'house') expect(text!.after[n.id], n.id).toBeTruthy(); }
    for (let n = 0; n < web.played.length; n++) for (const won of [false, true]) expect(text!.tally(n, won, all)).toMatch(/\w/); expect(JSON.stringify([text, nodes])).not.toMatch(/\u2014/);
  });
  it('has a scene, with a place for the model of every stop that needs one, and ground at the height of its roads', () => {
    const def = SCENES[web.id]; if (!def) { expect(web, 'only the sample may be without one here').toBe(SAMPLE); return; } const g = def.ground; expect(g.web).toBe(web);
    for (const n of nodes) if (played(n) || n.kind === 'house') expect(g.FOOT[n.id], n.id).toHaveLength(2); for (const r of roads) if (!r.bare) for (const [c, k] of web.cells(r)) expect(Math.abs(g.land(c, k) - g.base(k)), `${r.a}-${r.b} at ${c}, ${k}`).toBeLessThan(0.02);
    expect(g.size, 'numbers a shader has to hold').toBeLessThan(120);
  });
  it('has moments for the preview, each of them possible', () => {
    for (const [name, s] of Object.entries(presets(web))) { const p = { ...progressOf(saveOf(w, s), w), lenient: false }; expect([...p.done].sort(), name).toEqual([...s.done].sort()); expect(reached(p).has(s.at), name).toBe(true); expect([...p.walked].map(web.roadName).sort(), name).toEqual([...s.walked].sort()); }
  });
});
it('the moments World 1 has written for itself are possible too', () => { for (const [name, s] of Object.entries(STATES)) { const p = progressOf(saveOf(0, s)); expect(ONE.reached(p).has(s.at), name).toBe(true); expect(p.done.size, name).toBe(s.done.length); } });

let kept: Record<string, string> = {};
const KEY = 'lampling.world1', box = (d: unknown) => { kept = d ? { [KEY]: JSON.stringify(d) } : {}; vi.stubGlobal('localStorage', { getItem: (k: string) => kept[k] ?? null, setItem: (k: string, v: string) => { kept[k] = v; }, removeItem: (k: string) => { delete kept[k]; } }); };
const rec = () => ({ done: true, time: 50, blooms: 1, motes: 1, relics: [true, false, false] }), recs = (ids: string[]) => Object.fromEntries(ids.map(k => [k, rec()]));
const from = (d: unknown) => { box(d); return loadSave(); }, finish = (d: SaveData, k: string) => { const i = indexOfLevel(k); useLevel(i); return record(d, i, create()); };
/** The names of World 1 and of whatever lies between it and the sample. */
const before = levels.filter((_, i) => worldOf(i) < LAST).map(l => l.id);
afterEach(() => vi.unstubAllGlobals());

describe('a save with more than one board', () => {
  const [first] = WORLDS[LAST];
  it('opens a world with the end of the one before, and not sooner', () => { const last = before.at(-1)!, d = from({ v: 3, place: last, spot: 'K', records: recs(before.slice(0, -1)) }); expect(worldOpen(d, LAST)).toBe(false); expect(finish(d, last).opened).toEqual([first]); expect(worldOpen(loadSave(), LAST)).toBe(true); expect(worldOpen(d, LAST + 1)).toBe(false); });
  it('keeps one spot and the roads for each board, whichever he is on', () => {
    const d = from({ v: 3, place: before[0], spot: 'Z', records: recs(before), open: ['bridge'] }); expect(spotOf(d, LAST)).toBe('start'); d.at = first; setSpot(d, LAST, '1', ['start-1']); store(d);
    const t = loadSave(); expect([t.spot, spotOf(t, LAST), levels[t.at].id, levelAt(t, LAST)]).toEqual(['Z', '1', 'sample-pond', first]); expect(progressOf(t, LAST).walked.size).toBe(1); t.at = levelAt(t, 0); store(t); expect(spotOf(loadSave(), LAST)).toBe('1');
  });
  it('finds its own gates, houses and stops, and none of another board', () => {
    const d = from({ v: 3, place: 'sample-pond', records: recs(before), boards: { sample: { spot: '1', walked: [] } } }); finish(d, 'sample-pond'); const r = finish(d, 'sample-mill'); expect(r.gates).toEqual(['sluice']); expect(r.opened.map(i => levels[i].id)).toEqual(['sample-tower']);
    expect(visit(d, SAMPLE.kept('H'))).toBe(true); const t = loadSave(); expect([...progressOf(t, LAST).done].sort()).toEqual(['1', '2', 'H']); expect(progressOf(t).done.has('H')).toBe(false); visit(d, 'A'); expect(progressOf(d, LAST).done.has('A')).toBe(false); finish(d, 'sample-tower'); expect(ended(d, LAST)).toBe(true);
  });
  it('a damaged or unknown board does no harm and is not thrown away', () => {
    for (const boards of [7, [], { sample: 5 }, { sample: { spot: 'gone', walked: [1, 'x-y'] } }, { sample: { spot: 'K' } }]) { const d = from({ v: 3, place: 'sample-pond', records: recs(before), boards }); expect(progressOf(d, LAST).walked.size).toBe(0); expect(webOf(LAST)!.reached(progressOf(d, LAST)).has(spotOf(d, LAST))).toBe(true); expect(isOpen(d, d.at)).toBe(true); }
    const d = from({ v: 3, place: 'orchard', boards: { later: { spot: 'Q', walked: ['a-b'] } } }); store(d); expect(loadSave().boards!.later).toEqual({ spot: 'Q', walked: ['a-b'] });
  });
  it('an older page left open in another tab cannot lose it, and starting over does', () => { const d = from({ v: 3, place: 'sample-pond', records: recs(before) }); setSpot(d, LAST, '1', ['start-1']); store(d); const o = JSON.parse(kept[KEY]); delete o.boards; kept[KEY] = JSON.stringify(o); expect(spotOf(loadSave(), LAST)).toBe('1'); eraseData(); expect(Object.keys(kept)).toEqual([]); });
  it('the words after a level and on the title come from the right world', () => {
    const d = from({ v: 3, place: 'sample-pond', records: recs(before) }), i = { level: 'sample-pond', first: true, best: 9, newBest: false, opened: [], gates: [], last: false, world: LAST, untimed: false }; finish(d, 'sample-pond'); expect(endWords(d, i)).toEqual({ head: 'A lamp is lit', line: 'Two places are still dark.' }); expect(greeting(d)).toBe('Good night. Father Douse is asleep, and you are the night light.');
  });
});

/** The day World 2 gets its board: a made-up one, put in the place of the real one, must take over every save that has been there. */
describe('the first time that a world he knows is a board', () => {
  // The old map's four places, as they were then.
  const real = WEBS[1], [first] = WORLDS[1], mine = ['reef', 'hours', 'flats', 'legs'];
  // Its last level stands before two of the others, so that the order is not that of the old map.
  const TWO: Web = createWeb({
    id: 'trial', cols: 12, rows: 3, shut: 'Dark.', passed: {}, played: ['1', '2', '3', 'K'], gates: { door: { needs: ['1', '3'], why: () => 'It is shut.' } }, back: { stop: 'start', dir: 'left' },
    nodes: [{ id: 'start', kind: 'start', x: 0, y: 1, name: '', line: '' }, { id: '1', kind: 'level', x: 2, y: 1, level: mine[0], name: '', line: '' }, { id: '2', kind: 'level', x: 4, y: 1, level: mine[2], name: '', line: '' }, { id: '3', kind: 'level', x: 6, y: 1, level: mine[1], name: '', line: '' }, { id: 'K', kind: 'castle', x: 9, y: 1, level: mine[3], name: '', line: '' }],
    roads: [{ a: 'start', b: '1', via: [[1, 1]] }, { a: '1', b: '2', via: [[3, 1]] }, { a: '2', b: '3', via: [[5, 1]] }, { a: '3', b: 'K', via: [[7, 1], [8, 1]], gate: 'door' }],
  });
  afterAll(() => { WEBS[1] = real; });
  const OLD = ['orchard', 'glasshouse', 'harbor', 'nest'];
  it.each([[1, ['orchard', 'glasshouse', 'harbor', 'nest', 'reef', 'flats', 'legs']], [2, [...OLD, 'reef', 'hours', 'flats', 'legs']], [3, [...OLD, 'reef', 'hours', 'flats', 'legs']]] as const)('a save of version %i: what was open is open, and he stands where he was', (v, list) => {
    for (let n = 4; n <= list.length; n++) for (let k = 4; k <= Math.min(n, list.length - 1); k++) {
      const d = { v, at: v === 3 ? indexOfLevel(list[k]) : k, place: v === 3 ? list[k] : undefined, spot: 'K', records: recs(list.slice(0, n)), open: v === 3 ? ['reef', 'bridge', 'nest', 'pass:3'] : [] }, what = `${n} done, at ${list[k]}`;
      /* the old map's rule: a place was open once the one before it was done */ const could = mine.filter(id => { const j = (list as readonly string[]).indexOf(id); return j >= 0 && j <= n; }); WEBS[1] = TWO; const t = from(d); for (const id of could) expect(isOpen(t, indexOfLevel(id)), `${what}: ${id}`).toBe(true); expect(levels[t.at].id, what).toBe(list[k]); expect(spotOf(t, 1), what).toBe(TWO.stopOf(list[k]));
      for (const id of list.slice(0, n)) expect(t.records[id].done).toBe(true); expect(mine.filter(id => !list.slice(0, n).includes(id as never) && progressOf(t, 1).done.has(TWO.stopOf(id)))).toEqual([]); store(t); const u = loadSave(); expect([spotOf(u, 1), u.at, new Set(u.open)]).toEqual([spotOf(t, 1), t.at, new Set(t.open)]);
    }
  });
  it('somebody who has never been there starts at its start, with one place open', () => { WEBS[1] = TWO; const d = from({ v: 3, place: 'orchard', spot: 'K', records: recs(levels.slice(0, first).map(l => l.id)) }); expect(spotOf(d, 1)).toBe('start'); expect(mine.filter(id => isOpen(d, indexOfLevel(id)))).toEqual([mine[0]]); });
});

import { afterEach, describe, expect, it, vi } from 'vitest';
import type { LevelRecord, SaveData } from '../src/contracts';
import { WORLDS, indexOfLevel, levels, useLevel, worldOf } from '../src/level';
import { PLAYED, node, reached, stopOf } from '../src/boards/one/web';
import { TWO } from '../src/boards/two/web';
import { ended, eraseData, isOpen, keepMarks, loadSave, progressOf, record, setSpot, spotOf, store, worldOpen } from '../src/save';
import { create } from '../src/sim';

const KEY = 'lampling.world1', FIRST = ['orchard', 'glasshouse', 'harbor', 'nest', 'reef', 'flats', 'legs'], SECOND = ['orchard', 'glasshouse', 'harbor', 'nest', 'reef', 'hours', 'flats', 'legs'];
const at = indexOfLevel, id = (i: number) => levels[i].id, open = (d: SaveData, k: string) => isOpen(d, at(k)), spots = (d: SaveData) => reached(progressOf(d));
let kept: Record<string, string> = {};
const box = (d: unknown) => { kept = d === null ? {} : { [KEY]: typeof d === 'string' ? d : JSON.stringify(d) }; vi.stubGlobal('localStorage', { getItem: (k: string) => kept[k] ?? null, setItem: (k: string, v: string) => { kept[k] = v; }, removeItem: (k: string) => { delete kept[k]; } }); };
const rec = (o: Partial<LevelRecord> = {}): LevelRecord => ({ done: true, time: 50.5, blooms: 3, motes: 7, relics: [true, false, true], ...o }), recs = (ids: string[]) => Object.fromEntries(ids.map(k => [k, rec()]));
/** Loading, saving and loading again changes nothing. */
const again = (s: SaveData) => { store(s); const t = loadSave(); expect([id(t.at), t.spot, t.records, new Set(t.open), new Set(t.walked)]).toEqual([id(s.at), s.spot, s.records, new Set(s.open), new Set(s.walked)]); return t; };
const same = (s: SaveData, ids: string[]) => { for (const k of ids) expect(s.records[k], k).toEqual({ ...rec(), relics: levels[at(k)].relics.map((_, i) => i !== 1) }); };
/** The hero stands somewhere he can be, and something is there to be played. */
const sound = (s: SaveData) => { expect(spots(s).has(s.spot!), s.spot).toBe(true); expect(isOpen(s, s.at), id(s.at)).toBe(true); };
afterEach(() => vi.unstubAllGlobals());

const first = 'stare';

/** The old rule: a place was open once the one before it was done. */
describe.each([['without a number', undefined, FIRST], ['number 2', 2, SECOND]] as const)('an old save, %s', (_, v, list) => {
  it.each(list.map((_, i) => i).concat(list.length))('with %i levels done loses nothing, wherever he stood', done => {
    for (let k = 0; k <= Math.min(done, list.length - 1); k++) {
      box({ v, at: k, open: v && [], records: recs(list.slice(0, done)) }); const s = loadSave(); same(s, list.slice(0, done)); sound(s);
      // Everything in World 2 that was open is, and what was finished or begun in World 1 can be reached.
      list.forEach((l, i) => { if (i >= 4 && i <= done) expect(open(s, l), l).toBe(true); if (i < 4 && i < done) expect(open(s, l), l).toBe(true); });
      expect(isOpen(s, WORLDS[1][0])).toBe(done >= 4); if (k >= 4 || k < done) expect(id(s.at)).toBe(k >= 4 && done < list.length ? first : list[k]); const t = again(s); sound(t); same(t, list.slice(0, done));
    }
  });
});
describe('what old players see on the board', () => {
  const see = (done: number) => { box({ at: Math.max(0, done - 1), records: recs(FIRST.slice(0, done)) }); const s = loadSave(); return { s, seen: spots(s) }; };
  it('only the Orchard finished: the crossing and 2, and the bridge still turned away', () => { const { seen } = see(1); for (const k of ['1', 'X', '2']) expect(seen.has(k), k).toBe(true); for (const k of ['3', 'Z', '5', '6', 'K']) expect(seen.has(k), k).toBe(false); });
  it('Orchard and Glasshouse: the whole east bank but the Keep', () => { const { s, seen } = see(2); for (const k of ['Z', 'C', '5', '6', 'W']) expect(seen.has(k), k).toBe(true); expect(seen.has('K')).toBe(false); expect(open(s, 'harbor')).toBe(true); });
  it('three finished: the way to the Nest too', () => { const { seen } = see(3); for (const k of ['Y', 'A', '4', 'N', 'Z', '6']) expect(seen.has(k), k).toBe(true); expect(seen.has('K')).toBe(false); });
  it('all four: the Keep and World 2 are open, and 2, 3 and 4 are new roads', () => { const { s, seen } = see(4); expect(seen.has('K')).toBe(true); expect(open(s, 'reef')).toBe(true); for (const k of ['2', '3', '4']) { expect(seen.has(k), k).toBe(true); expect(progressOf(s).done.has(k)).toBe(false); } expect(open(s, 'downs')).toBe(true); });
  it('an Old Flame touched in a level never finished is kept, and so is the way there', () => { box({ at: 1, records: { ...recs(['orchard']), glasshouse: rec({ done: false, time: 0, relics: [false, true, false] }) } }); const s = loadSave(); expect(s.records.glasshouse).toMatchObject({ done: false, relics: [false, true, false] }); expect(open(s, 'glasshouse')).toBe(true); expect([id(s.at), s.spot]).toEqual(['glasshouse', '5']); again(s); });
  it('places kept open by The Rolling Hours stay open', () => { box({ v: 2, at: 6, open: ['glasshouse', 'harbor', 'nest', 'reef', 'flats'], records: recs(FIRST.slice(0, 5)) }); const s = loadSave(); expect([id(s.at), open(s, 'hours'), open(s, 'flats'), open(s, 'legs')]).toEqual([first, true, true, false]); expect(s.spot).toBe('K'); again(s); });
  it('the roads he has walked are golden, and he can walk back over them', () => { const { s } = see(4); expect(s.walked).toEqual(expect.arrayContaining(['start-1', '1-X', 'X-Z', 'Y-N'])); });
});

describe('a new save', () => {
  const finish = (d: SaveData, k: string) => { useLevel(at(k)); return record(d, at(k), create()).opened.map(id); };
  it('starts at the hook with one place open', () => { box(null); const s = loadSave(); expect(s.spot).toBe('start'); expect(levels.map(l => l.id).filter(k => open(s, k))).toEqual(['orchard']); });
  it('tells what each lamp opens, once', () => {
    box(null); let s = loadSave(); expect(finish(s, 'orchard')).toContain('downs'); expect(finish(s, 'orchard')).toEqual([]); s = loadSave(); expect(finish(s, 'downs')).toEqual(['sorting']); expect(finish(s, 'sorting')).toEqual(['fall']); expect(finish(s, 'fall')).toEqual(['nest']);
    const r = (useLevel(at('nest')), record(s, at('nest'), create())); expect(r.opened.map(id)).toEqual(['glasshouse']); expect([r.first, r.gates]).toEqual([true, ['bridge']]);
    expect(finish(s, 'glasshouse')).toEqual(['harbor']); expect(finish(loadSave(), 'harbor')).toEqual(['hauler']); expect(open(loadSave(), first)).toBe(false); expect(finish(loadSave(), 'hauler')).toEqual([first]); expect(finish(loadSave(), first)).toEqual(['sheep']);
  });
  it('whoever did the Nest before the Downs, when that could be done, keeps every way he had', () => {
    for (const list of [['orchard', 'sorting'], ['orchard', 'downs', 'nest'], ['orchard', 'sorting', 'nest', 'harbor'], ['orchard', 'sorting', 'nest', 'glasshouse', 'harbor', 'hauler']]) { box({ v: 3, place: list.at(-1), spot: stopOf(list.at(-1)!), open: [], walked: [], records: recs(list) }); const s = loadSave(); expect(s.spot, list.join()).toBe(stopOf(list.at(-1)!)); for (const k of ['downs', ...list]) expect(open(s, k), `${k} with ${list}`).toBe(true); again(s); }
  });
  it('whoever stands at 3 with 2 still dark, and has not lit it, waits at 1', () => { box({ v: 3, place: 'sorting', spot: '3', open: [], walked: ['start-1', '1-X', 'X-3'], records: recs(['orchard']) }); const s = loadSave(); expect(s.spot).toBe('1'); expect(open(s, 'sorting')).toBe(false); expect(open(s, 'downs')).toBe(true); again(s); });
  it('remembers his square and his roads by name', () => { box(null); const s = loadSave(); finish(s, 'orchard'); s.spot = 'X'; s.walked = ['start-1', '1-X']; const t = again(s); expect([t.spot, id(t.at)]).toEqual(['X', 'orchard']); });
  it('the level list may grow: his place goes by name, not by number', () => { box({ v: 3, at: 1, place: 'legs', spot: 'K', open: ['bridge'], records: recs(SECOND) }); expect(id(loadSave().at)).toBe('legs'); });
  it('World 2 stays open once it was, whatever is asked for it later', () => { box(null); const s = loadSave(); for (const k of ['orchard', 'nest', 'glasshouse', 'harbor', 'hauler']) finish(s, k); expect(loadSave().open).toContain(first); });
  it('two tabs keep the best of both', () => { box(null); const a = loadSave(), b = loadSave(); finish(a, 'orchard'); b.records.orchard = rec({ time: 9, motes: 1 }); b.walked = ['start-1']; store(b); const s = loadSave(); expect(s.records.orchard).toMatchObject({ done: true, time: 9, motes: 1 }); expect(s.walked).toEqual(['start-1']); });
  it('an older page left open in another tab cannot lose a new level', () => {
    box(null); const s = loadSave(); finish(s, 'orchard'); s.records.downs = rec(); store(s); const o = JSON.parse(kept[KEY]) as SaveData; delete o.records.downs; kept[KEY] = JSON.stringify({ v: 2, at: 0, open: [], records: o.records });
    expect(loadSave().records.downs).toMatchObject({ done: true, time: 50.5 }); eraseData(); expect(loadSave().records).toEqual({});
  });
  it('a level this page does not know yet keeps its record', () => { box({ v: 3, place: 'orchard', spot: '1', records: { ...recs(['orchard']), hauler: rec() } }); const s = loadSave(); store(s); expect(loadSave().records.hauler).toEqual(rec()); });
  it('a dark numbered stop blocks somebody new, by either road', () => {
    box(null); const s = loadSave(); finish(s, 'orchard'); for (const k of ['A', 'Y', '4', 'N', 'Z']) expect(spots(s).has(k), k).toBe(false);
    finish(s, 'downs'); for (const k of ['A', '3']) expect(spots(s).has(k), k).toBe(true); for (const k of ['Y', '4', 'N']) expect(spots(s).has(k), k).toBe(false); // the house does not lead round 3
    finish(s, 'sorting'); for (const k of ['Y', '4']) expect(spots(s).has(k), k).toBe(true); for (const k of ['B', 'N', 'Z']) expect(spots(s).has(k), k).toBe(false);
  });
  it('a stop he walked through before its level was made: the levels open in their order for him too, and he loses only his place', () => {
    const was = { v: 3, at: 0, place: 'nest', spot: 'N', open: [], records: recs(['orchard']) };
    box({ ...was, walked: ['start-1', '1-X', 'X-3', '3-Y', 'Y-N'] }); const t = loadSave(); expect(spots(t).has('N')).toBe(false); expect(t.spot).toBe('1'); expect(open(t, 'downs')).toBe(true); expect(progressOf(t).done.has('3')).toBe(false); again(t);
    box({ ...was, walked: ['start-1', '1-X', 'X-3'] }); expect(spots(loadSave()).has('Y')).toBe(false); // only up to it
  });
  it('whoever finished the old World 1 can sail at once, and has World 2 before the ship and after', () => {
    for (const [v, list] of [[undefined, FIRST], [2, SECOND]] as const) for (const n of [4, list.length]) { box({ v, at: 0, records: recs(list.slice(0, n)) }); const s = loadSave(); expect([open(s, 'hauler'), open(s, 'reef')]).toEqual([true, true]); finish(s, 'hauler'); const t = loadSave(); same(t, list.slice(0, n)); expect(open(t, 'reef')).toBe(true); list.slice(4, n + 1).forEach(k => expect(open(t, k), k).toBe(true)); }
  });
});

describe('a damaged save does not break the game', () => {
  it.each(['', '{', '[]', '7', '"x"', '{"records":5}', '{"records":{"orchard":null,"nest":7,"glasshouse":[]}}', '{"v":3,"spot":"nowhere","place":"gone","open":"all","walked":[1,"x-y",null]}', '{"v":3,"spot":"K","place":"legs","records":{}}', '{"v":"abc","at":{},"open":{"a":1}}', '{"v":3,"records":{"orchard":{"done":1,"time":"fast","relics":"yes","blooms":-4,"motes":1e999}}}', '{"v":99,"at":5}'])('%s', text => {
    box(text); const s = loadSave(); sound(s); store(s); sound(loadSave()); for (const r of Object.values(s.records)) for (const n of [r.time, r.blooms, r.motes]) expect(Number.isFinite(n) && n >= 0).toBe(true);
  });
  it('storage that refuses is no trouble', () => { vi.stubGlobal('localStorage', { getItem: () => { throw new Error('no'); }, setItem: () => { throw new Error('no'); } }); const s = loadSave(); expect(s.spot).toBe('start'); expect(() => store(s)).not.toThrow(); });

it('every level of World 1 stands on the board, in the order of its numbers', () => { const ids = levels.filter((_, i) => !worldOf(i)).map(l => l.id), stops = PLAYED.map(k => node(k).level); expect(ids).toEqual(stops.filter(k => ids.includes(k!))); expect(WORLDS[0]).toEqual([0, ids.length - 1]); });
});

/** The day World 2's board is there: old saves of that world, docs/world2-board.md 8. */
describe('World 2 becomes a board', () => {
  const WORLD1 = ['orchard', 'downs', 'sorting', 'fall', 'nest', 'glasshouse', 'harbor', 'hauler'], OLD = FIRST.slice(0, 4), STOP: Record<string, string> = { reef: 'R', hours: 'H', flats: '4', legs: 'K' }, NEW = ['1', '2', 'N', '3', '5'];
  const load = (d: unknown) => { box(d); return loadSave(); }, p2 = (s: SaveData) => progressOf(s, 1), feet = (s: SaveData) => TWO.reached(p2(s)), isles = (s: SaveData) => TWO.islandsOf(p2(s)), finish = (s: SaveData, k: string) => { useLevel(at(k)); return record(s, at(k), create()); };
  /** A save of today: World 1 as given, then these places of World 2. */
  const now = (one: string[], two: string[], place = 'hauler', open: string[] = ['reef']) => ({ v: 3, at: 0, place, spot: 'K', walked: [], open: ['bridge', ...open], records: recs([...one, ...two]) });
  const twice = (s: SaveData) => { const t = again(s); expect([t.boards, isles(t)]).toEqual([s.boards, isles(s)]); return t; };
  /** Plays on by foot alone, the first place that is open each time, until nothing is left. */
  const walkOn = (s: SaveData) => { for (let n = 0; n < 12; n++) { const seen = feet(s), next = TWO.played.find(k => seen.has(k) && !p2(s).done.has(k)); if (!next) break; finish(s, TWO.node(next).level!); } return feet(s); };

  it.each([
    ['an empty save', null, { open: false }],
    ['World 1 done, the way open since then', now(WORLD1, []), { isles: 'R' }],
    ['World 1 done today: somebody new', now(WORLD1, [], 'hauler', ['stare']), { isles: '' }],
    ['the reef only', now(WORLD1, ['reef'], 'reef'), { isles: 'H R' }],
    ['the reef, before there was a ship', { at: 4, records: recs([...OLD, 'reef']) }, { isles: 'H 4 R' }],
    ['the reef and the hours', now(WORLD1, ['reef', 'hours'], 'flats'), { isles: 'H 4 R' }],
    ['three', now(WORLD1, ['reef', 'hours', 'flats'], 'legs'), { isles: 'H 4 R K' }],
    ['the first order, up to the legs, without the hours', { at: 6, records: recs([...OLD, 'reef', 'flats']) }, { isles: 'H 4 R K' }],
    ['a flame taken in a place never finished', { ...now(WORLD1, []), records: { ...recs(WORLD1), reef: rec({ done: false, time: 0, relics: [true, false, false] }) } }, { isles: 'R' }],
    ['only the name of a place kept open', { ...now(WORLD1, []), open: ['flats'] }, { isles: '4' }],
  ] as [string, object | null, { isles?: string; open?: boolean }][])('%s: he starts at the start, and the places he had lie there without a road', (_, d, want) => {
    const s = load(d); if (want.open === false) { expect(s.boards?.two).toBeUndefined(); expect(worldOpen(s, 1)).toBe(false); return; }
    expect(worldOpen(s, 1)).toBe(true); expect(isles(s).join(' ')).toBe(want.isles); expect(spotOf(s, 1)).toBe('start'); expect([...feet(s)].sort()).toEqual(['1', 'start']); expect(ended(s, 1)).toBe(false); expect(p2(s).marks!.size).toBe(0);
    for (const [k, stop] of Object.entries(STOP)) expect(open(s, k), k).toBe(isles(s).includes(stop)); expect(open(s, 'stare')).toBe(true); expect(open(s, 'sheep')).toBe(false); twice(s); expect(walkOn(s).has('K')).toBe(true); expect(p2(s).done.size).toBeGreaterThanOrEqual(9); expect(isles(s)).toEqual([]); twice(s);
  });
  it.each([
    ['all four', now(WORLD1, ['reef', 'hours', 'flats', 'legs'], 'legs'), 'K'], ['all of the first order, without the hours', { at: 6, records: recs(FIRST) }, 'K'], ['all of the second order', { v: 2, at: 5, open: [], records: recs(SECOND) }, 'H'], ['the legs, and he went back to World 1', now(WORLD1, ['reef', 'hours', 'flats', 'legs']), 'K'],
  ] as const)('%s: the world stays finished, every dark place lets him pass, and he stands where he was', (_, d, spot) => {
    const s = load(d), p = p2(s); expect(ended(s, 1)).toBe(true); expect(TWO.over(p)).toBe(true); expect(isles(s)).toEqual([]); expect(spotOf(s, 1)).toBe(spot); for (const k of ['start', ...TWO.played, 'X', 'Y', 'B']) expect(feet(s).has(k), k).toBe(true); expect(feet(s).has('C')).toBe(false);
    expect(TWO.gateOpen(p, TWO.roads.find(r => r.gate === 'ladder')!)).toBe(true); expect(TWO.gateOpen(p, TWO.roads.find(r => r.gate === 'carpet')!)).toBe(false); for (const k of NEW) expect(p.done.has(k), k).toBe(false); twice(s);
    expect(finish(s, 'folds').gates).toEqual(['carpet']); expect(p2(s).gates!.has('ladder')).toBe(true); expect(TWO.gateOpen(p2(s), TWO.roads.find(r => r.gate === 'carpet')!)).toBe(true);
  });
  it('every mixture of the four old places can be played to its end on foot, and no record is lost', () => {
    const four = Object.keys(STOP); for (let m = 0; m < 16; m++) { const had = four.filter((_, i) => (m >> i) & 1), s = load(now(WORLD1, had)); same(s, had); expect(feet(s).has('K'), had.join()).toBe(had.includes('legs')); walkOn(s); expect(p2(s).done.size, had.join()).toBe(9); expect(feet(s).has('K')).toBe(true); same(loadSave(), had.filter(k => k !== 'orchard')); }
  });
  it('the legs finished from afar: the world counts as finished, the evening on the board waits for him', () => {
    const s = load(now(WORLD1, ['reef', 'hours', 'flats'], 'legs')); setSpot(s, 1, 'start'); finish(s, 'legs'); expect(ended(s, 1)).toBe(true); expect(TWO.over(p2(s))).toBe(false); expect(isles(s)).toContain('K'); expect(open(s, 'legs')).toBe(true); const t = twice(s); expect(t.open).not.toContain('mark:two.over');
    for (const k of ['stare', 'sheep']) finish(t, k); expect(feet(t).has('K')).toBe(false); for (const k of ['folds', 'stones']) finish(t, k); expect(feet(t).has('K')).toBe(true); expect(isles(t)).toEqual([]); expect(TWO.over(p2(t))).toBe(false); keepMarks(t, 1, ['over']); store(t); expect(TWO.over(p2(loadSave()))).toBe(true);
  });
  it('an island stays one after more is lit, until a road reaches it', () => {
    const s = load(now(WORLD1, ['reef'], 'reef')); finish(s, 'stare'); expect(isles(s)).toEqual(['H', 'R']); for (const k of ['sheep', 'folds']) finish(s, k); expect(isles(loadSave())).toEqual(['H', 'R']); finish(s, 'stones'); expect(isles(s)).toEqual(['R']); expect(feet(s).has('H')).toBe(true); finish(s, 'hours'); expect(isles(s)).toEqual(['R']); finish(s, 'toes'); expect(isles(s)).toEqual([]);
  });
  it('somebody new gets no islands, however he goes on, and the board is there from the end of the ship', () => {
    box(null); let s = loadSave(); for (const k of WORLDS[0].map(i => levels[i].id)) finish(s, k); s = loadSave(); expect([isles(s), spotOf(s, 1), open(s, 'stare'), open(s, 'reef')]).toEqual([[], 'start', true, false]);
    for (const k of ['stare', 'sheep', 'folds', 'stones', 'hours', 'flats', 'toes', 'reef', 'legs']) { expect(open(s, k), k).toBe(true); finish(s, k); s = loadSave(); expect(isles(s), k).toEqual([]); } expect(p2(s).known!.size).toBe(0); expect(ended(s, 1)).toBe(true);
  });
  it('an unknown level, a damaged board and unknown marks do no harm', () => {
    const odd = load({ ...now(WORLD1, ['reef']), records: { ...recs([...WORLD1, 'reef']), later: rec() }, open: ['bridge', 'reef', 'mark:two.gone', 'known:two.nowhere', 'mark:other.x', 'known:two'] }); expect(odd.records.later).toEqual(rec()); expect(isles(odd)).toEqual(['H', 'R']); expect(p2(odd).marks!.size).toBe(0); twice(odd);
    for (const two of [5, null, { spot: 'K', walked: ['R-K'] }, { spot: 'nowhere', walked: 7 }, { spot: 'C', walked: [] }]) { const s = load({ ...now(WORLD1, ['reef']), boards: { two } }); expect(feet(s).has(spotOf(s, 1)), JSON.stringify(two)).toBe(true); expect(isOpen(s, s.at)).toBe(true); twice(s); }
  });
  it('an older page in another tab cannot lose what the board remembers, and starting over does', () => {
    const s = load(now(WORLD1, ['reef'], 'reef')); keepMarks(s, 1, ['stone', 'sheep', 'asleep'], ['corner']); store(s); const o = JSON.parse(kept[KEY]) as SaveData; o.open = ['reef']; delete o.boards; kept[KEY] = JSON.stringify(o); const t = loadSave(); expect(p2(t).marks).toEqual(new Set(['stone', 'sheep', 'asleep'])); expect(p2(t).gates!.has('corner')).toBe(true); expect(isles(t)).toEqual(['H', 'R']); eraseData(); expect(Object.keys(kept)).toEqual([]);
  });
  it('World 1 is as it was: nothing of the other board reaches it', () => { const s = load(now(WORLD1, ['reef'])), p = progressOf(s); expect([p.known!.size, p.marks!.size]).toEqual([0, 0]); expect(s.spot).toBe('K'); expect([...p.done].sort()).toEqual([...PLAYED].sort()); });
});

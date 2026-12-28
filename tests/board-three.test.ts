import { describe, expect, it } from 'vitest';
import type { SaveData } from '../src/contracts';
import { saveOf } from '../src/board/presets';
import type { Dir, Progress } from '../src/board/web';
import { LANDS } from '../src/boards';
import { MOMENTS } from '../src/boards/three/moments';
import { THREE } from '../src/boards/three/web';
import { TEXT } from '../src/boards/three/words';
import { seeDrafts } from '../src/boards/webs';
import { WORLDS, levels, worldOf } from '../src/level';
import { progressOf, worldOpen } from '../src/save';
import { endWords, greeting } from '../src/world-words';
import { cannotReach, everyState, nameOf } from './board-walk';

seeDrafts(); const { nodes, roads, node, cells, ways, reached, route, reason, roadOpen, played, over } = THREE, DIRS: Dir[] = ['up', 'right', 'down', 'left'];
const at = (sea: 0 | 1, ...done: string[]): Progress => ({ done: new Set(done), walked: new Set(), sea }), road = (a: string, b: string) => roads.find(r => r.a === a && r.b === b)!, squares = (a: string, b: string) => road(a, b).via.length + 1;

describe('the web of World 3 (docs/world3/plan.md 4.2 to 4.4)', () => {
  it('lies as it is drawn', () => {
    const map = new Map<string, string>(); for (const r of roads) for (const c of r.via) { const sea = r.gate ? THREE.gates[r.gate].sea : undefined; map.set(c.join(), !r.gate ? '+' : sea === 0 ? 'o' : sea === 1 ? '~' : '='); } for (const n of nodes) map.set(`${n.x},${n.y}`, n.id === 'start' ? 'S' : n.id);
    expect(Array.from({ length: 12 }, (_, r) => Array.from({ length: 19 }, (_, c) => map.get(`${c},${r}`) ?? '.').join(' '))).toEqual([
      '. . . . . . . . . . . + + + + 5 ~ ~ .', '. . 7 + + + + Y + + + 6 . . . . . ~ .', '. . + . . . . + . . . + + + + . . ~ .', '. . + . . . . 8 . . . . . . + . . ~ .', 'M + W . . . . + . K = = = . 4 o o X .', '= . + . . . . + . . . . = . . . . + .',
      '= . + + + + + Z + + + + 9 . . ~ ~ D .', '= . . . . . . ~ . . . . . . . ~ . + .', '= . P ~ ~ ~ ~ T ~ ~ ~ ~ ~ ~ ~ ~ . + .', '= . . . . . . ~ . . . . . . . . . + .', '= S + + 1 . . ~ . . . . . 3 + + + + .', '. . . . + + + 2 + + + + + + . . . . .']); expect(map.size).toBe(105);
  });
  it('lets no two squares touch that are not joined by a road', () => {
    const joined = new Set<string>(), all = new Set<string>(); for (const r of roads) cells(r).forEach((c, i, a) => { all.add(c.join()); if (i) { joined.add(`${c}|${a[i - 1]}`); joined.add(`${a[i - 1]}|${c}`); } });
    for (const a of all) { const [x, y] = a.split(',').map(Number); for (const b of [`${x + 1},${y}`, `${x},${y + 1}`]) if (all.has(b)) expect(joined.has(`${a}|${b}`), `${a} and ${b}`).toBe(true); }
  });
  it('walks by the keys that the plan promises', () => {
    const table: Record<string, string[]> = { // up, right, down, left
      start: ['-', '1', '-', 'M (coats)'], 1: ['-', '-', '2', 'start'], 2: ['T (sea)', '3', '-', '1'], 3: ['-', 'D', '2', '-'], D: ['X', '-', '3', 'T (arm)'], X: ['5 (beds)', '-', 'D', '4 (stones)'], 4: ['6', 'X (stones)', '-', '-'], 5: ['-', 'X (beds)', '-', '6'], 6: ['5', '-', '4', 'Y'], Y: ['-', '6', '8', '7'],
      7: ['-', 'Y', 'W', '-'], W: ['7', '-', 'Z', 'M'], 8: ['Y', '-', 'Z', '-'], Z: ['8', '9', 'T (home)', 'W'], M: ['-', 'W', 'start (coats)', '-'], 9: ['K (trail)', '-', '-', 'Z'], K: ['-', '9 (trail)', '-', '-'], T: ['Z (home)', 'D (arm)', '2 (sea)', 'P (sea)'], P: ['-', 'T (sea)', '-', '-'],
    };
    expect(Object.keys(table).sort()).toEqual(nodes.map(n => n.id).sort()); for (const n of nodes) expect(DIRS.map(d => { const w = ways(n.id).find(k => k.dir === d); return w ? w.to + (roads[w.road].gate ? ` (${roads[w.road].gate})` : '') : '-'; }), n.id).toEqual(table[n.id]);
    expect([THREE.back, THREE.onward]).toEqual([{ stop: 'start', dir: 'up' }, { stop: 'K', dir: 'left' }]);
  });
  it('is as long as the plan says, and the way home from the seat too', () => {
    expect(roads.map(r => `${r.a}-${r.b} ${squares(r.a, r.b)}`)).toEqual(['start-1 3', '1-2 4', '2-3 7', '3-D 8', 'D-X 2', 'X-4 3', 'X-5 6', '4-6 6', '5-6 5', '6-Y 4', 'Y-7 5', 'Y-8 2', '7-W 3', 'W-M 2', 'W-Z 7', '8-Z 3', 'Z-9 5', '9-K 5', 'M-start 7', '2-T 3', 'T-D 12', 'T-Z 2', 'T-P 5']);
    const home = (sea: 0 | 1) => { const w = route(at(sea, ...played), 'K', 'start')!; return [w.reduce((n, k) => n + roads[k.road].via.length + 1, 0), w.length, w.map(k => k.to).join(' ')]; }; expect(home(0)).toEqual([26, 5, '9 Z W M start']); expect(home(1)).toEqual([22, 6, '9 Z T 2 1 start']);
  });
});

describe('the sea on the board', () => {
  const all = everyState(THREE), none = (goal: Parameters<typeof cannotReach>[1]) => cannotReach(all, goal).size, sets = new Set([...all.values()].map(v => [...v.s.done].sort().join()));
  it('locks nobody in: all 336 states of lamps, sea and place', () => {
    expect(all.size).toBe(336); expect(sets.size).toBe(15); expect(none(s => s.done.has('K'))).toBe(0); expect(none(s => s.done.size === 12)).toBe(0); for (const n of nodes) expect(none(s => s.at === n.id), `${n.id} out of reach for good`).toBe(0);
  });
  it('asks for every place but the Cloakroom, one at a time, and lets the bed float after two', () => {
    const ends = [...all.values()].map(v => v.s).filter(s => s.done.has('K')), least = Math.min(...ends.map(s => s.done.size)); expect(least).toBe(11); expect([...new Set(ends.filter(s => s.done.size === 11).map(s => [...s.done].sort().join(' ')))]).toEqual(['1 2 3 4 5 6 7 8 9 D K']);
    for (const [i, id] of played.entries()) if (i && id !== 'M' && id !== 'K') { const r = reached(at(0, ...played.slice(0, i))); expect(played.filter(k => k !== 'M' && r.has(k)), id).toEqual(played.slice(0, i + 1).filter(k => k !== 'M')); }
    for (const lit of ['1 2 3 D 4 6', '1 2 3 D 5 6 8', '1 2 3 D 5 6 7 9']) { const l = lit.split(' '), r = reached(at(0, ...l)); for (const id of ['4', '5', '6', ...l]) expect(r.has(id), `${id} with ${lit}`).toBe(true); } // from before that rule
    const bed = [...all.values()].map(v => v.s).filter(s => s.at === 'T'); expect(Math.min(...bed.map(s => s.done.size))).toBe(2); expect(bed.every(s => s.sea === 1)).toBe(true);
  });
  it('is turned by each lamp: high, high, low, high, low until he is over the beds, then by turns, and at the end it is there', () => {
    let sea: 0 | 1 = 0; const lay = (...ids: string[]) => ids.map(k => (sea = THREE.seaAfter(k, sea))); expect(lay('1', '2', '3', 'D', '4', '5', '6', '7', '8', '9', 'K')).toEqual([1, 1, 0, 1, 0, 0, 1, 0, 1, 0, 1]); expect(THREE.seaAfter('9', 1)).toBe(0);
  });
  it('is left alone by the two houses: a gift there turns nothing', () => { for (const k of ['T', 'P']) for (const sea of [0, 1] as const) expect(THREE.seaAfter(k, sea), `${k} ${sea}`).toBe(sea); });
  it('decides between the stones and the beds, and nothing else on land', () => {
    const p = (sea: 0 | 1) => at(sea, '1', '2', '3', 'D', '4'); expect([0, 1].map(s => [roadOpen(p(s as 0 | 1), road('X', '4')), roadOpen(p(s as 0 | 1), road('X', '5'))])).toEqual([[true, false], [false, true]]); expect(reached(p(0)).has('5')).toBe(true); expect(reached(p(1)).has('4')).toBe(true);
    for (const r of roads) if (!r.gate || THREE.gates[r.gate].sea === undefined) expect(roadOpen(at(0, ...played), r), `${r.a}-${r.b}`).toBe(roadOpen(at(1, ...played), r)); expect([0, 1].map(s => roadOpen(at(s as 0 | 1, '1', '2', '3', 'D', '4', '5', '6', '7'), road('Y', '8')))).toEqual([true, true]);
  });
  it('is called with the bell: only once he has it, and not out on the water', () => { expect(THREE.bell(at(1, '1', '2', '3'), '3')).toBe('none'); const p = at(1, '1', '2', '3', 'D'); expect(nodes.map(n => THREE.bell(p, n.id)).filter(k => k === 'out').length).toBe(2); expect([THREE.bell(p, 'T'), THREE.bell(p, 'P'), THREE.bell(p, 'X'), THREE.bell(p, 'start')]).toEqual(['out', 'out', 'here', 'here']); });
  it('is worked out where nothing is kept, and never lies low under somebody who is out on it', () => {
    const lay = (n: number, spot = 'start', kept?: unknown) => THREE.seaOf(new Set(played.slice(0, n)), spot, kept); expect([0, 1, 2, 3, 4, 5, 6, 7, 8].map(n => lay(n))).toEqual([0, 1, 1, 0, 1, 0, 0, 1, 0]); expect([lay(4, 'X', 0), lay(3, 'X', 1), lay(3, 'T', 0), lay(0, 'P')]).toEqual([0, 1, 1, 1]); for (const bad of [2, '1', null, NaN, {}, -1]) expect(lay(3, 'start', bad)).toBe(0);
  });
  it('carries him on four roads, one of them long', () => { expect(roads.filter(r => r.takes).map(r => `${r.a}-${r.b}`)).toEqual(['2-T', 'T-D', 'T-Z', 'T-P']); expect(road('T', 'D').takes).toBe(6); });
});

describe('the hill that is not a hill', () => {
  const p = at(1, '1', '2'), k = roads.indexOf(road('T', 'P'));
  it('can be sailed to and nothing says so, until he has been there', () => { expect(reached(p).has('P')).toBe(true); expect([THREE.hushed(p, k), THREE.secret(p, 'P')]).toEqual([true, true]); const been = { ...p, walked: new Set([k]) }; expect([THREE.hushed(been, k), THREE.secret(been, 'P')]).toEqual([false, false]); });
  it('is the only one of its kind', () => { expect(nodes.filter(n => n.hidden).map(n => n.id)).toEqual(['P']); expect(roads.filter(r => r.quiet).length).toBe(1); for (const n of nodes) if (n.id !== 'P') expect(THREE.secret(at(1), n.id), n.id).toBe(false); });
});

describe('what the board says (docs/world3/plan.md 4.9)', () => {
  const why = (p: Progress, from: string, to: string) => reason(p, roads[ways(from).find(w => w.to === to)!.road], from), D4 = ['1', '2', '3', 'D'];
  it('says why a way is shut, and what the sea has to do with it', () => {
    expect(why(at(1, ...D4), 'X', '4')).toBe('The stones are under the sea.'); expect(why(at(0, ...D4), 'X', '5')).toBe('This road opens when somebody is up at 4.'); expect(why(at(0, ...D4, '4'), 'X', '5')).toBe('The beds are lying in the grass.'); expect(why(at(1, '1'), '2', 'T')).toBe('It is a bed. It would need a sea.'); expect(why(at(0, '1', '2', '3'), '2', 'T')).toBe('It is waiting for the sea to come up.');
    expect(why(at(0, ...D4), 'D', 'T')).toBe('The bed is lying in the grass.'); expect(why(at(1, ...D4), 'Z', 'T')).toBe('You can hear water down there. Not yet.'); expect(why(at(0, ...played), 'Z', 'T')).toBe('The bed is lying in the grass.'); expect(why(at(0), '1', '2')).toBe(THREE.shut); expect(THREE.shut).toBe('The road goes on when somebody is up here.');
    expect(why(at(0, '1'), '9', 'K')).toBe(THREE.shut); expect(why(at(0), 'start', 'M')).toBe(THREE.shut); expect(THREE.gates.trail.why(at(0), 'start')).toBe('Somebody very large used to sit here.'); expect(THREE.tide).toMatchObject({ ring: 'Ring for the sea', why: 'Not while you are out on it.' });
  });
  it('counts the places down, and says good morning', () => {
    const say = (...done: string[]) => TEXT.tally(played.filter(k => k !== 'K' && !done.includes(k)).length, done.includes('K'), at(0, ...done)); expect(say()).toBe('12 places still asleep'); expect(say(...played.slice(0, 10))).toBe('2 places still asleep'); expect(say(...played.slice(0, 11))).toBe('1 place still asleep'); expect(say(...played)).toBe('Good morning.'); expect(say(...played.filter(k => k !== '5'))).toBe('One lamp is still on.'); expect(say(...played.filter(k => !'5M'.includes(k)))).toBe('Two lamps are still on.');
  });
  it('has a line for whatever was left undone', () => { const { aside } = TEXT, end = played.filter(k => k !== '8'); expect(aside!(at(1, ...end), '8')).toBe('She found it without you. She would still like to show you.'); expect(aside!(at(1, '1', '2', '3', 'D', '5', '6'), '8')).toBe(''); expect(aside!(at(1, ...played), '8')).toBe(''); expect(aside!(at(0, ...played.slice(0, 11)), 'K')).toBe('She went to look for the sea. The sea went to look for her.'); expect(aside!(at(0, '1'), 'K')).toBe(''); });
  it('tells a reader how the sea lies, and nothing of the hill', () => { expect(TEXT.heard!(at(1))).toMatch(/high/); expect(TEXT.heard!(at(0))).toMatch(/low/); expect(JSON.stringify(TEXT.squares)).not.toMatch(/cup/i); });
  it('writes no dash and says nothing twice', () => { const lines = [...nodes.map(n => n.line), ...Object.values(TEXT.after), ...Object.values(TEXT.marks ?? {})].filter(Boolean), twice = lines.filter((l, i) => lines.indexOf(l) !== i); /* the cup has one line for before and after */ expect(twice).toEqual(['Somebody will be missing this.']); expect(lines.join(' ')).not.toMatch(/[\u2013\u2014]|undefined/); });
  it('the title and the cards after a level know the twelve places', () => {
    const recs = (ids: string[]) => Object.fromEntries(ids.map(k => [k, { done: true, time: 1, blooms: 0, motes: 0, relics: [] }])), first = levels.slice(0, WORLDS[2][0]).map(l => l.id), mine = levels.filter((_, i) => worldOf(i) === 2).map(l => l.id), d = (ids: string[]): SaveData => ({ records: recs([...first, ...ids]), at: 0 });
    expect(mine).toEqual(played.map(k => node(k).level)); expect(worldOpen(d([]), 2)).toBe(true); expect(worldOpen({ records: recs(first.filter(k => k !== 'legs')), at: 0 }, 2)).toBe(false); expect(greeting(d(['town']))).toMatch(/the sea is not/); expect(greeting(d(mine))).toBe('Good morning. She is sitting where she always sat.'); expect(greeting(d(mine.filter(k => k !== 'pears')))).toBe('One house still has its lamp on.'); expect(LANDS[2].name).toBe('The Homing Sea');
    const card = (ids: string[], level: string, opened: string[] = []) => endWords(d(ids), { level, first: true, best: 1, newBest: false, opened, gates: [], last: level === 'fathom', world: 2, untimed: false });
    expect(card(['town'], 'town', ['The Fleet of Beds'])).toEqual({ head: 'Somebody is up here', line: 'A new path is open: The Fleet of Beds.' }); expect(card(mine, 'fathom')).toEqual({ head: 'Good morning', line: 'The sea knew the way. It only needed a light left on.' }); expect(card(mine.filter(k => k !== 'cloaks'), 'pears').line).toBe('One house still has its lamp on.'); expect(card(mine, 'pears').line).toMatch(/last/);
  });
});

it('every moment of the preview is one that playing leads to', () => {
  const all = everyState(THREE); for (const [name, m] of Object.entries(MOMENTS)) {
    const p = { ...progressOf(saveOf(2, m), 2), lenient: false }, r = reached(p); expect([...p.done].sort(), name).toEqual([...m.done].sort()); expect(p.sea, name).toBe(m.sea); expect([...p.walked].map(THREE.roadName).sort(), name).toEqual([...m.walked].sort()); expect(over(p), name).toBe(m.done.includes('K')); for (const k of m.done) expect(r.has(k), `${name}: ${k}`).toBe(true);
    if (name !== 'left') expect(all.has(nameOf({ done: new Set(m.done.filter(k => played.includes(k))), sea: m.sea, at: m.at })), name).toBe(true);
  }
});

import { describe, expect, it } from 'vitest';
import type { SaveData } from '../src/contracts';
import { saveOf } from '../src/board/presets';
import type { Dir, Progress } from '../src/board/web';
import { TEXT } from '../src/boards/two/words';
import { MOMENTS } from '../src/boards/two/moments';
import { arrive, following, waiting } from '../src/boards/two/story';
import { TWO } from '../src/boards/two/web';
import { WORLDS, indexOfLevel, levels, worldOf } from '../src/level';
import { keepMarks, progressOf } from '../src/save';
import { endWords, greeting } from '../src/world-words';

const { nodes, roads, node, cells, ways, reached, route, choose, reason, gateOpen, played, islandsOf, over } = TWO;
const at = (...done: string[]): Progress => ({ done: new Set(done), walked: new Set() }), DIRS: Dir[] = ['up', 'right', 'down', 'left'], /* everything but 5, as some have it from before the levels opened in their order */ WAY = ['1', '2', 'N', '3', 'H', '4', 'R', 'K'];
const long = (p: Progress, a: string, b: string) => route(p, a, b)!.reduce((n, w) => n + roads[w.road].via.length + 1, 0), door = (g: string) => roads.find(r => r.gate === g)!;

describe('the web of World 2 (docs/world2-board.md 4.2 to 4.4)', () => {
  it('lies as it is drawn', () => {
    const map = new Map<string, string>(); for (const r of roads) for (const c of r.via) map.set(c.join(), r.gate === 'carpet' ? 'n' : r.gate === 'corner' ? 'c' : '+'); for (const n of nodes) map.set(`${n.x},${n.y}`, n.id === 'start' ? 'S' : n.id);
    expect(Array.from({ length: 9 }, (_, r) => Array.from({ length: 17 }, (_, c) => map.get(`${c},${r}`) ?? '.').join(' '))).toEqual([
      '. . . . B . . . . . . . . . . . .', '. . . . + . . . + + + N + + + + .', '+ + + + Y + + . + . . n . . . + .', '+ . . . + . + . 3 . . n . . . + .', '5 . K + R . 4 . + . . A . . + 2 .', '+ . . . . . + . + . . n . . + . .', '+ + + X + + + . + . . n . . + . .', '. . . + . . . + + . . n . . + . C', '. . . + + + + H . . . S + + 1 c c']); expect(map.size).toBe(67);
  });
  it('lets no two squares touch that are not joined by a road', () => {
    const joined = new Set<string>(), all = new Set<string>(); for (const r of roads) cells(r).forEach((c, i, a) => { all.add(c.join()); if (i) { joined.add(`${c}|${a[i - 1]}`); joined.add(`${a[i - 1]}|${c}`); } });
    for (const a of all) { const [x, y] = a.split(',').map(Number); for (const b of [`${x + 1},${y}`, `${x},${y + 1}`]) if (all.has(b)) expect(joined.has(`${a}|${b}`), `${a} and ${b}`).toBe(true); }
  });
  it('walks by the keys that the plan promises', () => {
    const table: Record<string, string[]> = { // up, right, down, left
      start: ['A (carpet)', '1', '-', '-'], 1: ['2', 'C (corner)', '-', 'start'], 2: ['N', '-', '-', '1'], N: ['-', '2', 'A (carpet)', '3'], A: ['N (carpet)', '-', 'start (carpet)', '-'], 3: ['N', '-', 'H', '-'], H: ['3', '-', '-', 'X'], X: ['-', '4', 'H', '5'],
      4: ['Y', '-', 'X', '-'], 5: ['Y', '-', 'X', '-'], Y: ['B', '4', 'R', '5'], B: ['-', '-', 'Y', '-'], R: ['Y', '-', '-', 'K (ladder)'], K: ['-', 'R (ladder)', '-', '-'], C: ['-', '-', '1 (corner)', '-'],
    };
    expect(Object.keys(table).sort()).toEqual(nodes.map(n => n.id).sort());
    for (const n of nodes) expect(DIRS.map(d => { const w = ways(n.id).find(k => k.dir === d); return w ? w.to + (roads[w.road].gate ? ` (${roads[w.road].gate})` : '') : '-'; }), n.id).toEqual(table[n.id]);
    expect([TWO.back, TWO.onward]).toEqual([{ stop: 'start', dir: 'down' }, { stop: 'K', dir: 'up' }]);
  });
  it('is joined in its own way: the house on the pillar lies between the fortress and the start, one behind the choice, one off the very first place', () => {
    const next = (id: string) => ways(id).map(w => w.to).sort(); expect(next('A')).toEqual(['N', 'start']); expect(next('B')).toEqual(['Y']); expect(next('C')).toEqual(['1']);
  });
  it('opens one place at a time, in the order they are counted: the water, then the garden, then the reef', () => {
    played.forEach((_, i) => { const r = reached(at(...played.slice(0, i))); expect(played.filter(k => r.has(k))).toEqual(played.slice(0, i + 1)); }); expect(reason(at(...played.slice(0, 5)), roads[ways('X').find(w => w.to === '5')!.road], 'X')).toBe('This road opens when it is night at 4.');
  });
  it('keeps the end open for whoever went round 4 or 5 before that rule', () => {
    for (const other of ['4', '5']) { const p = at(...played.filter(k => k !== other)); expect(reached(p).has('K')).toBe(true); expect(TWO.passed(p, other)).toBe(true); expect(reached(p).has(other)).toBe(true); }
  });
  it('never blocks, in every order there is, with the corner open or shut', () => {
    const seen = new Set<string>(), todo: [string[], boolean][] = [[[], false]]; let least = 99; while (todo.length) {
      const [d, corner] = todo.pop()!, key = `${d.slice().sort()} ${corner}`; if (seen.has(key)) continue; seen.add(key); const p = { ...at(...d), gates: new Set(corner ? ['corner'] : []) }, r = reached(p), next = played.filter(k => r.has(k) && !d.includes(k)); if (d.length < 9) expect(next.length, key).toBeGreaterThan(0); else if (corner) expect(r.size).toBe(nodes.length);
      if (d.includes('K')) least = Math.min(least, d.length); for (const k of next) todo.push([[...d, k], corner]); if (d.includes('3')) todo.push([d, true]);
    }
    expect([seen.size, [...seen].filter(k => k.endsWith('false')).length, least]).toEqual([16, 10, 9]);
  });
  it('is as long as the plan says: the carpet home is half the old road, and the fork costs two squares', () => {
    const p = at(...played); expect(long(p, 'N', 'start')).toBe(7); expect([0, 1, 2].reduce((n, k) => n + roads[k].via.length + 1, 0)).toBe(15); expect(long(p, 'X', '4') + long(p, '4', 'Y')).toBe(9); expect(long(p, 'X', '5') + long(p, '5', 'Y')).toBe(11); expect(route(p, 'H', '1')!.map(w => w.to)).toEqual(['3', 'N', 'A', 'start', '1']);
  });
  it('says why a way is shut, and what stands in it', () => {
    const p = at('1'), of = (from: string, to: string) => { const r = roads[ways(from).find(w => w.to === to)!.road]; return reason(p, r, from); };
    expect(of('start', 'A')).toMatch(/^A brass peg/); expect(of('N', 'A')).toMatch(/when it is night here/); expect(of('1', 'C')).toMatch(/cannot yawn alone/); expect(of('R', 'K')).toMatch(/nothing to hold on to yet/); expect(reason(p, roads[2])).toBe(TWO.shut); expect(TWO.gates.corner.head).toBe('The Paperweight');
  });
  it('hides one house, and only that', () => { expect(nodes.filter(n => n.hidden).map(n => n.id)).toEqual(['C']); expect(reached(at(...played)).has('C')).toBe(false); expect(gateOpen(at(...played), door('corner'))).toBe(false); expect(choose({ ...at('1'), gates: new Set(['corner']) }, '1', 'right')?.to).toBe('C'); });
});

describe('Number One and the stone on the corner', () => {
  const play = () => { const p: Progress = { ...at(), marks: new Set(), gates: new Set() }; return { p, light: (...ids: string[]) => ids.forEach(k => p.done.add(k)), stop: (id: string) => { const a = arrive(id, p); for (const k of a?.marks ?? []) p.marks!.add(k); for (const g of a?.gates ?? []) p.gates!.add(g); return a?.marks.join() ?? ''; } }; };
  it('met, led and brought to the first place; the corner opens once', () => {
    const { p, light, stop } = play(); expect(stop('start')).toBe(''); expect(stop('1')).toBe('stone'); expect(stop('1')).toBe(''); light('1', '2', 'N'); expect(waiting(p)).toBe(false); expect(stop('H')).toBe(''); light('3'); expect(waiting(p)).toBe(true); expect(stop('1')).toBe('');
    expect(stop('H')).toBe('sheep'); expect([waiting(p), following(p)]).toEqual([false, true]); for (const k of ['3', 'N', 'A', 'start', 'H']) expect(stop(k), k).toBe(''); expect(reached(p).has('C')).toBe(false);
    expect(stop('1')).toBe('asleep'); expect(following(p)).toBe(false); expect(reached(p).has('C')).toBe(true); for (const k of ['1', 'H', '1']) expect(stop(k), k).toBe('');
  });
  it('she does not lie down where it is still day', () => { const { p, light, stop } = play(); light('3', 'H'); stop('1'); expect(stop('H')).toBe('sheep'); expect(stop('1')).toBe(''); expect(gateOpen(p, door('corner'))).toBe(false); light('1'); expect(stop('1')).toBe('asleep'); });
  it('is kept in the save under names of its own', () => {
    const d = saveOf(1, MOMENTS.led); expect(d.open).toEqual(expect.arrayContaining(['mark:two.stone', 'mark:two.sheep', 'house:two.A'])); expect(following(progressOf(d, 1))).toBe(true); keepMarks(d, 1, ['asleep'], ['corner']); keepMarks(d, 1, ['asleep'], ['corner']); expect(d.open!.filter(o => /asleep|corner/.test(o))).toEqual(['mark:two.asleep', 'gate:two.corner']); const p = progressOf(d, 1); expect([following(p), reached(p).has('C')]).toEqual([false, true]);
  });
});

describe('what the board says', () => {
  it('counts the places down, and says good night only once he has come on foot', () => {
    const say = (p: Progress) => TEXT.tally(played.filter(k => k !== 'K' && !p.done.has(k)).length, p.done.has('K'), p), end = { marks: new Set(['over']) }; expect(say(at())).toBe('8 places still wide awake'); expect(say(at(...played.slice(0, 7)))).toBe('1 place still wide awake'); expect(say(at(...played.slice(0, 8)))).toBe('Only he is awake now.');
    expect(say({ ...at(...played), ...end })).toBe('Good night.'); expect(say({ ...at(...WAY), ...end })).toBe('One place is still in daylight.'); expect(say({ ...at('R', 'H', '4', 'K'), ...end })).toBe('Five places are still wide awake.'); expect(say(at('R', 'H', '4', 'K'))).toBe('5 places still wide awake');
  });
  it('has a line for whatever was left undone', () => {
    const { aside } = TEXT, end = (done: string[], ...more: string[]): Progress => ({ ...at(...done), marks: new Set(['over', ...more]) }); expect(aside!(end(WAY), 'K')).toMatch(/toe is sticking out/); expect(aside!(end([...played]), 'K')).toBe('An old sheep is still looking for her number.'); expect(aside!(end([...played], 'sheep', 'asleep'), 'K')).toBe('');
    const led = progressOf(saveOf(1, MOMENTS.led), 1); expect(aside!(led, '2')).toMatch(/not hers/); expect(aside!(led, '1')).toBe(''); expect(aside!(led, 'N')).toBe(''); expect(TEXT.heard!(led)).toMatch(/Number One is with you/); expect(TEXT.heard!(at())).toBe('');
    expect(aside!(at('R'), 'R')).toMatch(/Nobody has let down a rope yet/); expect(aside!(at('N', 'R'), 'R')).toBe(''); expect(aside!(at('K'), 'K')).toMatch(/on foot/);
    // She is in every closing scene. Whoever skipped her house on the old map finds her at home again, until her nights are free.
    expect(aside!(at('R', 'H', '4', 'K'), 'N')).toMatch(/went to see him asleep/); expect(aside!(at('N', 'K'), 'N')).toBe(''); expect(aside!(at('R'), 'N')).toBe(''); expect(TEXT.left).toMatch(/noon/);
  });
  it('the title and the cards after a level know the nine places', () => {
    const recs = (ids: string[]) => Object.fromEntries(ids.map(k => [k, { done: true, time: 1, blooms: 0, motes: 0, relics: [] }])), first = levels.slice(0, WORLDS[1][0]).map(l => l.id), mine = levels.filter((_, i) => worldOf(i) === 1).map(l => l.id), d = (ids: string[]): SaveData => ({ records: recs([...first, ...ids]), at: 0 });
    expect(mine).toEqual(played.map(k => node(k).level)); expect(greeting(d(['reef', 'hours', 'flats', 'legs']))).toBe('Old Vigil is asleep, but five places are still wide awake.'); expect(greeting(d(mine.filter(k => k !== 'toes')))).toBe('Old Vigil is asleep, but one place is still in daylight.'); expect(greeting(d(mine))).toMatch(/the sea is not/);
    const card = (ids: string[], level: string, opened: string[] = []) => endWords(d(ids), { level, first: true, best: 1, newBest: false, opened, gates: [], last: level === 'legs', world: 1, untimed: false });
    expect(card(['stare'], 'stare', ['Four Million Sheep'])).toEqual({ head: 'Night falls', line: 'A new path is open: Four Million Sheep.' }); expect(card(['stare', 'sheep', 'folds'], 'folds', ['The Forgetful Stones']).line).toBe('Every night she had saved is out of its drawer. A new path is open: The Forgetful Stones.');
    expect(card(mine.filter(k => k !== 'toes'), 'legs').head).toBe('Night falls'); expect(card(mine, 'legs').head).toBe('Good night'); expect(card(mine, 'toes').line).toMatch(/last bright place/); expect(card(mine.filter(k => k !== 'stare'), 'toes').line).toBe('One place is still in daylight.'); expect(card(['legs', 'reef', 'hours', 'flats', 'stare'], 'stare').line).toBe('Four places are still wide awake.');
  });
  it('writes no dash and says nothing twice', () => { const all = [...nodes.map(n => n.line), ...Object.values(TEXT.after), ...Object.values(TEXT.marks!)].filter(Boolean); expect(new Set(all).size).toBe(all.length); expect(all.join(' ')).not.toMatch(/[\u2013\u2014]|undefined/); });
});

it('every moment of the preview is one that playing leads to', () => {
  for (const [name, m] of Object.entries(MOMENTS)) {
    const p = { ...progressOf(saveOf(1, m), 1), lenient: false }, r = reached(p); expect([...p.done].sort(), name).toEqual([...m.done].sort()); expect(r.has(m.at), name).toBe(true); expect([...p.walked].map(TWO.roadName).sort(), name).toEqual([...m.walked].sort()); expect(over(p), name).toBe(!!m.marks?.includes('over'));
    if (!m.known) { for (const k of m.done) expect(r.has(k), `${name}: ${k}`).toBe(true); expect(islandsOf(p)).toEqual([]); } else expect(islandsOf(p).sort(), name).toEqual([...m.known].sort());
  }
  expect(indexOfLevel('stare')).toBe(WORLDS[1][0]);
});

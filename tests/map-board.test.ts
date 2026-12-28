import { describe, expect, it } from 'vitest';
import { NODES, PLAYED, ROADS, cells, choose, gateOpen, lets, node, passed, reached, reason, roadBy, roadName, roadOpen, route, stopOf, ways } from '../src/boards/one/web';
import type { Dir, Progress } from '../src/board/web';

const at = (...done: string[]): Progress => ({ done: new Set(done), walked: new Set() });
const bridge = ROADS.find(r => r.gate === 'bridge')!, door = ROADS.find(r => r.gate === 'door')!;

describe('World 1 board', () => {
  it('has its squares on a grid, one step at a time, and no two stops on one square', () => {
    for (const r of ROADS) { const c = cells(r); for (let i = 1; i < c.length; i++) expect(Math.abs(c[i][0] - c[i - 1][0]) + Math.abs(c[i][1] - c[i - 1][1]), `${r.a}-${r.b}`).toBe(1); }
    const all = [...NODES.map(n => `${n.x},${n.y}`), ...ROADS.flatMap(r => r.via.map(v => v.join()))]; expect(new Set(all).size).toBe(all.length);
  });
  it('leaves every stop by a different side for each road', () => { for (const n of NODES) { const d = ways(n.id).map(w => w.dir); expect(new Set(d).size, n.id).toBe(d.length); } });
  it('starts with one lamp to light, then forks', () => { expect([...reached(at())].sort()).toEqual(['1', 'start']); expect([...reached(at('1'))].sort()).toEqual(['1', '2', '3', 'X', 'start']); });
  it('reaches the fortress by either branch', () => { for (const way of ['2', '3']) expect(reached(at('1', way)).has('N')).toBe(true); expect(reached(at('1')).has('N')).toBe(false); });
  it('keeps the bridge turned away until the fortress is done', () => {
    const p = at('1', '3'); expect(gateOpen(p, bridge)).toBe(false); expect(roadOpen(p, bridge)).toBe(false); expect(choose(p, 'X', 'right')?.to).toBe('Z'); expect(reason(p, bridge)).toMatch(/bridge/); expect(route(p, 'X', 'Z')).toBeNull();
    expect(route(at('1', '3', 'N'), 'X', '5')!.map(w => w.to)).toEqual(['Z', '5']);
  });
  it('opens the Keep once 5, 6 and the fortress are lit, and says which is missing', () => {
    expect(gateOpen(at('1', '3', 'N', '5'), door)).toBe(false); expect(reason(at('1', '3', 'N', '5'), door)).toMatch(/Light 6/); expect(reached(at('1', '3', 'N', '5', '6')).has('K')).toBe(true);
  });
  it('never blocks: whatever order is played, there is always a next lamp until the Keep', () => {
    const p = at(); for (let i = 0; i < 20 && !p.done.has('K'); i++) { const next = PLAYED.filter(k => !p.done.has(k) && reached(p).has(k)); expect(next.length).toBeGreaterThan(0); p.done.add(next[(i * 7) % next.length]); } expect(p.done.has('K')).toBe(true);
    expect(node('K').kind).toBe('castle');
  });
  it('walks by the keys that docs/world1-board.md promises', () => {
    const want: Record<string, [string?, string?, string?, string?]> = { // up, right, down, left
      start: [, '1'], 1: [, 'X', , 'start'], X: ['3', 'Z', '1', '2'], 2: [, 'X', , 'A'], A: ['Y', , '2'], 3: ['Y', 'X'], Y: ['4', 'N', '3', 'A'], N: [, , , 'Y'], 4: [, 'Y', , 'B'], B: [, '4'],
      Z: ['5', '6', 'C', 'X'], C: ['Z'], 5: [, 'W', , 'Z'], 6: [, 'W', , 'Z'], W: ['K', '6', '5'], K: [, 'W'],
    };
    expect(Object.keys(want).sort()).toEqual(NODES.map(n => n.id).sort());
    for (const n of NODES) for (const [i, dir] of (['up', 'right', 'down', 'left'] as Dir[]).entries()) expect(ways(n.id).find(w => w.dir === dir)?.to, `${n.id} ${dir}`).toBe(want[n.id][i]);
  });
  it('guesses what a key means only when a single open way ends up there', () => {
    expect(choose(at('1'), '1', 'up')?.to).toBe('X'); expect(choose(at(), '1', 'up')).toBeNull(); expect(choose(at(), 'start', 'left')).toBeNull();
    const all = at(...PLAYED); expect(choose(all, 'K', 'down')?.to).toBe('W'); for (const n of NODES) for (const dir of ['up', 'right', 'down', 'left'] as Dir[]) { const w = choose(all, n.id, dir); if (w) expect(roadOpen(all, ROADS[w.road])).toBe(true); }
  });
  it('takes the shortest open walk, and none where a road is shut', () => {
    const all = at(...PLAYED); expect(route(all, 'start', 'N')!.map(w => w.to)).toEqual(['1', 'X', '3', 'Y', 'N']); expect(route(all, 'N', 'N')).toEqual([]); expect(route(all, '5', '6')!.map(w => w.to)).toEqual(['Z', '6']);
    expect(route(at('1'), '2', 'A')).toBeNull();
    for (const n of NODES) for (const m of NODES) expect(route(all, n.id, m.id), `${n.id} to ${m.id}`).not.toBeNull();
  });
  it('lets him through no place he can play, and to the Nest by either of two', () => {
    const p: Progress = { ...at('1'), lenient: true }; for (const id of ['2', '3', '4', 'N', '5', '6']) expect(lets(p, id), id).toBe(false); expect(reached(p).has('3')).toBe(true); expect(reached(p).has('N')).toBe(false);
    for (const id of ['2', '3']) { const q: Progress = { ...at('1', id), lenient: true }; expect(reached(q).has('N'), id).toBe(true); expect(reached(q).has('Z')).toBe(false); }
    expect(reached({ ...at(), lenient: true }).size).toBe(2);
  });
  it('keeps an old save going: a stop that lets him pass, and a bridge that has turned', () => {
    const p: Progress = { ...at('1'), pass: new Set(['3']), gates: new Set(['bridge']) }; expect(reached(p).has('N')).toBe(true); expect(reached(p).has('5')).toBe(true); expect(reached(p).has('K')).toBe(false); expect(p.done.has('3')).toBe(false);
  });
  it('can always walk back: from every stop he can reach there is a way to the start', () => {
    // Every set of finished places that playing can lead to.
    const seen = new Set<string>(), todo: string[][] = [[]]; while (todo.length) {
      const done = todo.pop()!, key = done.slice().sort().join(); if (seen.has(key)) continue; seen.add(key);
      for (const lenient of [false, true]) { const p = { ...at(...done), lenient }, r = reached(p); for (const id of r) expect(route(p, id, 'start'), `${id} with ${key}`).not.toBeNull(); if (!lenient) for (const id of PLAYED) if (r.has(id) && !p.done.has(id)) todo.push([...done, id]); }
    }
    expect(seen.size).toBeGreaterThan(30);
  });
  it('marks a place he walked past, and names roads and stops for the save', () => {
    expect(passed(at('1', '3', 'N'), '2')).toBe(true); expect(passed(at('1'), '2')).toBe(false); expect(passed(at('1', '2'), '2')).toBe(false); ROADS.forEach((_, i) => expect(roadBy(roadName(i))).toBe(i)); expect(roadBy('no-road')).toBe(-1); expect(stopOf('nest')).toBe('N'); expect(stopOf('reef')).toBe('');
  });
});

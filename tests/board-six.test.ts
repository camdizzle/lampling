import { describe, expect, it } from 'vitest';
import type { SaveData } from '../src/contracts';
import { saveOf } from '../src/board/presets';
import type { Dir, Progress } from '../src/board/web';
import { LANDS } from '../src/boards';
import { SIX } from '../src/boards/six/web';
import { TEXT } from '../src/boards/six/words';
import { FIVE } from '../src/boards/five/web';
import { WEBS } from '../src/boards/webs';
import { BOARD_MUSIC } from '../src/audio-boards';
import { BOOK } from '../src/audio-noon';
import { HOUSES } from '../src/houses';
import { COLD_IDS, WORLDS, levels, worldOf } from '../src/level';
import { houseRoom } from '../src/levels/houses';
import { progressOf, record, worldOpen } from '../src/save';
import { create } from '../src/sim';
import { useLevel } from '../src/level';
import { worlds } from '../src/worlds';
import { greeting } from '../src/world-words';
import { cannotReach, everyState } from './board-walk';

const { nodes, roads, node, ways, reached, route, played, over } = SIX, DIRS: Dir[] = ['up', 'right', 'down', 'left'], at = (...done: string[]): Progress => ({ done: new Set(done), walked: new Set() });

describe('the web of World 6', () => {
  it('lies as it is drawn', () => {
    const map = new Map<string, string>(); for (const r of roads) for (const c of r.via) map.set(c.join(), r.gate ? '=' : '+'); for (const n of nodes) map.set(`${n.x},${n.y}`, n.id === 'start' ? 'S' : n.id);
    expect(Array.from({ length: SIX.rows }, (_, r) => Array.from({ length: SIX.cols }, (_, c) => map.get(`${c},${r}`) ?? '.').join(' ').trimEnd())).toEqual([
      '. . . . . . . . . . . . . . . . .', '= = 9 + + + 10 + + + W + + + K . .', '= . . . . . . . . . . . . . . . .', '= . . . . . . . . . . . . . . . .', '= . . . . . . . . . . . . . . . .', '8 = = = C + + + 7 + + + 6 + + 5 .',
      '. . . . + . . . . . . . . . . + .', '. . . . B . . . . . . A . . . + .', '. . . . . . . . . . . + . . . + .', 'S + 1 + + 2 + + 3 + + D + + + 4 .', '. . . . . . . . . . . . . . . . .'].map(l => l.replace(/^= = 9/, '+ + 9').replace(/^= \./, '+ .')));
  });
  it('walks by the keys its picture promises', () => {
    const table: Record<string, string> = { start: '- 1 - -', 1: '- 2 - start', 2: '- 3 - 1', 3: '- D - 2', D: 'A 4 - 3', A: '- - D -', 4: '5 - - D', 5: '- - 4 6', 6: '- 5 - 7', 7: '- 6 - C', C: '- 7 B 8', B: 'C - - -', 8: '9 C - -', 9: '- 10 - 8', 10: '- W - 9', W: '- K - 10', K: '- - - W' };
    expect(Object.keys(table).sort()).toEqual(nodes.map(n => n.id).sort()); for (const n of nodes) expect(DIRS.map(d => ways(n.id).find(k => k.dir === d)?.to ?? '-').join(' '), n.id).toBe(table[n.id]);
    expect([SIX.back, SIX.onward]).toEqual([{ stop: 'start', dir: 'left' }, { stop: 'K', dir: 'right' }]);
  });
  it('asks for every place, strictly one after the other', () => {
    for (const [i, id] of played.entries()) { const r = reached(at(...played.slice(0, i))); expect(played.filter(k => r.has(k)), id).toEqual(played.slice(0, i + 1)); }
    const all = everyState(SIX), none = (goal: Parameters<typeof cannotReach>[1]) => cannotReach(all, goal).size; expect(none(s => s.done.has('K'))).toBe(0); for (const n of nodes) expect(none(s => s.at === n.id), `${n.id} out of reach for good`).toBe(0);
    for (const v of all.values()) if (v.s.done.has('K')) expect(played.every(k => v.s.done.has(k))).toBe(true);
  });
  it('has a drift across the road until the House of Held Breath lets go', () => {
    const past = ['8', '9', '10', 'W', 'K'], before = reached(at('1', '2', '3', 'D', '4', '5', '6', '7')); expect(past.filter(k => before.has(k))).toEqual([]); const after = at(...played.slice(0, played.indexOf('C') + 1)); expect(reached(after).has('8')).toBe(true); expect(route(after, '8', 'start')).not.toBeNull();
  });
  it('has its houses beside the road: neither is needed, each opens with the lamp before it', () => {
    const r = (n: number) => reached(at(...played.slice(0, n))), D = played.indexOf('D'), C = played.indexOf('C'); expect([r(D).has('A'), r(D + 1).has('A'), r(C).has('B'), r(C + 1).has('B')]).toEqual([false, true, false, true]); expect(over(at(...played))).toBe(true);
  });
  it('is not far from end to end once it is lit', () => { const w = route(at(...played), 'K', 'start')!; expect(w.reduce((n, k) => n + roads[k.road].via.length + 1, 0)).toBeLessThan(54); });
});

describe('World 6 in the game', () => {
  it('is on, comes last, and has its fourteen places in the order of its board', () => { expect(WEBS[5]).toBe(SIX); expect(SIX.played.map(k => node(k).level)).toEqual(COLD_IDS); expect(levels.slice(WORLDS[5][0], WORLDS[5][1] + 1).map(l => l.id)).toEqual(COLD_IDS); expect(levels.length - 1).toBe(WORLDS[5][1]); });
  it.each(COLD_IDS)('%s: a world to draw, a piece to play, and one name in all places', id => { const l = levels.find(q => q.id === id)!, n = nodes.find(q => q.level === id)!; expect(worlds[id]).toBeDefined(); expect(BOOK[id]).toBeDefined(); expect(n.name).toBe(l.name); expect(l.line.length).toBeGreaterThan(4); expect(worldOf(levels.indexOf(l))).toBe(5); });
  it('its board, its encounters and its houses have music and rooms', () => { for (const id of ['pip', 'stove', 'globes', LANDS[5].music]) expect(BOOK[id], id).toBeDefined(); expect(BOARD_MUSIC[LANDS[5].music].places.slice().sort()).toEqual([...played, 'A', 'B'].sort()); for (const k of ['stove', 'globes'] as const) { expect(HOUSES[k]).toBeDefined(); expect(houseRoom(k)).not.toBeNull(); expect(worlds[k]).toBeDefined(); } });
  it('has something to say of every stop', () => { for (const n of nodes) if (n.kind !== 'start' && n.kind !== 'square') expect(TEXT.after?.[n.id], n.id).toBeTruthy(); });
  it('opens with the last lamp of World 5, and not before', () => {
    const d: SaveData = saveOf(4, { done: FIVE.played.filter(k => k !== 'K'), at: '9', walked: [], relics: {}, marks: [], gates: [] } as never); expect(worldOpen(d, 5)).toBe(false); const k = levels.findIndex(l => l.id === FIVE.node('K').level); useLevel(k); const r = record(d, k, create()); expect(worldOpen(d, 5)).toBe(true); expect(r.opened.map(i => levels[i].id)).toContain('rink'); expect(progressOf(d, 5).done.size).toBe(0); expect(greeting(d)).toBe('The sky is dry. It has been put back.');
  });
});

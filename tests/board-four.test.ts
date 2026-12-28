import { describe, expect, it } from 'vitest';
import type { SaveData } from '../src/contracts';
import { saveOf } from '../src/board/presets';
import type { Dir, Progress } from '../src/board/web';
import { LANDS } from '../src/boards';
import { FOUR } from '../src/boards/four/web';
import { TEXT } from '../src/boards/four/words';
import { THREE } from '../src/boards/three/web';
import { WEBS } from '../src/boards/webs';
import { BOARD_MUSIC } from '../src/audio-boards';
import { BOOK } from '../src/audio-noon';
import { HOUSES } from '../src/houses';
import { TALL_IDS, WORLDS, levels, worldOf } from '../src/level';
import { houseRoom } from '../src/levels/houses';
import { progressOf, record, worldOpen } from '../src/save';
import { create } from '../src/sim';
import { useLevel } from '../src/level';
import { worlds } from '../src/worlds';
import { greeting } from '../src/world-words';
import { cannotReach, everyState } from './board-walk';

const { nodes, roads, node, ways, reached, route, played, over } = FOUR, DIRS: Dir[] = ['up', 'right', 'down', 'left'], at = (...done: string[]): Progress => ({ done: new Set(done), walked: new Set() });

describe('the web of World 4', () => {
  it('lies as it is drawn', () => {
    const map = new Map<string, string>(); for (const r of roads) for (const c of r.via) map.set(c.join(), r.gate ? '=' : '+'); for (const n of nodes) map.set(`${n.x},${n.y}`, n.id === 'start' ? 'S' : n.id);
    expect(Array.from({ length: FOUR.rows }, (_, r) => Array.from({ length: FOUR.cols }, (_, c) => map.get(`${c},${r}`) ?? '.').join(' ').trimEnd())).toEqual([
      '. . . . . . . . . . . . . . . . .', '. . . . . . . . K + + . . . . . .', '. . . . . . . . . . + 6 + + M . .', '. . A + + D + + + . . . . . + . .', '. . . . . . . . + . . . . . + . .', 'S + + 1 + + + + X + + 4 + + 5 . .', '. . . + . . . . + . . = . . . . .', '. . . + . . . . + . . = . . . . .', '. . . + 2 + + + 3 . . = = B . . .', '. . . . . . . . . . . . . . . . .']);
  });
  it('walks by the keys its picture promises', () => {
    const table: Record<string, string> = { start: '- 1 - -', 1: '- X 2 start', 2: '- 3 - 1', 3: 'X - - 2', X: 'D 4 3 1', D: '- X - A', A: '- D - -', 4: '- 5 B X', B: '- - - 4', 5: 'M - - 4', M: '- - 5 6', 6: '- M - K', K: '- 6 - -' };
    expect(Object.keys(table).sort()).toEqual(nodes.map(n => n.id).sort()); for (const n of nodes) expect(DIRS.map(d => ways(n.id).find(k => k.dir === d)?.to ?? '-').join(' '), n.id).toBe(table[n.id]);
    expect([FOUR.back, FOUR.onward]).toEqual([{ stop: 'start', dir: 'left' }, { stop: 'K', dir: 'up' }]);
  });
  it('asks for every place, strictly one after the other', () => {
    for (const [i, id] of played.entries()) { const r = reached(at(...played.slice(0, i))); expect(played.filter(k => r.has(k)), id).toEqual(played.slice(0, i + 1)); }
    const all = everyState(FOUR), none = (goal: Parameters<typeof cannotReach>[1]) => cannotReach(all, goal).size; expect(none(s => s.done.has('K'))).toBe(0); for (const n of nodes) expect(none(s => s.at === n.id), `${n.id} out of reach for good`).toBe(0);
    for (const v of all.values()) if (v.s.done.has('K')) expect(played.every(k => v.s.done.has(k))).toBe(true);
  });
  it('has its houses beside the road: neither is needed, each opens with the lamp before it', () => {
    const r = (...d: string[]) => reached(at(...d)); expect(r('1', '2', '3').has('A')).toBe(false); expect(r('1', '2', '3', 'D').has('A')).toBe(true); expect(r('1', '2', '3', 'D').has('B')).toBe(false); expect(r('1', '2', '3', 'D', '4').has('B')).toBe(true); expect(over(at(...played))).toBe(true);
  });
  it('is not far from end to end once it is lit', () => { const w = route(at(...played), 'K', 'start')!; expect(w.reduce((n, k) => n + roads[k.road].via.length + 1, 0)).toBeLessThan(32); });
});

describe('World 4 in the game', () => {
  it('is on, comes last, and has its nine places in the order of its board', () => { expect(WEBS[3]).toBe(FOUR); expect(FOUR.played.map(k => node(k).level)).toEqual(TALL_IDS); expect(levels.slice(WORLDS[3][0], WORLDS[3][1] + 1).map(l => l.id)).toEqual(TALL_IDS); expect(levels.length - 1).toBe(WORLDS[3][1]); });
  it.each(TALL_IDS)('%s: a world to draw, a piece to play, and one name in all places', id => { const l = levels.find(q => q.id === id)!, n = nodes.find(q => q.level === id)!; expect(worlds[id]).toBeDefined(); expect(BOOK[id]).toBeDefined(); expect(n.name).toBe(l.name); expect(l.line.length).toBeGreaterThan(4); expect(worldOf(levels.indexOf(l))).toBe(3); });
  it('its board, its encounters and its houses have music and rooms', () => { for (const id of ['bees', 'foulfair', 'nose', 'post', 'drawers', LANDS[3].music]) expect(BOOK[id], id).toBeDefined(); expect(BOARD_MUSIC[LANDS[3].music].places.slice().sort()).toEqual([...played, 'A', 'B'].sort()); for (const k of ['post', 'drawers'] as const) { expect(HOUSES[k]).toBeDefined(); expect(houseRoom(k)).not.toBeNull(); expect(worlds[k]).toBeDefined(); } });
  it('has something to say of every stop', () => { for (const n of nodes) if (n.kind !== 'start' && n.kind !== 'square') expect(TEXT.after?.[n.id], n.id).toBeTruthy(); });
  it('opens with the last lamp of World 3, and not before', () => {
    const d: SaveData = saveOf(2, { done: THREE.played.filter(k => k !== 'K'), at: '9', walked: [], relics: {}, marks: [], gates: [] } as never); expect(worldOpen(d, 3)).toBe(false); const k = levels.findIndex(l => l.id === THREE.node('K').level); useLevel(k); const r = record(d, k, create()); expect(worldOpen(d, 3)).toBe(true); expect(r.opened.map(i => levels[i].id)).toContain('grass'); expect(progressOf(d, 3).done.size).toBe(0); expect(greeting(d)).toBe('Good morning. She is sitting where she always sat.');
  });
});

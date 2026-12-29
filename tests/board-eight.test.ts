import { describe, expect, it } from 'vitest';
import type { SaveData } from '../src/contracts';
import { saveOf } from '../src/board/presets';
import type { Dir, Progress } from '../src/board/web';
import { LANDS } from '../src/boards';
import { EIGHT } from '../src/boards/eight/web';
import { STREETS, ends } from '../src/boards/eight/states';
import { TALE, TEXT } from '../src/boards/eight/words';
import { SEVEN } from '../src/boards/seven/web';
import { WEBS, webOf } from '../src/boards/webs';
import { BOARD_MUSIC } from '../src/audio-boards';
import { BOOK } from '../src/audio-noon';
import { DUSK_IDS, WORLDS, levels, useLevel, worldOf } from '../src/level';
import { ended, progressOf, record, worldOpen } from '../src/save';
import { create } from '../src/sim';
import { worlds } from '../src/worlds';
import { endWords, greeting } from '../src/world-words';
import { cannotReach, everyState } from './board-walk';

const { nodes, roads, node, ways, reached, route, played, over } = EIGHT, DIRS: Dir[] = ['up', 'right', 'down', 'left'], at = (...done: string[]): Progress => ({ done: new Set(done), walked: new Set() });

describe('the web of World 8', () => {
  it('lies as it is drawn', () => {
    const map = new Map<string, string>(); for (const r of roads) for (const c of r.via) map.set(c.join(), '+'); for (const n of nodes) map.set(`${n.x},${n.y}`, n.id === 'start' ? 'O' : n.id);
    expect(Array.from({ length: EIGHT.rows }, (_, r) => Array.from({ length: EIGHT.cols }, (_, c) => map.get(`${c},${r}`) ?? '.').join(' ').trimEnd())).toEqual([
      '. . . . . . . . . . . . . . . . .', '. . + + + S + + + + K . . . . . .', '. . + . . . . . . . . . . . . . .', '. . + . . . . . . . . . . . . . .', '. . + . . . . . . . . . . . . . .', '. . F + + + + 2 + + + 1 + + + A .',
      '. . . . . . . . . . . . . . . + .', '. . . . . . . . . . . . . . . + .', '. . . . . . . . . . . . . . . + .', 'O + + T + + N + + H + I + J + + .', '. . . . . . . . . . . . . . . . .']);
  });
  it('walks by the keys its picture promises', () => {
    const table: Record<string, string> = { start: '- T - -', T: '- N - start', N: '- H - T', H: '- I - N', I: '- J - H', J: '- A - I', A: '- - J 1', 1: '- A - 2', 2: '- 1 - F', F: 'S 2 - -', S: '- K - F', K: '- - - S' };
    expect(Object.keys(table).sort()).toEqual(nodes.map(n => n.id).sort()); for (const n of nodes) expect(DIRS.map(d => ways(n.id).find(k => k.dir === d)?.to ?? '-').join(' '), n.id).toBe(table[n.id]);
  });
  it('is the last board: a way back, and none onward', () => { expect(EIGHT.back).toEqual({ stop: 'start', dir: 'left' }); expect(EIGHT.onward).toBeUndefined(); expect(webOf(8)).toBeNull(); expect(TEXT.beyond).toContain('last world'); });
  it('asks for every place, strictly one after the other', () => {
    for (const [i, id] of played.entries()) { const r = reached(at(...played.slice(0, i))); expect(played.filter(k => r.has(k)), id).toEqual(played.slice(0, i + 1)); }
    const all = everyState(EIGHT), none = (goal: Parameters<typeof cannotReach>[1]) => cannotReach(all, goal).size; expect(none(s => s.done.has('K'))).toBe(0); for (const n of nodes) expect(none(s => s.at === n.id), `${n.id} out of reach for good`).toBe(0);
    for (const v of all.values()) if (v.s.done.has('K')) expect(played.every(k => v.s.done.has(k))).toBe(true); expect(over(at(...played))).toBe(true);
  });
  it('has the three hands one after another on the bridge, and no houses', () => { expect(['H', 'I', 'J'].map(k => node(k).level)).toEqual(['grasp', 'grope', 'clutch']); expect(new Set(['H', 'I', 'J'].map(k => node(k).y)).size).toBe(1); expect(nodes.some(n => n.kind === 'house')).toBe(false); });
  it('is not far from end to end once it is lit', () => { const w = route(at(...played), 'K', 'start')!; expect(w.reduce((n, k) => n + roads[k.road].via.length + 1, 0)).toBeLessThan(60); });
  it('has a turn for every road in its last scene, and none of it before', () => { expect(STREETS).toBe(roads.length); expect(Object.values(ends(at(...played.slice(0, -1)))).every(v => v === 0)).toBe(true); expect(Object.values(ends(at(...played))).every(v => v === 1)).toBe(true); });
});

describe('World 8 in the game', () => {
  it('is on, comes last, and has its eleven places in the order of its board', () => { expect(WEBS[7]).toBe(EIGHT); expect(played.map(k => node(k).level)).toEqual(DUSK_IDS); expect(levels.slice(WORLDS[7][0], WORLDS[7][1] + 1).map(l => l.id)).toEqual(DUSK_IDS); expect(levels.length - 1).toBe(WORLDS[7][1]); });
  it.each(DUSK_IDS)('%s: a world to draw, a piece to play, and one name in all places', id => { const l = levels.find(q => q.id === id)!, n = nodes.find(q => q.level === id)!; expect(worlds[id]).toBeDefined(); expect(BOOK[id]).toBeDefined(); expect(n.name).toBe(l.name); expect(l.line.length).toBeGreaterThan(4); expect(worldOf(levels.indexOf(l))).toBe(7); });
  it('its board has a tune with a part for every stop', () => { expect(LANDS[7].name).toBe('The Lampless Land'); expect(BOOK[LANDS[7].music]).toBeDefined(); expect(BOARD_MUSIC[LANDS[7].music].places.slice().sort()).toEqual([...played].sort()); });
  it('has something to say of every stop', () => { for (const n of nodes) if (n.kind !== 'start') expect(TEXT.after?.[n.id], n.id).toBeTruthy(); });
  it('opens with the last lamp of World 7, and not before', () => {
    const d: SaveData = saveOf(6, { done: SEVEN.played.filter(k => k !== 'K'), at: 'Q', walked: [], relics: {}, marks: [], gates: [] } as never); expect(worldOpen(d, 7)).toBe(false); const k = levels.findIndex(l => l.id === SEVEN.node('K').level); useLevel(k); const r = record(d, k, create()); expect(worldOpen(d, 7)).toBe(true); expect(r.opened.map(i => levels[i].id)).toContain('engines'); expect(progressOf(d, 7).done.size).toBe(0); expect(greeting(d)).toBe('The organ is playing. Some of it is even right.');
  });
  it('ends the game with its last lamp, and says so on the card, the title and the board', () => {
    const d: SaveData = saveOf(7, { done: played.filter(k => k !== 'K'), at: 'S', walked: [], relics: {}, marks: [], gates: [] } as never); expect(ended(d, 7)).toBe(false); expect(TALE.greeting(d)).toBeNull(); const k = levels.findIndex(l => l.id === 'darkhouse'); useLevel(k); const r = record(d, k, create()); expect(ended(d, 7)).toBe(true); expect(r.opened).toEqual([]); expect(worldOpen(d, 8)).toBe(false);
    expect(greeting(d)).toContain('you are the night light'); const c = endWords(d, { world: 7, last: true, first: true, opened: [] } as never); expect(c.head).toBe('You are the night light'); expect(c.line).toContain('That was the last level'); /* he came by a lamphook, and the worlds before are still dark */ expect(c.line).not.toContain('all eight worlds'); for (const l of levels) (d.records[l.id] ??= { done: true, time: 0, blooms: 0, motes: 0, relics: [] } as never).done = true; expect(endWords(d, { world: 7, last: true, first: true, opened: [] } as never).line).toContain('Every lamp in all eight worlds is lit'); expect(TEXT.tally(0, true, at(...played))).toBe('Every lamp here is lit. Good night.');
  });
});

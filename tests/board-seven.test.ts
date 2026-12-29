import { describe, expect, it } from 'vitest';
import type { SaveData } from '../src/contracts';
import { saveOf } from '../src/board/presets';
import type { Dir, Progress } from '../src/board/web';
import { LANDS } from '../src/boards';
import { SEVEN } from '../src/boards/seven/web';
import { TEXT } from '../src/boards/seven/words';
import { SIX } from '../src/boards/six/web';
import { WEBS } from '../src/boards/webs';
import { BOARD_MUSIC } from '../src/audio-boards';
import { BOOK } from '../src/audio-noon';
import { HOUSES } from '../src/houses';
import { PIPED_IDS, WORLDS, levels, worldOf } from '../src/level';
import { houseRoom } from '../src/levels/houses';
import { progressOf, record, worldOpen } from '../src/save';
import { create } from '../src/sim';
import { useLevel } from '../src/level';
import { worlds } from '../src/worlds';
import { greeting } from '../src/world-words';
import { cannotReach, everyState } from './board-walk';

const { nodes, roads, node, ways, reached, route, played, over } = SEVEN, DIRS: Dir[] = ['up', 'right', 'down', 'left'], at = (...done: string[]): Progress => ({ done: new Set(done), walked: new Set() });

describe('the web of World 7', () => {
  it('lies as it is drawn', () => {
    const map = new Map<string, string>(); for (const r of roads) for (const c of r.via) map.set(c.join(), r.gate ? '=' : r.takes ? '~' : '+'); for (const n of nodes) map.set(`${n.x},${n.y}`, n.id === 'start' ? 'S' : n.id);
    expect(Array.from({ length: SEVEN.rows }, (_, r) => Array.from({ length: SEVEN.cols }, (_, c) => map.get(`${c},${r}`) ?? '.').join(' ').trimEnd())).toEqual([
      '. . . . . . . . . . . . . . . . .', '. K ~ ~ ~ ~ Q + + F ~ ~ 9 + + + .', '. . . . . . . . . . . . . . . + .', '. . . . . . . . . . . . . . . + .', '. . . . . . . . + + + 7 ~ ~ ~ 8 .', '. . . . . . . . + . . . . . . . .',
      'A + 2 ~ ~ . B + 6 = = = = = = . .', '. . + . ~ . . . . . . . . . = W .', '. . + . ~ . . . . . . . . . . + .', 'S + 1 . ~ 3 + + 4 ~ ~ 5 + P + + .', '. . . . . . . . . . . . . . . . .']);
  });
  it('walks by the keys its picture promises', () => {
const table: Record<string, string> = { start: '- 1 - -', 1: '2 - - start', 2: '- 3 1 A', A: '- 2 - -', 3: '- 4 - 2', 4: '- 5 - 3', 5: '- P - 4', P: '- W - 5', W: '- - P 6', 6: '7 W - B', B: '- 6 - -', 7: '- 8 - 6', 8: '9 - - 7', 9: '- 8 - F', F: '- 9 - Q', Q: '- F - K', K: '- Q - -' };
    expect(Object.keys(table).sort()).toEqual(nodes.map(n => n.id).sort()); for (const n of nodes) expect(DIRS.map(d => ways(n.id).find(k => k.dir === d)?.to ?? '-').join(' '), n.id).toBe(table[n.id]);
    expect([SEVEN.back, SEVEN.onward]).toEqual([{ stop: 'start', dir: 'left' }, { stop: 'K', dir: 'left' }]);
  });
  it('asks for every place, strictly one after the other', () => {
    for (const [i, id] of played.entries()) { const r = reached(at(...played.slice(0, i))); expect(played.filter(k => r.has(k)), id).toEqual(played.slice(0, i + 1)); }
    const all = everyState(SEVEN), none = (goal: Parameters<typeof cannotReach>[1]) => cannotReach(all, goal).size; expect(none(s => s.done.has('K'))).toBe(0); for (const n of nodes) expect(none(s => s.at === n.id), `${n.id} out of reach for good`).toBe(0);
    for (const v of all.values()) if (v.s.done.has('K')) expect(played.every(k => v.s.done.has(k))).toBe(true);
  });
  it('has a valve on the long pipe until the Wind Chest breathes', () => {
    const past = ['6', 'B', '7', '8', '9', 'F', 'Q', 'K'], before = reached(at('1', '2', '3', '4', '5', 'P')); expect(past.filter(k => before.has(k))).toEqual([]); const after = at(...played.slice(0, played.indexOf('W') + 1)); expect(reached(after).has('6')).toBe(true); expect(route(after, '6', 'start')).not.toBeNull();
  });
  it('carries him through a pipe wherever there is water, and lets him walk everywhere else', () => { for (const r of roads) expect(!!r.takes, `${r.a}-${r.b}`).toBe(!!r.bare); expect(roads.filter(r => r.takes).every(r => r.takes! < 3)).toBe(true); expect(roads.filter(r => r.takes)).toHaveLength(6); });
  it('has its houses beside the road: neither is needed, each opens with the lamp before it', () => {
    const r = (n: number) => reached(at(...played.slice(0, n))), two = played.indexOf('2'), six = played.indexOf('6'); expect([r(two).has('A'), r(two + 1).has('A'), r(six).has('B'), r(six + 1).has('B')]).toEqual([false, true, false, true]); expect(over(at(...played))).toBe(true);
  });
  it('is not far from end to end once it is lit', () => { const w = route(at(...played), 'K', 'start')!; expect(w.reduce((n, k) => n + roads[k.road].via.length + 1, 0)).toBeLessThan(60); });
});

describe('World 7 in the game', () => {
  it('is on, comes last, and has its fourteen places in the order of its board', () => { expect(WEBS[6]).toBe(SEVEN); expect(SEVEN.played.map(k => node(k).level)).toEqual(PIPED_IDS); expect(levels.slice(WORLDS[6][0], WORLDS[6][1] + 1).map(l => l.id)).toEqual(PIPED_IDS); expect(levels.length - 1).toBe(WORLDS[6][1]); });
  it.each(PIPED_IDS)('%s: a world to draw, a piece to play, and one name in all places', id => { const l = levels.find(q => q.id === id)!, n = nodes.find(q => q.level === id)!; expect(worlds[id]).toBeDefined(); expect(BOOK[id]).toBeDefined(); expect(n.name).toBe(l.name); expect(l.line.length).toBeGreaterThan(4); expect(worldOf(levels.indexOf(l))).toBe(6); });
  it('its board, its encounters and its houses have music and rooms', () => { for (const id of ['bombard', 'tangle', 'practice', LANDS[6].music]) expect(BOOK[id], id).toBeDefined(); expect(BOARD_MUSIC[LANDS[6].music].places.slice().sort()).toEqual([...played, 'A', 'B'].sort()); for (const k of ['tangle', 'practice'] as const) { expect(HOUSES[k]).toBeDefined(); expect(houseRoom(k)).not.toBeNull(); expect(worlds[k]).toBeDefined(); } });
  it('has something to say of every stop', () => { for (const n of nodes) if (n.kind !== 'start' && n.kind !== 'square') expect(TEXT.after?.[n.id], n.id).toBeTruthy(); });
  it('opens with the last lamp of World 6, and not before', () => {
    const d: SaveData = saveOf(5, { done: SIX.played.filter(k => k !== 'K'), at: 'W', walked: [], relics: {}, marks: [], gates: [] } as never); expect(worldOpen(d, 6)).toBe(false); const k = levels.findIndex(l => l.id === SIX.node('K').level); useLevel(k); const r = record(d, k, create()); expect(worldOpen(d, 6)).toBe(true); expect(r.opened.map(i => levels[i].id)).toContain('mouths'); expect(progressOf(d, 6).done.size).toBe(0); expect(greeting(d)).toBe('It is Wednesday. The snow has been let go.');
  });
});

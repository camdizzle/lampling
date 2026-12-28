import { beforeEach, describe, expect, it, vi } from 'vitest';
import '../src/boards/webs';
import { HOUSES } from '../src/houses';
import { indexOfLevel, level, levels, useHouse, useLevel, worldOf, WORLDS } from '../src/level';
import { houseRoom } from '../src/levels/houses';
import { ROW_AT } from '../src/levels/house-row';
import { HOOKS, before, eraseData, hasHook, hooks, isOpen, keepHook, loadSave, progressOf, setSpot, spotOf, store, warp, worldOpen } from '../src/save';
import { TALE } from '../src/boards/one/words';
import { webOf } from '../src/boards/webs';
import { create, step, type Input, type State } from '../src/sim';
import { DT } from '../src/sim-base';

const kept = new Map<string, string>();
vi.stubGlobal('localStorage', { getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => void kept.set(k, v), removeItem: (k: string) => void kept.delete(k) });
beforeEach(() => kept.clear());

const KEYS: Input = { x: 0, jump: false, dash: false };
/** Plays `secs` seconds and gathers what happens. */
function play(s: State, secs: number, keys: (s: State) => Partial<Input> = () => ({})) { const all: string[] = []; for (let i = 0; i < secs / DT; i++) { step(s, { ...KEYS, ...keys(s) }); all.push(...s.events.map(e => (e.type === 'warp' ? `warp${e.n}` : e.type))); } return all; }
const at = (s: State, x: number, y: number) => Object.assign(s, { x, y, vx: 0, vy: 0, grounded: false });
const enter = (id: string) => { useLevel(indexOfLevel(id)); return create(); };

describe('where the hooks are', () => {
  it('there are three, each in a place that says so', () => {
    expect(levels.filter(l => l.hook).map(l => l.id)).toEqual(['downs', 'nest']); expect(houseRoom('spare')!.hook).toBeTruthy(); expect(HOOKS).toEqual(['downs', 'nest', 'spare']);
  });
  it('the Snoring Downs: whoever stands still on the deep breath is blown up to it', () => {
    for (const x of [176.4, 180.5, 184.6]) { const s = enter('downs'); at(s, x, 4); const all = play(s, 18); expect(all, `${x}`).toContain('snore'); expect(s.y).toBeGreaterThan(19); const more = play(s, 3, s => ({ x: Math.abs(s.x - 180.5) < 0.3 ? 0 : 180.5 - s.x, jump: Math.abs(s.x - 180.5) < 0.5 && s.t % 1 < 0.4 })); expect([...all, ...more]).toContain('hook'); expect(s.hp).toBe(3); }
  });
  it('and nobody who moves about there', () => { const s = enter('downs'); at(s, 180.5, 4); expect(play(s, 30, s => ({ x: s.t % 5 < 0.1 ? 1 : s.t % 5 < 0.2 ? -1 : 0 }))).not.toContain('snore'); });
  it('the Clockwork Nest: back from the broken stair into the wall', () => {
    const s = enter('nest'); at(s, 145.4, 21.7); let all = play(s, 0.15); all = [...all, ...play(s, 2, () => ({ x: -1 }))]; expect(all).toContain('hook'); expect(s.y).toBeCloseTo(19.6);
    // And out again, on to the next ledge.
    play(s, 1.2, () => ({ x: 1 })); play(s, 1); expect(s.y).toBeLessThan(19.6); expect(s.y).toBeGreaterThan(15);
  });
  it('the House of Spare Stars: over the highest box', () => { useHouse(houseRoom('spare')!); const s = create(); at(s, 12.4, 3); play(s, 0.1); expect(play(s, 1, () => ({ x: 0.4, jump: true }))).toContain('hook'); });
  it('a hook he has is not there a second time', () => { const s = enter('nest'); s.hook!.taken = true; at(s, 135.2, 20.5); expect(play(s, 1)).not.toContain('hook'); });
});

describe('the room', () => {
  /** Under the lantern of a world, then up. */
  const into = (turn: number, w: number) => { useHouse(houseRoom('row', turn)!); const s = create(), l = ROW_AT[w]; if (l.high) at(s, l.x, 5.3); else at(s, l.x, 0); play(s, 0.2); return play(s, 2, () => ({ jump: true })); };
  it('three lanterns hang low', () => { for (const w of [0, 1, 2]) for (const turn of [0, 1]) expect(into(turn, w).filter(e => e.startsWith('warp'))).toEqual([`warp${w}`]); });
  it('the fourth only answers to a second hook', () => { expect(into(0, 3)).not.toContain('warp3'); expect(into(1, 3)).toContain('warp3'); });
  it('its steps can be climbed, and without them nobody gets up there', () => {
    for (const turn of [0, 1]) { useHouse(houseRoom('row', turn)!); const s = create(); at(s, 19.1, 0); let high = 0, stood = 0; const plan = (s: State): Partial<Input> => { if (s.grounded) stood = s.y; const to = stood < 1.7 ? 19.1 : stood < 3.4 ? 17.2 : 18.6; return { x: Math.abs(to - s.x) < 0.2 ? 0 : Math.sign(to - s.x), jump: s.t % 0.9 < 0.55 }; }; const all: string[] = []; for (let i = 0; i < 12 && !all.includes('warp3'); i++) { all.push(...play(s, 1, plan)); high = Math.max(high, s.y); } if (turn) expect(all).toContain('warp3'); else expect(high).toBeLessThan(5); }
  });
  it('walking under them does nothing, and the door lets him out', () => { useHouse(houseRoom('row', 1)!); const s = create(); const all = [...play(s, 2.4, () => ({ x: 1 })), ...play(s, 4, () => ({ x: -1 }))]; expect(all.some(e => e.startsWith('warp') || e === 'lantern')).toBe(false); expect(all).toContain('leave'); });
  it('every world of the game has its lantern', () => expect(ROW_AT.map(l => l.world)).toEqual(WORLDS.map((_, w) => w)));
});

describe('the save', () => {
  it('keeps a hook, through a reload, once', () => { const d = loadSave(); expect(hooks(d)).toBe(0); keepHook(d, 'nest'); keepHook(d, 'nest'); const e = loadSave(); expect(hasHook(e, 'nest')).toBe(true); expect(hooks(e)).toBe(1); expect(HOUSES.row.turn!(e, '')).toBe(0); keepHook(e, 'spare'); expect(HOUSES.row.turn!(loadSave(), '')).toBe(1); eraseData(); expect(hooks(loadSave())).toBe(0); });
  it('a lantern opens its world at the beginning, and nothing else', () => {
    for (const w of [1, 2, 3]) {
      kept.clear(); const d = loadSave(); keepHook(d, 'downs'); warp(d, w); const e = loadSave(); expect(worldOf(e.at), `${w}`).toBe(w); expect(spotOf(e, w)).toBe('start'); expect([1, 2, 3].filter(k => worldOpen(e, k))).toEqual([w]);
      // Inside, only the first place is open.
      expect(levels.map((_, i) => i).filter(i => worldOf(i) === w && isOpen(e, i)).map(i => i - WORLDS[w][0])).toEqual([0]); expect(before(e, w)).toBe(0); expect(webOf(w)!.islandsOf(progressOf(e, w))).toEqual([]);
    }
  });
  it('he stands where he stood, wherever he has been before', () => { const d = loadSave(); warp(d, 2); d.records.town = { done: true, time: 1, blooms: 0, motes: 0, relics: [] }; setSpot(d, 2, '1'); store(d); warp(d, 0); expect(worldOf(loadSave().at)).toBe(0); const e = loadSave(); warp(e, 2); expect(spotOf(loadSave(), 2)).toBe('1'); });
  it('the way back leads past worlds that are still shut', () => { const d = loadSave(); warp(d, 3); expect(before(d, 3)).toBe(0); warp(d, 1); expect(before(d, 3)).toBe(1); expect(before(d, 1)).toBe(0); });
  it('nobody is told that the dusk has crept back over World 1, who only came by a lantern', () => { const d = loadSave(); keepHook(d, 'downs'); warp(d, 1); expect(TALE.news!.line(d)).toBeNull(); const old = loadSave(); old.open = ['reef']; expect(TALE.news!.line(old)).toContain('dusk'); });
});
void level;

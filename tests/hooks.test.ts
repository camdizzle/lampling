import { beforeEach, describe, expect, it, vi } from 'vitest';
import '../src/boards/webs';
import { HOUSES } from '../src/houses';
import { indexOfLevel, level, levels, useHouse, useLevel, worldOf, WORLDS } from '../src/level';
import { houseRoom } from '../src/levels/houses';
import { CHESTS, CHEST_AT } from '../src/levels/house-chest';
import { HANGS, ROWS, rowFrom } from '../src/levels/house-row';
import { HOOKS, before, eraseData, hasHook, hooks, isOpen, keepHook, lineOpen, loadSave, progressOf, setSpot, spotOf, store, warp, worldOpen } from '../src/save';
import { TALE } from '../src/boards/one/words';
import { webOf } from '../src/boards/webs';
import { clone, create, step, type Input, type State } from '../src/sim';
import { DT } from '../src/sim-base';
import { GUARD, chestUp } from '../src/sim-chest';
import { lanterns } from '../src/sim-row';

const kept = new Map<string, string>();
vi.stubGlobal('localStorage', { getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => void kept.set(k, v), removeItem: (k: string) => void kept.delete(k) });
beforeEach(() => kept.clear());

const KEYS: Input = { x: 0, jump: false, dash: false };
/** Plays `secs` seconds and gathers what happens; stops early at `until`. */
function play(s: State, secs: number, keys: (s: State) => Partial<Input> = () => ({}), until?: string) { const all: string[] = []; for (let i = 0; i < secs / DT; i++) { step(s, { ...KEYS, ...keys(s) }); all.push(...s.events.map(e => (e.type === 'warp' ? `warp${e.n}` : e.type))); if (until && all.includes(until)) break; } return all; }
const at = (s: State, x: number, y: number) => Object.assign(s, { x, y, vx: 0, vy: 0, grounded: false });
const enter = (id: string) => { useLevel(indexOfLevel(id)); return create(); };
const house = (kind: 'row' | 'chest' | 'spare', turn = 0) => { useHouse(houseRoom(kind, turn)!); return create(); };

describe('the hidden doors', () => {
  it('there are three, and behind each a chest of its own', () => {
    expect(levels.filter(l => l.secret).map(l => [l.id, l.secret!.turn])).toEqual([['sorting', 0], ['nest', 1]]); expect(houseRoom('spare')!.secret!.turn).toBe(2); expect(HOOKS).toEqual(['sorting', 'nest', 'spare', 'downs']); expect(CHESTS.map((_, i) => houseRoom('chest', i)!.turn)).toEqual([0, 1, 2]);
  });
  describe('the Old Sorting House', () => {
    const on = () => { const s = enter('sorting'); at(s, 204.9, 1.5); play(s, 0.2); expect(s.y).toBeCloseTo(1.4); return s; };
    it('duck on the white parcel, fall behind the street, and past the lamp to the door', () => {
      const s = on(), all = play(s, 5.2, () => ({ duck: true }), 'behind'); expect(all).toContain('behind'); const more = play(s, 8, () => ({ x: 1 }), 'secret'); expect(more).toContain('secret'); expect(more).not.toContain('win'); expect(s.won).toBe(false); expect(s.hp).toBe(3);
    });
    it('a jump gets up there from the street', () => { const s = enter('sorting'); at(s, 200.5, -1.3); play(s, 0.1); play(s, 1.4, s => ({ x: s.x < 204.5 ? 1 : 0, jump: s.x > 201.4 })); expect(s.y).toBeCloseTo(1.4); });
    it('getting up too early begins the count again', () => { const s = on(); play(s, 4.5, () => ({ duck: true })); play(s, 0.1); expect(play(s, 4.5, () => ({ duck: true }))).not.toContain('behind'); expect(play(s, 1, () => ({ duck: true }))).toContain('behind'); });
    it('standing or walking there does nothing', () => { const s = on(); expect(play(s, 8)).not.toContain('behind'); });
    it('whoever dawdles is back in front, and the lamp is lit as always', () => { const s = on(); play(s, 5.2, () => ({ duck: true }), 'behind'); expect(play(s, 9)).toContain('front'); expect(play(s, 4, () => ({ x: 1 }), 'win')).toContain('win'); });
    it('from the front the door stays shut', () => { const s = enter('sorting'); at(s, 219, -1.3); expect(play(s, 3, () => ({ x: 1 }))).not.toContain('secret'); });
  });
  describe('the Clockwork Nest', () => {
    it('from the top of the second wheel, over the wall, to the door', () => {
      const s = enter('nest'); at(s, 36, 9.2); let left = -1;
      const all = play(s, 12, s => { if (s.grounded && s.x < 40) { if (s.x < 36.5 || s.y < 7.8) return {}; left = s.t; } if (s.x < 41.8) return { x: 1, jump: s.t - left < 0.6 }; if (s.y < 13 && s.x > 43 && s.grounded) left = s.t; return { x: 1, jump: s.t - left < 0.6 && s.x > 43 }; }, 'secret'); expect(all).toContain('secret'); expect(s.hp).toBeGreaterThan(1);
    });
    it('nobody gets up there from the floor of the hall', () => { for (const x of [43, 45, 47, 49]) { const s = enter('nest'); at(s, x, 5.1); play(s, 0.2); let high = 0; for (let i = 0; i < 2 / DT; i++) { step(s, { ...KEYS, jump: i * DT % 1 < 0.6 }); high = Math.max(high, s.y); } expect(high).toBeLessThan(9.5); } });
  });
  it('the House of Spare Stars: a door on the highest box, a while after the gift', () => {
    const s = house('spare'); at(s, 12.1, 3.1); expect(play(s, 1.5)).not.toContain('secret'); s.house!.gift = 1; expect(play(s, 2)).not.toContain('secret'); expect(play(s, 4, () => ({}), 'secret')).toContain('secret');
  });
  it('ducking only works on the ground, and holds him', () => { const s = enter('sorting'); play(s, 0.3); const x = s.x; play(s, 1, () => ({ x: 1, duck: true })); expect(s.duck).toBe(true); expect(Math.abs(s.x - x)).toBeLessThan(0.4); play(s, 0.1, () => ({ jump: true })); step(s, { ...KEYS, jump: true, duck: true }); expect(s.duck).toBe(false); });
});

describe('the store', () => {
  it('the chest gives its hook, and then the room lets him go by itself', () => { for (const turn of [0, 1]) { const s = house('chest', turn), all = play(s, 8, s => ({ x: s.x < CHEST_AT - 0.5 ? 1 : 0 })); expect(all.filter(e => ['lid', 'hook', 'leave'].includes(e))).toEqual(['lid', 'hook', 'leave']); } });
  it('an empty chest stays empty, and the door is open', () => { const s = house('chest', 2); s.house!.chest!.had = true; const all = play(s, 4, () => ({ x: 1 })); expect(all).not.toContain('hook'); expect(s.house!.chest!.guards).toEqual([]); expect(play(s, 6, () => ({ x: -1 }), 'leave')).toContain('leave'); });
  /** Waits for the nearer one, and dashes or jumps at it. */
  const fight = (s: State): Partial<Input> => { const q = s.house!.chest!, g = q.guards.filter(g => !g.out).sort((a, b) => Math.abs(a.x - s.x) - Math.abs(b.x - s.x))[0]; if (!g) return { x: chestUp(q) ? 0 : Math.sign(CHEST_AT - s.x) }; const d = g.x - s.x, wick = q.wicks.some(w => Math.abs(w.x - s.x) < 1.6 && w.y < s.y + 1.4 && (s.x - w.x) * w.vx > 0); return { x: Math.sign(d), dash: Math.abs(d) < 3 && g.y < 1 && s.t % 0.3 < 0.1, jump: wick && s.t % 0.7 < 0.4 }; };
  it('two guards stand before the third, and it only comes down when both are out', () => {
    const s = house('chest', 2), all = play(s, 40, fight, 'hook'); expect(all.filter(e => e === 'guard-out').length).toBeGreaterThanOrEqual(2); expect(all.lastIndexOf('guard-out')).toBeLessThan(all.indexOf('lid')); expect(all).toContain('hook');
  });
  it('a landing on its hat puts one out, too', () => { const s = house('chest', 2), g = s.house!.chest!.guards[0]; g.rest = 9; g.aim = 9; at(s, g.x, 4); expect(play(s, 1, () => ({}), 'guard-out')).toContain('guard-out'); expect(s.hp).toBe(3); });
  it('they hurt whoever only stands there, and both are there again after he is sent back', () => { const s = house('chest', 2); s.house!.chest!.guards[0].out = 1; const all = play(s, 60, () => ({ x: s.x < 8 ? 1 : 0 }), 'respawn'); expect(all).toContain('hurt'); expect(s.falls).toBeGreaterThan(0); play(s, 0.1); expect(s.house!.chest!.guards.map(g => g.out)).toEqual([0, 0]); });
  it('in gentle mode they throw less often', () => { const count = (gentle: boolean) => { const s = house('chest', 2); s.gentle = gentle; return play(s, 12).filter(e => e === 'wick').length; }; expect(count(true)).toBeLessThan(count(false)); expect(GUARD.gentle).toBeGreaterThan(1); });
});

describe('the line', () => {
  const into = (turn: number, x: number) => { const s = house('row', turn); at(s, x, 0); play(s, 0.2); return play(s, 2, () => ({ jump: true })).filter(e => e.startsWith('warp')); };
  it('from World 1 it goes to 2, 3 and 4; from 2 to 6 to 5, 6 and 7; from there only to 8', () => { expect([0, 1, 2, 3, 4, 5, 6, 7].map(w => ROWS[rowFrom(w)].map(k => k + 1).join())).toEqual(['2,3,4', '5,6,7', '5,6,7', '5,6,7', '5,6,7', '5,6,7', '8', '8']); });
  it('each lantern takes him to its world', () => { HANGS.forEach((l, i) => expect(into(0, l.x)).toEqual([`warp${i + 1}`])); });
  it('only worlds of the game hang there', () => { ROWS.forEach((r, turn) => expect(lanterns(turn).map(l => l.world)).toEqual(r.filter(w => w < WORLDS.length))); });
  it('from World 7 one lantern hangs there, and it goes to World 8', () => { expect(lineOpen(6)).toBe(true); expect(lanterns(2).map(l => l.world)).toEqual([7]); expect(into(2, HANGS[0].x)).toEqual(['warp7']); for (const l of HANGS.slice(1)) expect(into(2, l.x)).toEqual([]); });
  it('walking under them does nothing, and there is no door', () => { const s = house('row'), all = [...play(s, 2.4, () => ({ x: 1 })), ...play(s, 4, () => ({ x: -1 }))]; expect(all.some(e => e.startsWith('warp') || e === 'lantern' || e === 'leave')).toBe(false); });
  it('is dark where it leads to no world of the game', () => { expect(WORLDS.map((_, w) => lineOpen(w))).toEqual(WORLDS.map((_, w) => ROWS[rowFrom(w)].some(k => k < WORLDS.length))); expect(lineOpen(0)).toBe(true); });
});

describe('the save', () => {
  it('keeps a hook, through a reload, once', () => { const d = loadSave(); expect(hooks(d)).toBe(0); keepHook(d, 'nest'); keepHook(d, 'nest'); const e = loadSave(); expect(hasHook(e, 'nest')).toBe(true); expect(hooks(e)).toBe(1); keepHook(e, 'spare'); expect(hooks(loadSave())).toBe(2); eraseData(); expect(hooks(loadSave())).toBe(0); });
  it('which row hangs there depends on where he is', () => { const d = loadSave(); expect(HOUSES.row.turn!(d, '')).toBe(0); d.at = WORLDS[1][0]; expect(HOUSES.row.turn!(d, '')).toBe(1); });
  it('a lantern uses up one hook, and its chest stays empty', () => {
    const d = loadSave(); keepHook(d, 'nest'); keepHook(d, 'sorting'); warp(d, 2); let e = loadSave(); expect(hooks(e)).toBe(1); warp(e, 1); e = loadSave(); expect(hooks(e)).toBe(0); expect(hasHook(e, 'nest') && hasHook(e, 'sorting')).toBe(true); keepHook(e, 'nest'); expect(hooks(loadSave())).toBe(0); warp(e, 1); expect(hooks(loadSave())).toBe(0);
  });
  it('hooks from the version before hold once each', () => { const d = loadSave(); d.open = ['hook:downs', 'hook:nest', 'hook:spare']; store(d); let e = loadSave(); expect(hooks(e)).toBe(3); for (const left of [2, 1, 0]) { warp(e, 1); e = loadSave(); expect(hooks(e)).toBe(left); } });
  it('a lantern opens its world at the beginning, and nothing else', () => {
    for (const w of [1, 2, 3, 4, 5, 6, 7]) {
      kept.clear(); const d = loadSave(); keepHook(d, 'nest'); warp(d, w); const e = loadSave(); expect(worldOf(e.at), `${w}`).toBe(w); expect(spotOf(e, w)).toBe('start'); expect([1, 2, 3, 4, 5, 6, 7].filter(k => worldOpen(e, k))).toEqual([w]);
      // Inside, only the first place is open.
      expect(levels.map((_, i) => i).filter(i => worldOf(i) === w && isOpen(e, i)).map(i => i - WORLDS[w][0])).toEqual([0]); expect(before(e, w)).toBe(0); expect(webOf(w)!.islandsOf(progressOf(e, w))).toEqual([]);
    }
  });
  it('he stands where he stood, wherever he has been before', () => { const d = loadSave(); warp(d, 2); d.records.town = { done: true, time: 1, blooms: 0, motes: 0, relics: [] }; setSpot(d, 2, '1'); store(d); warp(d, 1); expect(worldOf(loadSave().at)).toBe(1); const e = loadSave(); warp(e, 2); expect(spotOf(loadSave(), 2)).toBe('1'); });
  it('the way back leads past worlds that are still shut', () => { const d = loadSave(); warp(d, 3); expect(before(d, 3)).toBe(0); warp(d, 1); expect(before(d, 3)).toBe(1); expect(before(d, 1)).toBe(0); });
  it('nobody is told that the dusk has crept back over World 1, who only came by a lantern', () => { const d = loadSave(); keepHook(d, 'nest'); warp(d, 1); expect(TALE.news!.line(d)).toBeNull(); const old = loadSave(); old.open = ['reef']; expect(TALE.news!.line(old)).toContain('dusk'); });
});
void level;

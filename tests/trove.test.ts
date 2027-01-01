import { describe, expect, it } from 'vitest';
import { level, levels, useHouse, useLevel, type LevelData, type Trove } from '../src/level';
import { type KitStart } from '../src/sim-kit';
import { DT, clone, create, step, type Input, type State } from '../src/sim';
import { PICTURES, TROVE, pictureAt, planOf, pointsFor, worth } from '../src/sim-trove';

const none: Input = { x: 0, jump: false, dash: false };
function plain(trove: Trove, more: Partial<LevelData> = {}, kit: Partial<KitStart> = {}): State {
  useLevel(0); const l = { ...levels[0], id: 'trove-test', solids: [{ kind: 'ground', x: -5, y: -3, w: 400, h: 3 }], motes: [], blooms: [], spawns: [], posts: [], relics: [], thorns: [], springs: [], signs: [], tumbles: undefined, slopes: undefined, boss: undefined, goal: { x: 390, y: 0 }, start: { x: 2, y: 0 }, floor: -8, trove, ...more } as unknown as LevelData; useHouse(l); return create(false, { shade: null, wicks: 4, purse: 0, ...kit });
}
type Seen = { type: string; i?: number; n?: number }[];
const run = (s: State, inp: Partial<Input>, seconds: number, seen: Seen = []) => { for (let i = 0; i < seconds / DT; i++) { step(s, { ...none, ...inp }); seen.push(...s.events.map(e => ({ ...e }))); } return seen; };
const types = (s: Seen) => s.map(e => e.type);
const walker = (x: number, range = 0.2) => ({ kind: 'snuffer', x, y: 0, range } as unknown as LevelData['spawns'][number]);
const put = (s: State, x: number, y = 0) => { s.x = x; s.y = y; s.vx = s.vy = 0; };
const jump = (s: State, x = 0) => { run(s, { x }, 0.05); return run(s, { jump: true, x }, 0.5, run(s, { x }, 0.01)); };

describe('boxes', () => {
  it('stop his head, give ten motes, one a bump, and are burnt out', () => {
    const s = plain({ boxes: [[4.5, 2.4, 'tx']] }); put(s, 5); let motes = 0; for (let i = 0; i < 12; i++) { const seen = jump(s); for (const e of seen) if (e.type === 'glint') motes += e.n!; expect(s.y).toBeLessThan(1.4); run(s, {}, 0.6); } expect(motes).toBe(10); expect(s.kit!.purse).toBe(10); expect(types(jump(s))).toContain('box-dull');
  });
  it('carry him, and stop him from the side', () => {
    const s = plain({ boxes: [[6, 0, 't'], [9, 2, 't']] }); run(s, { x: 1 }, 1); expect(s.x).toBeCloseTo(5.65, 1); put(s, 9.5, 4); run(s, {}, 1); expect(s.y).toBe(3); expect(s.grounded).toBe(true); expect(types(jump(s))).toContain('jump');
  });
  it('of matches burst, and then there is a way through', () => { const s = plain({ boxes: [[4.5, 2.4, 'mm']] }); put(s, 5); expect(types(jump(s))).toEqual(expect.arrayContaining(['box-burst', 'glint'])); run(s, {}, 1); jump(s); let top = 0; for (let i = 0; i < 60; i++) { step(s, { ...none, jump: true }); top = Math.max(top, s.y); } expect(top).toBeGreaterThan(1.5); });
  it('nobody sees are not there, until his head has found one', () => { const s = plain({ boxes: [[4.5, 2.4, 'tw?']] }); put(s, 5, 6); run(s, {}, 1); expect(s.y).toBe(0); expect(types(jump(s))).toContain('box-found'); put(s, 5, 6); run(s, {}, 0.6); expect(s.y).toBe(3.4); });
  it('give a wick, a bright wick, a shade, which come to lie where he can fetch them', () => {
    const w = plain({ boxes: [[4.5, 2.4, 'tw']] }); put(w, 5); jump(w); expect(w.trove!.prizes).toHaveLength(1); const seen: Seen = []; for (let i = 0; i < 900 && w.trove!.prizes.length; i++) { const q = w.trove!.prizes[0]; step(w, { ...none, x: q.y < 2 ? Math.sign(q.x - w.x) : 0 }); seen.push(...w.events); } expect(types(seen)).toContain('wick-up'); expect(w.kit!.wicks).toBe(5);
    const b = plain({ boxes: [[4.5, 2.4, 'tb']] }); put(b, 5); jump(b); b.trove!.prizes[0].x = b.x; b.trove!.prizes[0].y = b.y; b.trove!.prizes[0].t = 1; expect(types(run(b, {}, 0.1))).toContain('blaze-on'); expect(b.kit!.bright).toBeGreaterThan(5);
    const h = plain({ boxes: [[4.5, 2.4, 't0']] }, { blooms: levels[0].blooms, motes: levels[0].motes }); put(h, 5); jump(h); h.trove!.prizes[0].x = h.x; h.trove!.prizes[0].y = h.y; h.trove!.prizes[0].t = 1; expect(types(run(h, {}, 0.1))).toContain('shade-on'); expect(h.kit!.shade).not.toBeNull(); expect(h.kit!.finds[0]).toBe(true);
  });
  it('throw off whoever stands on them', () => { const s = plain({ boxes: [[4.5, 2.4, 't']] }, { spawns: [{ ...walker(5), y: 3.4 }] }); put(s, 5); jump(s); expect(s.enemies[0].alive).toBe(false); });
  it('are not there in a run without his kit', () => { plain({ boxes: [[4, 0, 't']] }); const s = create(); expect(s.trove).toBeNull(); run(s, { x: 1 }, 1); expect(s.x).toBeGreaterThan(5); });
});
describe('a turnkey', () => {
  it('makes matchboxes of motes and motes of matchboxes, and runs down', () => {
    const s = plain({ boxes: [[8, 0.2, 'm']], keys: [{ x: 4, y: 0 }] }, { motes: [{ x: 12.5, y: 0.5 }] as LevelData['motes'] }); put(s, 4); expect(types(run(s, {}, 0.1))).toContain('turnkey'); const seen = run(s, { x: 1 }, 2); expect(s.kit!.purse).toBe(1); expect(s.x).toBeCloseTo(11.65, 1); expect(types(seen)).not.toContain('mote');
    const late = run(s, { x: 1 }, 8); expect(types(late)).toEqual(expect.arrayContaining(['turnkey-tick', 'turnkey-end', 'mote'])); expect(s.x).toBeGreaterThan(14);
  });
  it('can be wound again, and never shuts him in', () => { const s = plain({ keys: [{ x: 4, y: 0 }] }, { motes: [{ x: 4, y: 0.5 }] as LevelData['motes'] }); s.motes[0] = false; put(s, 4); s.trove!.key = 5; const x = s.x; run(s, { x: 1 }, 0.5); expect(s.x).toBeGreaterThan(x + 1); put(s, 4); s.trove!.key = 0.05; s.trove!.keyAt = 0; expect(types(run(s, {}, 1))).toContain('turnkey-end'); expect(s.trove!.key).toBe(0); put(s, 9); run(s, {}, 0.1); put(s, 4); expect(types(run(s, {}, 0.2))).toContain('turnkey'); });
});
describe('a run', () => {
  it('builds up with the dash held, jumps higher, and is gone when he lets go', () => {
    const top = (dash: boolean) => { const s = plain({}); run(s, { x: 1, dash }, 2.2); const v = s.vx; let y = 0; for (let i = 0; i < 100; i++) { step(s, { ...none, x: 1, dash, jump: true }); y = Math.max(y, s.y); } return [v, y]; }; const [v0, y0] = top(false), [v1, y1] = top(true); expect(v0).toBeCloseTo(8, 1); expect(v1).toBeGreaterThan(11); expect(y1).toBeGreaterThan(y0 + 0.8); expect(y1).toBeLessThan(4.6);
    const s = plain({}); run(s, { x: 1, dash: true }, 2.2); expect(s.kit!.pace).toBe(1); run(s, { x: 1 }, 0.8); expect(s.kit!.pace).toBe(0); expect(s.vx).toBeCloseTo(8, 1);
  });
  it('makes him skid when he turns', () => { const s = plain({}); run(s, { x: 1, dash: true }, 2.2); const x = s.x, seen = run(s, { x: -1, dash: true }, 0.5); expect(types(seen).filter(t => t === 'skid')).toHaveLength(1); expect(s.x).toBeGreaterThan(x); run(s, { x: -1 }, 1); expect(s.x).toBeLessThan(x); });
});
describe('carrying', () => {
  const pick = (more: Partial<LevelData> = {}) => { const s = plain({ lamps: [{ x: 12, y: 0 }] }, more); run(s, { x: 1, dash: true }, 1.25); return s; };
  it('he picks up a lamp with the dash held, and throws it when he lets go', () => {
    const s = pick({ spawns: [walker(24), walker(26)] }); expect(s.trove!.held).toBe(0); run(s, { dash: true }, 1); expect(Math.abs(s.tumbles![0].x - s.x)).toBeLessThan(0.7); const seen = run(s, {}, 2.5); expect(types(seen)).toContain('throw'); expect(s.trove!.held).toBe(-1); expect(s.enemies.every(e => !e.alive)).toBe(true);
  });
  it('small, he sets it down', () => { const s = pick(); run(s, { dash: true }, 0.5); run(s, { dash: true, duck: true }, 0.2); expect(s.trove!.held).toBe(-1); expect(s.tumbles![0].lit).toBe(0); expect(types(run(s, { duck: true }, 0.3))).not.toContain('throw'); });
  it('a lamp that is alight opens boxes', () => { const s = plain({ lamps: [{ x: 8, y: 0 }], boxes: [[14, 0, 'mm'], [18, 0, 'tx']] }); s.hasDash = true; put(s, 6); s.face = 1; const seen = run(s, { x: 1, dash: true }, 0.1, run(s, {}, 0.05)); run(s, {}, 3, seen); expect(types(seen)).toContain('box-burst'); });
  it('back at a post, he has nothing in his arms', () => { const s = pick(); s.y = -30; run(s, { dash: true }, 2); expect(s.trove!.held).toBe(-1); expect(s.tumbles![0].held).toBeFalsy(); });
});
describe('tucks', () => {
  const land = (s: State, x: number) => { put(s, x, 3); s.grounded = false; s.dashT = 0; return run(s, {}, 0.45); };
  it('lose their wings, roll up, are kicked, and wake', () => {
    const s = plain({ tucks: [[0, 1]] }, { spawns: [walker(8)] }), a = land(s, 8); expect(types(a)).toContain('tuck-wings'); expect(s.enemies[0].alive).toBe(true); put(s, 30); run(s, {}, 1.5); const b = land(s, s.enemies[0].x); expect(types(b)).toContain('tuck-roll'); expect(s.enemies[0].alive).toBe(false); expect(s.tumbles![0].hid).toBe(false); put(s, 40); const c = run(s, {}, TROVE.naps + 0.5); expect(types(c)).toEqual(expect.arrayContaining(['tuck-stir', 'tuck-wake'])); expect(s.enemies[0].alive).toBe(true); expect(s.tumbles![0].hid).toBe(true);
  });
  it('with a dash become a rolling lamp at once, that puts out the next', () => { const s = plain({ tucks: [[0, 0]] }, { spawns: [walker(8), walker(18)] }); put(s, 6); s.face = 1; s.hasDash = true; const seen = run(s, { dash: true, x: 1 }, 0.2); expect(types(seen)).toContain('tuck-roll'); run(s, {}, 1.5); expect(s.enemies[1].alive).toBe(false); });
  it('walk again after he has been set down at a post', () => { const s = plain({ tucks: [[0, 1]] }, { spawns: [walker(8)] }); land(s, 8); run(s, {}, 1.5); land(s, s.enemies[0].x); expect(s.enemies[0].alive).toBe(false); put(s, 30, -30); run(s, {}, 2); expect(s.enemies[0].alive).toBe(true); });
});
describe('hidden rooms', () => {
  it('a cord comes down, he climbs it, looks round and falls back out', () => {
    const s = plain({ boxes: [[9.5, 2.4, 'tc', 0]] }); put(s, 10); expect(types(jump(s))).toContain('cord'); run(s, {}, 0.6); jump(s); const up = run(s, { jump: true }, 3); expect(types(up)).toContain('room-in'); expect(s.trove!.room).toBe(0); const r = planOf(level).rooms[0]; expect(s.y).toBeGreaterThan(100); run(s, { x: 1 }, 0.6); expect(s.kit!.purse).toBeGreaterThan(1); put(s, r.x + 8, r.y - 5); expect(types(run(s, {}, 1.5))).toContain('room-out'); expect(s.trove!.room).toBe(-1); expect(s.y).toBeLessThan(9); expect(Math.abs(s.x - 10)).toBeLessThan(1);
  });
  it('small on a hatch he drops into a cellar; the far end leads back', () => {
    const s = plain({ hatches: [{ x: 10, y: 0 }] }); put(s, 10); expect(types(run(s, { duck: true }, 0.5))).toContain('room-in'); run(s, {}, 1); expect(s.grounded).toBe(true); const seen = run(s, { x: 1 }, 4); expect(types(seen)).toContain('room-out'); expect(s.x).toBeGreaterThan(9); expect(s.trove!.room).toBe(-1); expect(s.kit!.purse).toBeGreaterThan(4);
  });
  it('every kind of room can be walked through to its way out', () => { for (const rooms of [0, 1, 2]) { const s = plain({ hatches: [{ x: 10, y: 0 }], rooms }); put(s, 10); run(s, { duck: true }, 0.5); for (let i = 0; i < 20 && s.trove!.room >= 0; i++) { run(s, { x: 1, jump: true }, 0.45); run(s, { x: 1 }, 0.15); } expect(s.trove!.room, `cellar ${rooms}`).toBe(-1); } });
  it('nothing of the level moves meanwhile', () => { const s = plain({ hatches: [{ x: 10, y: 0 }] }, { spawns: [walker(30, 5)] }); put(s, 10); run(s, { duck: true }, 0.5); const x = s.enemies[0].x; run(s, {}, 1); expect(s.enemies[0].x).toBe(x); });
  it('back at a post, he is out of it', () => { const s = plain({ hatches: [{ x: 10, y: 0 }] }); put(s, 10); run(s, { duck: true }, 0.5); s.kit!.clock = 0.01; run(s, {}, 4); expect(s.trove!.room).toBe(-1); expect(s.y).toBeLessThan(5); });
});
describe('the rest', () => {
  it('a clone shares nothing', () => { const s = plain({ boxes: [[4.5, 2.4, 'tx']] }), c = clone(s); put(c, 5); jump(c); expect(s.trove!.left[0]).toBe(10); expect(c.trove!.left[0]).toBe(9); });
  it('the pictures turn, and three are worth wicks', () => { expect(new Set([0, 0.35, 0.7].map(pictureAt)).size).toBe(3); expect(PICTURES.map(p => worth([p, p, p]))).toEqual([2, 3, 5]); expect(worth(['mote', 'moth', 'star'])).toBe(1); });
  it('points: more for one after another', () => { expect(pointsFor('stomp', 1)).toBe(100); expect(pointsFor('stomp', 3)).toBe(400); expect(pointsFor('stomp', 99)).toBe(6400); expect(pointsFor('stomp')).toBe(100); });
});

import { afterEach, describe, expect, it, vi } from 'vitest';
import { THREE as WEB } from '../src/boards/three/web';
import { forgetGifts, gifts, keepSail, readGifts } from '../src/gifts';
import { HOUSES } from '../src/houses';
import { useHouse } from '../src/level';
import { houseRoom } from '../src/levels/houses';
import { eraseData, loadSave, visit } from '../src/save';
import { clone, create, step, type GameEvent, type Input, type State } from '../src/sim';
import { CUPS } from '../src/sim-cup';
import { DOOR } from '../src/sim-house-kit';
import { SAILS, type Mark } from '../src/sim-sail';
import { PEOPLE, random, type Who } from './house-players';

const no: Input = { x: 0, jump: false, dash: false }, left: Input = { x: -1, jump: false, dash: false };
const enter = (house: string) => { useHouse(houseRoom(house)!); return create(); };
const run = (s: State, sec: number, f: (s: State, n: number) => Input = () => no) => { const seen: GameEvent[] = []; for (let n = 0; n < sec * 120; n++) { step(s, f(s, n)); seen.push(...s.events.map(e => ({ ...e }))); } return seen; };
const until = (s: State, f: (s: State, n: number) => Input, limit = 200) => { for (let n = 0; n < limit * 120; n++) { step(s, f(s, n)); if (s.house!.gift) return n / 120; } return 999; };
/** Runs from wall to wall, and jumps now and then. */
const runner = (jumps = 0, dash = 0) => { let way = 1; return (s: State, n: number): Input => { if (s.x > 14.5) way = -1; if (s.x < 1.6) way = 1; return { x: way, jump: jumps > 0 && n % jumps < 20, dash: dash > 0 && n % dash === 0 }; }; };
/** Jumps once, and then only keeps himself over the middle. */
const bouncer = (s: State): Input => ({ x: Math.abs(s.x - 7) < 0.6 ? 0 : Math.sign(7 - s.x), jump: s.grounded && Math.abs(s.x - 7) < 4 && !s.prevJump, dash: false });
function visitor(who: Who, seed: number, house: string) {
  const p = PEOPLE[who], r = random(seed), line: Input[] = []; let plan = no, think = 0, odd = 0, oddly = no, way = 1, aim = 7;
  return (s: State): Input => {
    if ((think -= 1 / 120) < 0) {
      think = p.think * (0.6 + r()); if (odd <= 0 && r() * 100 < p.wild) { odd = 0.3 + r() * 0.9; oddly = { x: Math.floor(r() * 3) - 1, jump: r() < 0.4, dash: r() < 0.1 }; } odd -= think; if (r() < 0.12) way = -way; if (s.x < 1.5) way = 1; if (s.x > 14 || (house === 'cup' && s.x > 12.5)) way = -1; if (r() < 0.2) aim = 7 + (r() - 0.5) * 9 * p.off;
      plan = odd > 0 ? oddly : house === 'sail' ? { x: r() < 0.88 ? way : 0, jump: r() < 0.15, dash: r() < 0.05 } : { x: Math.abs(s.x - aim) < 0.7 ? 0 : Math.sign(aim - s.x), jump: s.grounded && s.x > 2.2 && r() < 0.7, dash: false };
    }
    line.push(plan); return line.length > p.late * 120 ? line.shift()! : no;
  };
}
const ROOMS = ['sail', 'cup'];
describe('the rooms of World 3', () => {
  it('stand behind the two house stops of the board, under the same names', () => { const all = WEB.nodes.filter(n => n.kind === 'house'); expect(all.map(n => n.house).sort()).toEqual(['cup', 'sail']); for (const n of all) expect(houseRoom(n.house)!.name).toBe(n.name); });
  it('hold nothing that hurts, no lamp posts and no Old Flames', () => { for (const h of ROOMS) { const l = houseRoom(h)!; for (const k of ['spawns', 'thorns', 'posts', 'relics', 'blooms', 'motes', 'waters'] as const) expect(l[k], k).toHaveLength(0); expect(l.boss).toBeUndefined(); } });
  it('the door lets him go at any time, but not by brushing past it', () => { for (const h of ROOMS) { const s = enter(h); expect(run(s, 0.3 + DOOR.shy * 0.6, () => left).some(e => e.type === 'leave')).toBe(false); expect(run(s, 2, () => left).filter(e => e.type === 'leave')).toHaveLength(1); expect(s.house!.gift).toBe(0); } });
  it('a copy goes its own way', () => { for (const h of ROOMS) { const s = enter(h); run(s, 2.5, (_s, n) => ({ x: n < 60 ? 1 : 0, jump: n % 90 > 60, dash: false })); const c = clone(s), was = JSON.stringify(s.house); run(c, 5, (_s, n) => ({ x: 1, jump: n % 80 > 50, dash: false })); expect(JSON.stringify(s.house)).toBe(was); expect(JSON.stringify(c.house)).not.toBe(was); } });
});
describe('everybody gets the gift', () => {
  it.each(ROOMS.flatMap(h => (['steady', 'late', 'clumsy', 'child', 'aimless'] as const).map(w => [h, w] as const)))('%s: %s', (h, who) => {
    const t = Array.from({ length: 10 }, (_, i) => { const s = enter(h), v = until(s, visitor(who, i * 77 + 5, h)); expect(s.hp).toBe(3); return v; }).sort((a, b) => a - b); console.log(h, who, t.map(v => v.toFixed(0)).join(' '));
    expect(t[0]).toBeGreaterThan(12); expect(t[5]).toBeLessThan(50); expect(t[9]).toBeLessThan(90);
  });
});
describe('T, the Sail Loft', () => {
  it('he runs for some 25 s, and the sheet is full and goes up', () => { for (const [j, d] of [[0, 0], [150, 0], [70, 0], [0, 130], [90, 200]]) { const s = enter('sail'), t = until(s, runner(j, d)), n = s.house!.sail!.marks.length; expect(t).toBeGreaterThan(17); expect(t).toBeLessThan(36); expect(n).toBeGreaterThan(22); expect(n).toBeLessThanOrEqual(SAILS.most); } });
  it('every mark lies on the sheet, in the colour he stepped in last', () => { const s = enter('sail'), q = s.house!.sail!; let tint = -1; const f = runner(110, 170); for (let n = 0; n < 60 * 120 && !q.up; n++) { step(s, f(s, n)); for (const e of s.events) { if (e.type === 'dip') tint = e.n!; if (e.type === 'print') expect(q.marks[q.marks.length - 1].tint).toBe(tint); } } for (const m of q.marks) { expect(m.x).toBeGreaterThanOrEqual(SAILS.x0); expect(m.x).toBeLessThanOrEqual(SAILS.x1); expect(m.x + (m.kind === 2 ? m.to : 0)).toBeLessThanOrEqual(SAILS.x1); expect(m.z).toBeGreaterThan(-0.2); expect(m.z).toBeLessThan(SAILS.long + 0.2); } expect(new Set(q.marks.map(m => m.kind)).size).toBe(3); expect(new Set(q.marks.map(m => m.tint)).size).toBe(3); });
  it('dry feet leave nothing, standing still hauls nothing', () => { const s = enter('sail'); run(s, 3); expect(s.house!.sail!.roll).toBe(0); run(s, 3, (q, n) => ({ x: q.x > 2.5 ? -1 : q.x < 1.7 ? 1 : n % 40 < 20 ? 1 : -1, jump: false, dash: false })); expect(s.house!.sail!.marks).toHaveLength(0); });
  it('he jumps over a tray and keeps his colour', () => { const s = enter('sail'), q = s.house!.sail!; run(s, 1.8, p => ({ x: 1, jump: p.x > 6.6 && p.x < 7.8, dash: false })); expect(s.x).toBeGreaterThan(9); expect(q.marks.filter(m => m.x > 8.6 && m.x < 11.7).map(m => m.tint)).toEqual(expect.arrayContaining([0])); expect(q.marks.filter(m => m.x > 8.6 && m.x < 11.7).every(m => m.tint === 0)).toBe(true); });
  it('the bell hoists it early, but not at once', () => {
    const s = enter('sail'), q = s.house!.sail!, ring = (p: State): Input => ({ x: p.x < SAILS.bell.x - 0.2 ? 1 : 0, jump: p.grounded ? p.x > 14.9 && !p.prevJump : p.vy > 0, dash: false }); let seen = run(s, 4, ring); expect(seen.some(e => e.type === 'ring')).toBe(true); expect(q.up).toBe(0);
    run(s, 11, runner()); expect(q.marks.length).toBeGreaterThanOrEqual(SAILS.few); expect(q.up).toBe(0); seen = run(s, 5, ring); expect(seen.some(e => e.type === 'hoisted')).toBe(true); expect([...seen, ...run(s, 4)].filter(e => e.type === 'gift')).toHaveLength(1);
  });
  it('once it hangs, he may run on and it stays as it is', () => { const s = enter('sail'); until(s, runner()); const was = JSON.stringify(s.house!.sail!.marks); const more = run(s, 10, runner(80)); expect(JSON.stringify(s.house!.sail!.marks)).toBe(was); expect(more.some(e => e.type === 'gift' || e.type === 'print')).toBe(false); });
});
describe('P, the Cup', () => {
  it('seven bounces, each higher than the one before', () => { const s = enter('cup'), tops: number[] = []; let top = 0; const seen: GameEvent[] = []; for (let n = 0; n < 60 * 120 && !s.house!.gift; n++) { step(s, bouncer(s)); top = Math.max(top, s.y); for (const e of s.events) { seen.push({ ...e }); if (e.type === 'china') { tops.push(top); top = 0; } } } tops.push(top); expect(seen.filter(e => e.type === 'china').map(e => e.n)).toEqual([1, 2, 3, 4, 5, 6, 7]); for (let i = 1; i <= 7; i++) { expect(tops[i]).toBeGreaterThan(CUPS.high[i - 1] * 0.94); expect(tops[i]).toBeLessThan(CUPS.high[i - 1] * 1.08); } expect(seen.filter(e => e.type === 'view')).toHaveLength(1); expect(s.t).toBeGreaterThan(15); expect(s.t).toBeLessThan(26); });
  it('he comes to rest on the rim and keeps what he has', () => { const s = enter('cup'); run(s, 6, bouncer); const n = s.house!.cup!.n; expect(n).toBeGreaterThan(2); run(s, 5, () => left); expect(s.grounded).toBe(true); expect(s.x).toBeLessThan(CUPS.x0); expect(s.house!.cup!.n).toBeLessThanOrEqual(n + 1); });
  it('he can walk over the towel without being thrown', () => { const s = enter('cup'); run(s, 1, () => ({ x: 1, jump: false, dash: false })); expect(s.y).toBe(0); expect(s.house!.cup!.n).toBe(0); });
  it('after the view he may go up again, and out by the ladder', () => { const s = enter('cup'); until(s, bouncer); const seen = run(s, 9, bouncer); expect(seen.some(e => e.type === 'china' && e.n === 7)).toBe(true); expect(seen.some(e => e.type === 'gift' || e.type === 'view')).toBe(false); expect(run(s, 8, () => left).some(e => e.type === 'leave')).toBe(true); });
  it('nothing carries him over its edge', () => { const s = enter('cup'); run(s, 60, (q, n) => ({ x: n % 700 < 350 ? 1 : -1, jump: q.grounded, dash: n % 90 === 0 })); expect(s.x).toBeGreaterThan(0); expect(s.x).toBeLessThan(14); expect(s.y).toBeGreaterThanOrEqual(0); });
});
describe('what they give', () => {
  const kept = new Map<string, string>(), storage = { getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => void kept.set(k, v), removeItem: (k: string) => void kept.delete(k) }, stop = (h: string) => WEB.kept(WEB.nodes.find(n => n.house === h)!.id);
  afterEach(() => { kept.clear(); forgetGifts(); vi.unstubAllGlobals(); });
  it('his sail and the small cup, and both are there again after a reload', () => {
    vi.stubGlobal('localStorage', storage); const d = loadSave(); readGifts(d); expect(gifts).toMatchObject({ sail: [], cup: false }); const s = enter('sail'); until(s, runner(100, 160));
    expect(HOUSES.sail.give(d, stop('sail'), 0, s.house).first).toBe(true); const n = s.house!.sail!.marks.length; expect(gifts.sail).toHaveLength(n); expect(kept.get('lampling.sail')!.length).toBeLessThan(6000); expect(HOUSES.cup.give(d, stop('cup'), 0).first).toBe(true); expect(gifts.cup).toBe(true);
    const was = structuredClone(gifts.sail); Object.assign(gifts, { sail: [], cup: false }); readGifts(loadSave()); expect(gifts.sail).toEqual(was); expect(gifts.cup).toBe(true); expect(d.open!.some(k => k.includes('sail'))).toBe(false); expect(HOUSES.sail.give(d, stop('sail'), 0, s.house).first).toBe(false);
  });
  it('damaged marks are no sail, and do no harm', () => { vi.stubGlobal('localStorage', storage); const d = loadSave(); visit(d, stop('sail')); for (const bad of ['', 'x', '{}', '[]', '[1]', '[[1,2,0,0,1]]', '[[1,2,3,0,1,1]]', '[[99,2,0,0,1,1]]', '[["1",2,0,0,1,1]]', '[null]', JSON.stringify(Array(161).fill([2, 2, 0, 0, 1, 1]))]) { kept.set('lampling.sail', bad); readGifts(d); expect(gifts.sail, bad.slice(0, 30)).toEqual([]); } });
  it('no sail without the visit, and none after an erased save', () => { vi.stubGlobal('localStorage', storage); const d = loadSave(), m: Mark = { x: 2, z: 1, tint: 1, kind: 0, to: 1, wet: 1 }; keepSail(d, [m]); expect(gifts.sail).toEqual([]); visit(d, stop('sail')); readGifts(d); expect(gifts.sail).toEqual([m]); eraseData(); forgetGifts(); expect(kept.has('lampling.sail')).toBe(false); expect(gifts.sail).toEqual([]); });
});

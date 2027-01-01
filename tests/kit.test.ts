import { beforeEach, describe, expect, it, vi } from 'vitest';
import { HOUSE_GIVES, ITEMS, ROOM, bringHome, forgetKits, giveOnce, loadKits, mine, pocket, setOut, startAgain, storeKits, swap, use } from '../src/kit';
import { PATROLS, awakeAt, foesOn, walkOn } from '../src/foes';
import { webOf } from '../src/boards/webs';
import { ambush } from '../src/levels/house-chest';
import { levels, useHouse, useLevel, level, nightPlaces, tallPlaces, airyPlaces, coldPlaces, pipedPlaces, duskPlaces, type LevelData } from '../src/level';
import { KIT, SHADES, findsOf, newKit, timeOf, type KitStart } from '../src/sim-kit';
import { DT, clone, create, step, type Input, type State } from '../src/sim';

const box = new Map<string, string>(); vi.stubGlobal('localStorage', { getItem: (k: string) => box.get(k) ?? null, setItem: (k: string, v: string) => void box.set(k, v), removeItem: (k: string) => void box.delete(k) });
beforeEach(() => box.clear());
for (const places of [nightPlaces, tallPlaces, airyPlaces, coldPlaces, pipedPlaces, duskPlaces]) places(true);
const start = (o: Partial<KitStart> = {}): KitStart => ({ shade: null, wicks: 4, purse: 0, ...o }), none: Input = { x: 0, jump: false, dash: false };
/** A level of level ground, `wide` metres of it, with whatever a test wants in it. */
function plain(more: Partial<LevelData> = {}, kit: Partial<KitStart> = {}, gentle = false): State {
  useLevel(0); const l = { ...levels[0], solids: [{ kind: 'ground', x: -5, y: -3, w: 400, h: 3 }], motes: [], blooms: [], spawns: [], posts: [], relics: [], thorns: [], springs: [], signs: [], boss: undefined, goal: { x: 390, y: 0 }, start: { x: 2, y: 0 }, floor: -8, trove: {}, ...more } as unknown as LevelData; useHouse(l); return create(gentle, start(kit));
}
const run = (s: State, inp: Partial<Input>, seconds: number, seen: string[] = []) => { for (let i = 0; i < seconds / DT; i++) { step(s, { ...none, ...inp }); seen.push(...s.events.map(e => e.type)); } return seen; };
const snuffer = (x: number, kind = 'snuffer') => ({ kind, x, y: 0, range: 0.2 } as unknown as LevelData['spawns'][number]);

describe('shades', () => {
  it('hang in every level, out of walls and brambles, never two close together', () => {
    expect(levels.length).toBeGreaterThan(70); for (const l of levels) { const f = findsOf(l); expect(f.length, l.id).toBeGreaterThan(0); for (const p of f) { expect(l.solids.some(o => o.kind !== 'leaf' && p.x > o.x && p.x < o.x + o.w && p.y > o.y && p.y < o.y + o.h), `${l.id} ${p.x} ${p.y}`).toBe(false); } if (f[1]) expect(Math.hypot(f[0].x - f[1].x, f[0].y - f[1].y)).toBeGreaterThan(15); }
  });
  it('take one hit for him, and then he has none', () => {
    const s = plain({ spawns: [snuffer(6)] }, { shade: 'spark' }), seen = run(s, { x: 1 }, 1.5); expect(seen).toContain('shade-off'); expect(s.hp).toBe(3); expect(s.kit!.shade).toBeNull();
  });
  it('spark: throws two at a time, and a spark puts out a snuffer', () => {
    const s = plain({ spawns: [snuffer(9)] }, { shade: 'spark' }); s.face = 1; let most = 0; for (let i = 0; i < 1.4 / DT; i++) { step(s, { ...none, act: i % 6 < 3 }); most = Math.max(most, s.kit!.shots.length); } expect(most).toBe(2); expect(s.enemies[0].alive).toBe(false);
  });
  it('tinker: a hammer falls in an arc and beats what a spark does not', () => {
    const at = (shade: 'spark' | 'tinker') => { let beaten = false; for (let x = 5; x < 11; x += 0.5) { const s = plain({ spawns: [snuffer(x, 'thimbler')] }, { shade }); s.face = 1; for (let i = 0; i < 1.6 / DT && !beaten; i++) { step(s, { ...none, act: i === 5 }); s.hp = 3; beaten = !s.enemies[0].alive; } } return beaten; }; expect(at('tinker')).toBe(true); expect(at('spark')).toBe(false);
  });
  it('moth: glides, and flies only after a run', () => {
    const drop = (shade: 'moth' | null) => { const s = plain({}, { shade }); s.y = 12; s.grounded = false; run(s, {}, 0.1); run(s, { jump: true }, 1); return s.y; }; expect(drop('moth')).toBeGreaterThan(drop(null) + 3);
    const a = plain({}, { shade: 'moth' }); run(a, { x: 1 }, 2.2); expect(a.kit!.meter).toBe(1); const seen = run(a, { x: 1, jump: true }, 2); expect(seen).toContain('fly'); expect(a.y).toBeGreaterThan(4.9); run(a, { x: 1 }, 6); expect(a.y).toBe(0);
    const b = plain({}, { shade: 'moth' }); run(b, { x: 1 }, 0.3); expect(run(b, { x: 1, jump: true }, 1)).not.toContain('fly');
  });
  it('everwind: flies from standing, for the whole level', () => { const s = plain({}, { wind: true }); expect(s.kit!.shade).toBe('moth'); run(s, { jump: true }, 0.4); for (let i = 0; i < 30; i++) { run(s, {}, 0.1); run(s, { jump: true }, 0.4); } expect(s.y).toBeGreaterThan(3); });
  it('stone: he stands still, and nothing touches him', () => {
    const s = plain({ spawns: [snuffer(5)] }, { shade: 'stone' }); run(s, { duck: true }, 0.1); const seen = run(s, { duck: true, act: true }, 0.1); expect(seen).toContain('stone-on'); s.x = 5; expect(run(s, { x: 1, act: true }, 2)).not.toContain('hurt'); expect(s.kit!.shade).toBe('stone'); expect(run(s, { act: true }, 3)).toContain('stone-off');
  });
  it('bright: puts out whoever he touches, for ten seconds', () => { const s = plain({ spawns: [snuffer(6)] }, { bright: true }), seen = run(s, { x: 1 }, 1.5); expect(seen).not.toContain('hurt'); expect(s.enemies[0].alive).toBe(false); expect(run(s, {}, 10)).toContain('blaze-off'); });
  it('a clone does not share anything with him', () => { const s = plain({}, { shade: 'spark' }); run(s, { act: true }, 0.1); const c = clone(s); run(c, {}, 1); expect(s.kit!.shots).toHaveLength(1); expect(c.kit!.shots).toHaveLength(1); expect(c.kit!.shots[0].x).not.toBe(s.kit!.shots[0].x); });
});
describe('wicks, motes and the clock', () => {
  const lose = (s: State) => { for (let i = 0; i < 3; i++) { s.safe = 0; s.hp = 1; s.y = -20; run(s, {}, 1.5); if (s.events) break; } };
  it('a hundred motes are a wick', () => { const s = plain({ motes: [{ x: 4, y: 0.6 }] as LevelData['motes'] }, { purse: 99 }), seen = run(s, { x: 1 }, 1); expect(seen).toContain('wick-up'); expect(s.kit!.wicks).toBe(5); expect(s.kit!.purse).toBe(0); });
  it('no hearts left: a wick; none of those left: it is dark', () => {
    const s = plain({}, { wicks: 1, shade: 'spark' }); lose(s); expect(s.kit!.wicks).toBe(0); expect(s.kit!.over).toBe(false); expect(s.kit!.shade).toBeNull(); expect(s.hp).toBe(3); lose(s); expect(s.kit!.over).toBe(true);
  });
  it('time runs out, warns, costs a wick and starts again', () => {
    const s = plain(); s.kit!.clock = KIT.press + 0.05; expect(run(s, {}, 0.2)).toContain('hurry'); s.kit!.clock = 0.05; const seen = run(s, {}, 3); expect(seen).toContain('time-up'); expect(s.kit!.wicks).toBe(3); expect(s.kit!.clock).toBeGreaterThan(290);
  });
  it('gentle: nobody counts, and no wick goes out', () => { const s = plain({}, {}, true); expect(s.kit!.clock).toBe(-1); lose(s); expect(s.kit!.wicks).toBe(4); });
  it('longer where a keeper waits', () => { for (const l of levels) expect(timeOf(l)).toBe(l.boss || l.sweep ? 400 : 300); });
  it('ninety-nine is the most', () => { const s = plain({ motes: [{ x: 4, y: 0.6 }] as LevelData['motes'] }, { purse: 99, wicks: 99 }); run(s, { x: 1 }, 1); expect(s.kit!.wicks).toBe(99); });
});
describe('his things', () => {
  it('are kept, and rubbish is not believed', () => {
    const k = loadKits(); expect(mine(k).wicks).toBe(4); pocket(k, 'kite'); mine(k).shade = 'carp'; mine(k).purse = 55; k.foes.one = [{ at: 'x', prize: 'moth', naps: 2 }]; storeKits(k); expect(loadKits()).toEqual(k);
    for (const bad of ['x', '7', '[]', 'null', '{"packs":5}', '{"packs":[{"wicks":"no","purse":-3,"shade":"hat","pocket":["constructor","kite",4]}],"foes":{"one":[null,{"prize":"kite"}]},"turn":1}']) { box.set('lampling.kit', bad); const r = loadKits(); expect(r.packs).toHaveLength(2); expect(r.packs[0].wicks).toBe(4); expect(r.packs[0].shade).toBeNull(); expect(r.turn).toBe(0); }
    expect(forgetKits().packs[0].pocket).toEqual([]);
  });
  it('are used once, and not for nothing', () => {
    const k = loadKits(); expect(use(k, 'bright')).toBe(false); pocket(k, 'bright'); pocket(k, 'bright'); expect(use(k, 'bright')).toBe(true); expect(use(k, 'bright')).toBe(false); expect(setOut(k, true).bright).toBe(false); expect(setOut(k).bright).toBe(true); expect(setOut(k).bright).toBe(false); expect(use(k, 'bright')).toBe(true); pocket(k, 'moth'); expect(use(k, 'moth')).toBe(true); expect(mine(k).shade).toBe('moth');
    expect(giveOnce(k, 'house:a', 'kite')).toBe(true); expect(giveOnce(k, 'house:a', 'kite')).toBe(false); for (let i = 0; i < 40; i++) pocket(k, 'kite'); expect(mine(k).pocket).toHaveLength(ROOM);
  });
  it('two players have their own', () => { const k = loadKits(); k.two = true; pocket(k, 'kite'); mine(k).wicks = 9; swap(k); expect(mine(k).pocket).toEqual([]); expect(mine(k).wicks).toBe(4); swap(k); expect(mine(k).wicks).toBe(9); });
  it('come home from a level, and a new start leaves the pocket alone', () => { const k = loadKits(); pocket(k, 'kite'); useLevel(0); bringHome(k, newKit({ shade: 'spark', wicks: 7, purse: 12 }, false)); expect(mine(k)).toMatchObject({ shade: 'spark', wicks: 7, purse: 12 }); startAgain(k); expect(mine(k)).toMatchObject({ shade: null, wicks: 4, purse: 0, pocket: ['kite'] }); });
  it('every gift is a thing', () => { for (const v of [...Object.values(HOUSE_GIVES), ...PATROLS.flat(), ...SHADES]) expect(ITEMS[v]).toBeDefined(); });
});
describe('road snuffers', () => {
  it('walk from stop to stop, never into houses, the last place, each other or him', () => {
    PATROLS.forEach((prizes, w) => { const k = loadKits(), web = webOf(w)!, foes = foesOn(k, web, w), p = { done: new Set<string>(), walked: new Set<number>() } as never, home = web.nodes.find(n => n.kind === 'level')!.id; expect(foes).toHaveLength(prizes.length); expect(new Set(foes.map(f => f.at)).size).toBe(foes.length); expect(foes.some(f => f.at === home)).toBe(false);
      let went = 0; for (let i = 0; i < 300; i++) { const was = foes.map(f => f.at); walkOn(foes, web, p, home); foes.forEach((f, j) => { const n = web.node(f.at); expect(['house', 'start']).not.toContain(n.kind); expect(f.at).not.toBe(web.last); expect(f.at).not.toBe(home); if (f.at !== was[j]) { went++; expect(web.ways(was[j]).some(e => e.to === f.at)).toBe(true); } }); expect(new Set(foes.map(f => f.at)).size).toBe(foes.length); } expect(went, `world ${w + 1}`).toBeGreaterThan(20); });
  });
  it('sleep for as long as the music box says', () => { const k = loadKits(), web = webOf(1)!, foes = foesOn(k, web, 1), at = foes[0].at; foes.forEach(f => { f.naps = 2; }); expect(awakeAt(foes, at)).toBeUndefined(); const p = { done: new Set<string>(), walked: new Set<number>() } as never; walkOn(foes, web, p, 'x'); expect(foes[0].at).toBe(at); walkOn(foes, web, p, 'x'); expect(awakeAt(foes, at)).toBeDefined(); });
  it('on the road: once they are beaten the chest gives what they guarded', () => {
    for (const two of [false, true]) { useHouse(ambush(two, 'kite')); const s = create(false, start({ shade: 'tinker' })); expect(s.house!.chest!.guards).toHaveLength(two ? 2 : 1); expect(level.prize).toBe('kite'); for (const g of s.house!.chest!.guards) g.out = 0.8; const seen = run(s, {}, 1.2); s.x = 12.5; run(s, {}, 4, seen); expect(seen).toContain('prize'); expect(seen).not.toContain('hook'); expect(seen).toContain('leave'); }
  });
});
describe('the way round him is a fight that can be won', () => {
  /** Runs up, jumps when a snuffer is near and steers on to its hat. */
  const fight = (two: boolean, shade: KitStart['shade']) => { useHouse(ambush(two, 'kite')); const s = create(false, start({ shade })); let i = 0, was = s.kit!.wicks; for (; i < 90 / DT && !s.events.some(e => e.type === 'leave') && s.kit!.wicks === was; i++) { const g = s.house!.chest!.guards.filter(g => !g.out).sort((a, b) => Math.abs(a.x - s.x) - Math.abs(b.x - s.x))[0], to = g ? g.x : 12.5, d = to - s.x; step(s, { x: Math.abs(d) < 0.25 ? 0 : Math.sign(d), jump: !!g && (Math.abs(d) < 3.4 && s.grounded && g.y < 0.3 || !s.grounded && s.vy > 0), dash: false, act: i % 40 < 4 }); if (s.events.some(e => e.type === 'prize')) return { t: i * DT, hp: s.hp }; } return null; };
  it('with and without a shade', () => { for (const two of [false, true]) for (const shade of [null, 'spark', 'moth', 'tinker', 'stone', 'carp'] as const) expect(fight(two, shade), `${two} ${shade}`).not.toBeNull(); });
});

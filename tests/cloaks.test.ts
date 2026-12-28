import { describe, expect, it } from 'vitest';
import { level, useLevel } from '../src/level';
import { CALLS, DOOR1, DOOR2, DOOR3, DOOR4, FIRST, FLOOR, GREAT, HALL, HIS, LOBBY, PAIR, SEA, SEADOOR, SECOND, SMALL } from '../src/levels/cloaks';
import { clone, create, sillOpen, step, type State } from '../src/sim';
import { hatchOpen } from '../src/sim-hatch';
import { BUTTONBY, handHome } from '../src/sim-buttonby';
import { CUFF, isChild } from '../src/sim-cuff';
import { checkLevel } from './check';
import { D, I, field, visit } from './cloaks-player';
import { checkNight } from './night-check';
import { left, right, still } from './night-lab';

checkLevel('cloaks'); checkNight('cloaks');
const holds = [DOOR1, DOOR2, DOOR3].map(d => D.solids[d].held!), wild = D.spawns.flatMap((p, i) => (p.kind === 'sleeve' && p.y > -50 && !holds.includes(i) && !isChild(p) ? [p] : []));
const at = (x: number, y: number, by = -1): State => { useLevel(I); const s = create(); Object.assign(s, { x, y, grounded: false }); const t = s.noon!.tide!; if (by >= 0) { t.by = t.kept = by; t.h = t.to = D.blooms[by].boat ?? D.blooms[by].y - 0.3; s.glow[by] = 1; } step(s, still); return s; };

describe('the sleeves of the cloakroom', () => {
  it('that hold a door have no flower near them, else nobody could ever shake their hand', () => { for (const i of holds) for (const b of D.blooms) if (!b.tide) expect(Math.hypot(b.x - D.spawns[i].x, b.y - D.spawns[i].y), `${i}`).toBeGreaterThan(CUFF.warm); });
  it('the first grown-up cannot get at him while he walks on the floor, and he sees it stretch out and tremble', () => { for (const gentle of [false, true]) { const s = at(FIRST.x0 + 1, FLOOR); s.gentle = gentle; let seen = 0; for (let n = 0; n < 120 * 30; n++) { step(s, Math.floor(n / 240) % 2 ? left : right); if (s.events.some(e => e.type === 'tremble-hand' && e.i === 1)) seen++; } expect([s.hp, seen > 2]).toEqual([3, true]); expect(hatchOpen(s, DOOR2)).toBe(false); } });
  it('its door and the two small ones let nobody by who has not shaken a hand', () => { for (const [d, x, y] of [[DOOR1, 34, FLOOR], [DOOR2, 50, FLOOR], [DOOR3, 178, SMALL.y]] as const) for (const jumps of [40, 90]) { const s = at(x, y); for (let n = 0; n < 120 * 14; n++) { step(s, { x: 1, jump: n % jumps < jumps / 2, dash: n % 77 === 0 }); for (const c of s.noon!.cuff!) c.x = -99; s.hp = 3; } expect(s.x, `door ${d}`).toBeLessThan(D.solids[d].x + 0.1); } });
  it('there is always a way past the others, out of their reach', () => {
    const shut = () => false, far = (x: number, y: number) => (wild.some(p => Math.hypot(p.x - x, p.y - y - 0.5) < p.range + 0.45) ? 1e6 : 0);
    const f = field(SMALL.x0 + 1, SMALL.y + 0.2, shut, far); const start = f[Math.round((FIRST.x1 - 4 + 7) / 0.4) + 585 * Math.round((FLOOR + 0.4 + 10) / 0.4)]; expect(start).toBeLessThan(1e4); expect(start).toBeGreaterThan(200);
  });
  it('the last door is his: nothing opens it but six handshakes', () => { const s = at(HIS.x1 - 3, FLOOR); for (let n = 0; n < 120 * 20; n++) { step(s, { x: 1, jump: false, dash: false }); s.hp = 3; for (const h of s.noon!.hands!.h) h.still = 0; } expect(hatchOpen(s, DOOR4)).toBe(false); expect(s.x).toBeLessThan(HIS.x1); });
});

describe('the sea can never lock anybody in', () => {
  it('goes away only where two doors stand open already, and the flower that calls it back stands before the only door that needs it', () => { const low = D.blooms[CALLS.low], high = D.blooms[CALLS.high], o = D.solids[SEADOOR]; expect(low.x).toBeGreaterThan(D.solids[DOOR2].x + 1); expect(low.x).toBeLessThan(HALL.x1); expect(high.x).toBeLessThan(o.x); expect(o.x - high.x).toBeLessThan(3); expect(D.blooms.filter(b => b.tide)).toHaveLength(2); expect(sillOpen(at(99, 2.3, CALLS.high), SEADOOR)).toBe(true); expect(sillOpen(at(99, 2.3, CALLS.low), SEADOOR)).toBe(false); expect(D.blooms[CALLS.high].y - 0.3).toBeCloseTo(SEA); });
  const spots: [number, number][] = [[58.6, FLOOR], [68.8, -7], [71, -4.6], [73.6, -4.6], [77, FLOOR], [79.3, -7], [86, FLOOR], [93.3, -7.1], [96.7, -4.7], [100, FLOOR], [93.3, -2.3], [96.3, 0.1], [99, 2.3], [101.4, 2.3]];
  it.each([['gone', CALLS.low], ['here', CALLS.high], ['as at the start', -1]])('from everywhere in the hall, with the sea %s', (_n, by) => { for (const [x, y] of spots) for (const dry of [false, true]) { const r = visit({ late: 0.25, habit: 'timid' }, { x, y, by, dry, secs: 60, until: s => s.post >= 1 }); expect(r.ok, `${x},${y}: he is at ${r.s.x.toFixed(1)},${r.s.y.toFixed(1)}`).toBe(true); } }, 300000);
  it('nor does he need the sea to go back to the first room, when it is gone', () => { const s = at(75, -4.6, CALLS.low); for (let n = 0; n < 120 * 30 && s.x > LOBBY.x1 + 2; n++) step(s, left); expect(s.x).toBeLessThan(SECOND.x0 + 12); expect(level.id).toBe('cloaks'); });
  it('from every other place there is a way on to the bell', () => { for (const [x, y] of [[1, 3], [13, FLOOR], [23, FLOOR], [36, FLOOR], [44, FLOOR], [104, 2.3], [109, 7.2], [112, FLOOR], [128, FLOOR], [GREAT.x1 - 1, -2], [149, -3], [159, FLOOR], [PAIR.x1 - 1, FLOOR], [175, -2], [188, FLOOR], [205, 0]] as const) { const r = visit({ late: 0.3, habit: 'timid' }, { x, y, by: x > 103 ? CALLS.high : -1, secs: 200 }); expect(r.ok, `${x},${y}: he is at ${r.s.x.toFixed(1)},${r.s.y.toFixed(1)}`).toBe(true); } }, 300000);
});

describe('visitors', () => {
  const lates = [0.25, 0.35, 0.45];
  it('timid and late ones, who never dash, get there by either way and seldom lose a light', () => { let hurt = 0; for (const late of lates) for (const dry of [false, true]) for (const seed of [7, 91]) { const r = visit({ late, habit: 'timid', seed }, { dry, secs: 200 }); expect(r.ok, `${late} ${dry} ${seed} at ${r.s.x.toFixed(1)},${r.s.y.toFixed(1)} ${r.log.join()}`).toBe(true); expect(r.falls).toBe(0); hurt += r.hurts; } expect(hurt).toBeLessThan(8); }, 300000);
  it('bold ones get there, with a dash and without', () => { for (const late of lates) for (const dashes of [false, true]) { const r = visit({ late, habit: 'bold', dashes }, { secs: 260 }); expect(r.ok, `${late} ${dashes} at ${r.s.x.toFixed(1)},${r.s.y.toFixed(1)} ${r.log.join()}`).toBe(true); } }, 300000);
  it('greedy ones, who want every spark they see, get there too', () => { for (const late of lates) for (const dry of [false, true]) { const r = visit({ late, habit: 'timid', greedy: true }, { dry, secs: 300 }); expect(r.ok, `${late} ${dry} at ${r.s.x.toFixed(1)},${r.s.y.toFixed(1)} ${r.log.join()}`).toBe(true); expect(r.s.motes.filter(Boolean).length).toBeGreaterThan(30); } }, 300000);
  it('whoever understands nothing at all gets there as well, only later', () => { for (const seed of [7, 91, 1234]) for (const gentle of [false, true]) { const r = visit({ late: 0.35, habit: 'blind', seed }, { gentle, secs: 420 }); expect(r.ok, `${seed} ${gentle} at ${r.s.x.toFixed(1)},${r.s.y.toFixed(1)} ${r.log.join()}`).toBe(true); } }, 300000);
  it('get there from every post, right after a fall, in both modes', () => { for (const gentle of [false, true]) for (let post = 0; post < D.posts.length; post++) for (const safe of [0, 1.2]) for (const habit of ['timid', 'bold'] as const) { const r = visit({ late: 0.3, habit }, { post, safe, gentle, secs: 220 }); expect(r.ok, `${post} ${gentle} ${habit} at ${r.s.x.toFixed(1)},${r.s.y.toFixed(1)} ${r.log.join()}`).toBe(true); } }, 300000);
});

describe('Old Buttonby', () => {
  const his = D.hands!;
  it('looks up first, and then reaches with one hand at a time, later with two from opposite sides', () => { const s = at(his.x + 12, FLOOR + 5); for (let n = 0; n < 120 * 1.7; n++) step(s, still); expect(s.noon!.hands!.h.some(h => h.awake)).toBe(false); let most = 0; for (let n = 0; n < 1200; n++) { step(s, still); s.hp = 3; most = Math.max(most, s.noon!.hands!.h.filter(h => h.awake).length); } expect(most).toBe(1); s.noon!.hands!.got = 4; [0, 1, 3, 4].forEach(k => (s.noon!.hands!.h[k].shaken = true)); for (let n = 0; n < 1200; n++) { step(s, still); s.hp = 3; const on = s.noon!.hands!.h.filter(h => h.awake); if (on.length > 1) expect(Math.hypot(on[0].bx - on[1].bx, on[0].by - on[1].by)).toBeGreaterThan(BUTTONBY.off); } });
  it('a hand that has been shaken stays a friend, also after a fall', () => { const s = at(his.x + 12, FLOOR + 5), m = s.noon!.hands!; Object.assign(m.h[0], { shaken: true }); m.got = 1; s.post = 3; s.hp = 1; let fell = false; for (let n = 0; n < 120 * 40 && !fell; n++) { const c = s.noon!.hands!.h.find(h => h.awake && !h.still); step(s, { x: c ? Math.sign(c.x - s.x) : 0, jump: !!c && c.y > s.y + 0.5 && n % 30 < 15, dash: false }); s.hp = Math.min(1, s.hp); fell = s.falls > 0; } expect(fell).toBe(true); expect(s.noon!.hands!.h[0].shaken).toBe(true); expect(s.noon!.hands!.got).toBeGreaterThanOrEqual(1); });
  it('the bell waits until he has sat down, and then his wardrobe opens', () => { const s = at(his.x + 20, FLOOR), m = s.noon!.hands!; m.h.forEach(h => { h.shaken = true; [h.x, h.y] = handHome(h); }); m.got = 6; const said: string[] = []; for (let n = 0; n < 120 * 9 && !s.won; n++) { step(s, right); said.push(...s.events.map(e => e.type)); if (m.done < BUTTONBY.opens - 0.1) expect(s.x).toBeLessThan(HIS.x1); } expect(said).toContain('buttonby-done'); expect(s.won).toBe(true); });
  it('is met by ninety people in good time, at three delays and in three windows', () => { let hurts = 0; const times: number[] = []; for (const sees of [5.56, 13.2, 10.9]) for (const late of [0.25, 0.35, 0.45]) for (const seed of [3, 7, 19, 42, 77, 91, 123, 555, 1234, 4321]) { const r = visit({ late, seed, sees, habit: times.length % 2 ? 'timid' : 'bold' }, { post: 3, secs: 150, until: s => s.noon!.hands!.got === 6 }); expect(r.ok, `${sees} ${late} ${seed} ${r.log.join()}`).toBe(true); expect(r.falls).toBeLessThan(3); hurts += r.hurts; times.push(r.time); } times.sort((a, b) => a - b); expect(times[45]).toBeLessThan(60); expect(times[89]).toBeLessThan(130); expect(hurts / 90).toBeLessThan(3); }, 300000);
  it('his state is plain and can be copied', () => { const s = at(his.x + 12, FLOOR + 5); for (let n = 0; n < 900; n++) step(s, still); const t = clone(s); for (let n = 0; n < 900; n++) { const inp = { x: n % 300 < 150 ? 1 : -1, jump: n % 50 < 20, dash: n % 200 === 0 }; step(s, inp); step(t, inp); } expect(JSON.stringify(t)).toBe(JSON.stringify(s)); });
});

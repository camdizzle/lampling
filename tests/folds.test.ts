import { describe, expect, it } from 'vitest';
import { level, levels, useLevel } from '../src/level';
import { HANGS } from '../src/levels/folds';
import { DT, create, isGone, noonAt, step, type State } from '../src/sim';
import { SLIP, boltDrop, boltMode } from '../src/sim-bolt';
import { checkLevel } from './check';
import { DOORS, F, NIGHTS, visit, type Guest } from './folds-player';

checkLevel('folds');
const I = levels.findIndex(l => l.id === 'folds'), mid = (i: number) => F.solids[i].x + F.solids[i].w / 2, still = { x: 0, jump: false, dash: false }, right = { x: 1, jump: false, dash: false };
const at = (x: number, y = 0, gentle = false) => { useLevel(I); const s = create(gentle); Object.assign(s, { x, y }); return s; }, run = (s: State, secs: number, input = still, each?: (s: State) => void) => { for (let n = 0; n < secs / DT; n++) { step(s, input); each?.(s); } return s; };
const mode = (s: State, i: number) => (useLevel(I), boltMode(s, i));

describe('people on the stair of falling nights', () => {
  it('200 of them, who stop near each edge, look, and then jump: nobody falls', () => {
    let over = 0; const fell: string[] = [];
    for (let k = 1; k <= 200; k++) {
      useLevel(I); let r = k * 7919; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647; rnd(); rnd();
      const s = create(); Object.assign(s, { x: 166, y: 9, post: 1, safe: 0 }); const gap = () => 0.15 + rnd() * 0.75; let g = gap(), t = 0, j = 0, stand = 0, edge = -9, called = false;
      while (t < 60 && s.x < 185 && s.y > 5) {
        let x = 1, jump = false; if (s.grounded) {
          const here = level.solids.flatMap((q, i) => ((q.kind === 'ground' || (q.kind === 'bolt' && s.noon!.bolt!.since[i])) && s.x > q.x - 0.36 && s.x < q.x + q.w + 0.36 && Math.abs(q.y - (q.kind === 'bolt' ? q.my! : 0) + q.h - s.y) < 0.3 ? [q.x + q.w] : [])).sort((a, b) => b - a)[0] ?? s.x + 9;
          if (here !== edge) { edge = here; stand = 0; g = gap(); called = false; } if (s.x > here - g && here < 184) { x = 0; stand += DT; if (stand > (called ? 1.1 : 1.6)) { j = 0.25; stand = 0; } }
        }
        if (j > 0) { j -= DT; jump = true; } if (!s.grounded) { const to = [174.4, 178, 181.6, 186].find(c => c > edge)!, d = to - s.x - s.vx * 0.12; x = Math.abs(d) < 0.25 ? 0 : Math.sign(d); }
        step(s, { x, jump, dash: false }); t += DT; if (s.events.some(e => (e.type as string) === 'slip')) called = true;
      }
      if (s.x >= 185) over++; else fell.push(`${k} at ${s.x.toFixed(1)}`);
    }
    expect(fell).toEqual([]); expect(over).toBe(200);
  }, 60000);
  it('whoever drops beside the first step climbs out again by the rungs', () => {
    const s = at(172.6, 4); s.post = 1; let t = 0, up = false; const rungs = level.solids.filter(o => o.kind === 'leaf' && o.x === 171.9).map(o => o.y + o.h).sort((a, b) => a - b); expect(rungs.length).toBe(2);
    for (; t < 6 && !up; t += DT) { step(s, { x: Math.sign(172.6 - s.x) * (Math.abs(172.6 - s.x) > 0.1 ? 0.5 : 0), jump: Math.floor(t / 0.5) % 2 === 1, dash: false }); up = s.grounded && s.y >= rungs[1] - 0.05; } expect(up).toBe(true);
  });
});

describe('nights that fall', () => {
  it('shakes, falls, lies, goes up again and rests; and its door is open while it lies and for the first half of its way up', () => {
    const i = NIGHTS[1], s = at(21 - 2.7), seen: string[] = []; run(s, 0.12, right); s.x = 12.2; for (let n = 0; n < 9 / DT; n++) { step(s, still); const m = mode(s, i); if (seen[seen.length - 1] !== m) seen.push(m); }
    expect(seen).toEqual(['shake', 'fall', 'lie', 'wind', 'rest', 'shelf']); expect(boltDrop(F.solids[i], 99)).toBe(0); expect(level.id).toBe('folds');
    const j = NIGHTS[2], d = DOORS.find(k => F.solids[k].bolt === j)!, q = at(29); let lying = 0, shut = 0, high = 0; run(q, 0.2, right); q.x = 24; run(q, 8, still, z => { const m = mode(z, j); if (m === 'lie') { lying++; if (!isGone(z, d)) shut++; } if (m === 'wind' && -noonAt(z, j)[1] < F.solids[j].my! * 0.4 && isGone(z, d)) high++; }); expect(lying).toBeGreaterThan(100); expect(shut).toBe(0); expect(high).toBe(0);
  });
  it('the first one cannot hurt anybody, wherever he stands and whatever he does under it', () => {
    for (let x = 5; x < 13; x += 0.35) { const s = at(x), hp = s.hp; run(s, 5); expect(s.hp, `at ${x}`).toBe(hp); const q = at(x); run(q, 5, { x: 0, jump: true, dash: false }); expect(q.hp).toBe(hp); }
  });
  it('one that comes all the way down bruises whoever stays under it, and nobody who runs on', () => { const s = at(21), hp = s.hp; run(s, 1.4); expect(s.hp).toBe(hp - 1); const q = at(15.6); run(q, 2, right); expect(q.hp).toBe(hp); });
  it('carries him up, over the shelf of the ride and up the shaft', () => {
    for (const [i, up] of [[NIGHTS[6], 7.5], [NIGHTS[12], 9]] as const) { const s = at(mid(i) - 2.2); run(s, 0.05); s.x -= 1.5; run(s, 1.6); expect(mode(s, i)).toBe('lie'); s.x = mid(i); s.y = noonAt(s, i)[1] + F.solids[i].y + 1.01; s.vy = 0; run(s, 4); expect(s.y, `roll ${i}`).toBeGreaterThan(up - 0.5); }
  });
  it('upstairs nothing is put back, not after a fall either', () => {
    for (const i of NIGHTS.filter(k => F.solids[k].stays)) { const o = F.solids[i], floor = o.y - o.my!, s = at(mid(i) - 2.2, floor); s.safe = 9; run(s, 0.03); s.x = 1; s.y = 0; run(s, 6); expect(mode(s, i)).toBe('lie'); s.y = -20; s.hp = 1; run(s, 4); expect(mode(s, i), `after a fall, ${i}`).toBe('lie'); expect(noonAt(s, i)[1]).toBeCloseTo(-o.my!, 3); }
  });
  it('no door closes on him', () => {
    for (const d of DOORS) for (const off of [-0.9, -0.4, 0, 0.5, 1]) { const o = F.solids[d], s = at(mid(d) + off); s.safe = 99; s.noon!.rush!.over = true; s.noon!.bolt!.since[o.bolt!] = 1.4; let shut = 0; run(s, 9, still, z => { if (!isGone(z, d)) shut++; }); expect(shut, `door ${d} from ${off}`).toBe(0); }
  });
  it('every night has its picture and its two bars', () => { expect(HANGS.length).toBe(NIGHTS.length); expect(SLIP.shake).toBeGreaterThan(0.4); });
});

describe('the long row', () => {
  const R = F.rush!;
  it('a runner is never hit, never held up and never caught: from 4 to 15 before it, fresh, hurt or set back, both modes', () => {
    for (const gentle of [false, true]) for (const safe of [0, 1.5]) for (const from of [4, 9, 15]) for (const pace of [1, 0.8]) { const r = visit({ late: 0.25, habit: 'runs', pace }, { x: R.x0 - from, y: 0, post: 0, safe, gentle, secs: 60, until: s => s.x > 125.5 }), who = `${gentle} ${safe} ${from} ${pace}`; expect(r.ok, who).toBe(true); expect(r.hurts + r.caught, who).toBe(0); expect(r.held, who).toBeLessThan(0.05); if (pace === 1) expect(r.close, who).toBeGreaterThan(7); }
  }, 240000);
  it('whoever dawdles is caught, is set down at its post, and gets through in the end', () => {
    const s = at(R.x0 - 1); run(s, 0.5, right); let caught = 0; run(s, 6, still, z => { for (const e of z.events) if (e.type === 'caught') caught++; }); expect(caught).toBe(1); expect(s.x).toBeCloseTo(F.posts[0].x, 0); expect(s.noon!.rush!.x).toBeNull();
    const r = visit({ late: 0.05, habit: 'stops' }, { x: F.posts[0].x, y: 0, post: 0, secs: 120, gentle: true, until: z => z.x > 126 }); expect(r.ok).toBe(true); expect(r.falls).toBe(0);
  }, 60000);
});

describe('visitors', () => {
  const there = (s: State) => s.x > 202.4 && s.y > 8.5;
  it('who see everything a quarter or a third of a second late reach her door, with and without a dash, within twice the time it is meant to take', () => {
    for (const late of [0.25, 0.35]) for (const dashes of [false, true]) for (const seed of [7, 91]) { const r = visit({ late, habit: 'runs', dashes, seed }, { secs: 200, until: there }); expect(r.ok, `${late} ${dashes} ${seed} at ${r.s.x.toFixed(1)}`).toBe(true); expect(r.falls).toBeLessThan(2); }
  }, 400000);
  it('get there from every post, right after a hit, in both modes', () => {
    for (const gentle of [false, true]) for (const post of [0, 1]) for (const safe of [0, 1.2]) { const r = visit({ late: 0.25, habit: 'runs' } as Guest, { post, safe, gentle, secs: 150, until: there }); expect(r.ok, `${gentle} ${post} ${safe} at ${r.s.x.toFixed(1)},${r.s.y.toFixed(1)}`).toBe(true); }
  }, 400000);
  it('who are careful, slow, or shy back from everything get there as well', () => {
    for (const [pace, habit] of [[0.45, 'stops'], [0.7, 'stops'], [0.7, 'steps back'], [1, 'steps back']] as const) for (const gentle of [false, true]) { const r = visit({ late: 0.1, habit, pace }, { secs: 240, gentle, until: there }); expect(r.ok, `${pace} ${habit} ${gentle} at ${r.s.x.toFixed(1)}, caught ${r.caught}, hurt ${r.hurts}`).toBe(true); }
  }, 400000);
  it('holding right alone is not enough', () => { const s = run(at(1), 90, right); expect(s.won).toBe(false); expect(s.x).toBeLessThan(150); });
  it('whoever falls from the stair stands in the mending room and can go up again', () => { const s = at(176, 9); s.safe = 9; run(s, 2); expect(s.y).toBeCloseTo(3.9, 1); const r = visit({ late: 0.25, habit: 'runs' }, { x: 176, y: 3.9, post: 1, secs: 90, until: there }); expect(r.ok, `${r.s.x.toFixed(1)},${r.s.y.toFixed(1)}`).toBe(true); }, 60000);
});

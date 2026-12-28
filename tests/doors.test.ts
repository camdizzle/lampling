import { describe, expect, it } from 'vitest';
import { level, useLevel } from '../src/level';
import { CALLS, HALL1, HALL2, JETTY2, ON3, PORCH, ROOF2, CUPBOARD2, STREET1, STREET3, UP1, UP2, UP3 } from '../src/levels/doors';
import { create, isOpenAt, lightOf, sillOpen, step, type State } from '../src/sim';
import { solve } from '../tools/bot';
import { at as stand } from '../tools/routes/ways';
import { checkLevel } from './check';
import { checkNight } from './night-check';
import { D, I, visit } from './doors-player';

checkLevel('doors'); checkNight('doors');
const SEAS = [CALLS.floor3, CALLS.hall1, CALLS.high2], heights = SEAS.map(i => D.blooms[i].y - 0.3), still = { x: 0, jump: false, dash: false };
/** Somebody stands at (x, y) while flower `by` holds the sea, and it lies still. */
const at = (x: number, y: number, by = -1): State => { useLevel(I); const s = create(); Object.assign(s, { x, y, safe: 0 }); const t = s.noon!.tide!; t.by = t.kept = by; t.h = t.to = by < 0 ? -0.3 : D.blooms[by].boat ?? D.blooms[by].y - 0.3; if (by >= 0) s.glow[by] = 1; for (let i = 0; i < 24; i++) { step(s, still); s.hp = 3; } return s; };
const DOORS = [PORCH, STREET1, UP1, ROOF2, CUPBOARD2, JETTY2, UP2, STREET3, UP3, ON3];

describe('a front door', () => {
  it('tells the truth at every height the sea can have: honey a dry lamp, rose the sea, nothing the cupboard', () => {
    expect(D.solids.filter(o => o.kind === 'sill')).toHaveLength(DOORS.length);
    const says = (h: number) => DOORS.map(i => (isOpenAt(h, D.solids[i]) ? '+' : '-') + lightOf(D.solids[i], h)[0]).join(' ');
    // porch, street 1, upstairs 1, roof 2, cupboard 2, jetty 2, upstairs 2, street 3, upstairs 3, the way on
    expect(says(heights[0])).toBe('+h +r -h -r +d -r -h +h -h +h'); expect(says(heights[1])).toBe('+r -r +h -r -d +r -h -r +h -r'); expect(says(heights[2])).toBe('+r -r -r +r -d -r +h -r -r -r');
  });
  it('whoever goes in where it is honey stands dry behind it, and whoever goes in where it is rose lands in the sea', () => {
    for (const by of SEAS) for (const d of DOORS) { const o = D.solids[d], h = by < 0 ? -0.3 : D.blooms[by].y - 0.3, light = lightOf(o, h); if (!isOpenAt(h, o)) continue; const dir = d === ROOF2 ? -1 : 1, s = at(o.x + 0.4 - dir * 1.8, o.y, by); let wet = 0;
      expect(sillOpen(s, d), `door ${o.x},${o.y} at ${h}`).toBe(true); for (let n = 0; n < 300; n++) { step(s, { x: light === 'honey' ? (Math.abs(s.x - o.x - 0.4) < 3 ? dir : 0) : n < 210 ? dir : 0, jump: false, dash: false }); s.hp = 3; if (s.wet && s.y < h - 0.8) wet++; } if (light === 'rose' && d !== ROOF2) expect(wet, `rose ${o.x},${o.y}`).toBeGreaterThan(20); if (light === 'honey') expect(wet, `honey ${o.x},${o.y}`).toBe(0); }
  });
  it('never shuts on him', () => {
    for (const [d, away] of [[STREET1, CALLS.high2], [UP1, CALLS.floor3], [JETTY2, CALLS.floor3], [UP2, CALLS.floor3], [CUPBOARD2, CALLS.high2], [ON3, CALLS.high2]] as const) for (const off of [-1.2, -0.5, 0, 0.5, 1.2]) { const o = D.solids[d], open = SEAS.find(b => isOpenAt(D.blooms[b].y - 0.3, o))!, s = at(o.x + 0.4 + off, o.y, open); const t = s.noon!.tide!; t.by = away; t.to = D.blooms[away].y - 0.3; for (let n = 0; n < 500; n++) { const near = Math.abs(s.x - o.x - 0.4) < 1.3 && Math.abs(s.y - o.y) < 1; step(s, still); if (near) expect(sillOpen(s, d), `${o.x},${o.y} ${off}`).toBe(true); } }
  });
});

describe('the sea can never lock anybody in', () => {
  /** From everywhere he can stand in one part of the house, whatever flower holds the sea, somebody who only looks at the lights finds the way into the next part, without the search player's cleverness. */
  const PARTS: { name: string; from: [number, number][]; there: (s: State) => boolean }[] = [
    { name: 'hall 1 and what lies behind its wrong door', from: [[1, 0], [15.8, 0], [34.8, 0], [26.4, 2.5], [35, 5], [37.6, 0], [42, -6], [30, -6], [19, -6]], there: s => s.x > 39 && s.y > 4.5 },
    { name: 'the way to hall 2', from: [[38, 5], [51, 5], [60, 5], [67, 5]], there: s => s.x > 73 && s.y > 4.5 },
    { name: 'hall 2 and what lies behind its wrong doors', from: [[74, 5], [74, 0], [93.4, 0], [84, 5], [94.6, 5], [73.6, 10], [70.2, 10], [93.8, 10], [98.4, 0], [98.6, 5], [103, -6], [90, -6], [78, -6]], there: s => s.x > 98 && s.y > 9.5 },
    { name: 'the way to hall 3', from: [[98.6, 10], [103, 10], [118.4, 10], [124, 10], [112, 6.6]], there: s => s.x > 131 },
    { name: 'hall 3 up to its room', from: [[132, 10], [132, 0], [136, 0], [145, 2.5], [149.8, 0], [148.8, 5]], there: s => s.x > 152.6 },
    { name: 'the room of hall 3', from: [[153, 5], [153, 0], [159, 2.5], [161.6, 0]], there: s => s.x > 167 },
    { name: 'the workshop', from: [[167.4, 0], [174, 0], [187, 0], [198, 0], [203, 0]], there: s => s.x > 209 },
  ];
  it('in the cupboard nobody can call the sea, and its door only opens to a sea that has gone', () => { const o = D.solids[CUPBOARD2]; expect(D.blooms.filter(b => b.tide && b.x > o.x && b.x < 100 && b.y < 3)).toHaveLength(0); expect(D.blooms.filter(b => b.tide && Math.abs(b.x - o.x) < 12 && b.y < 2.6).map(b => D.blooms.indexOf(b))).toEqual([CALLS.low2]); });
  it.each(PARTS)('$name', ({ from, there }) => {
    for (const by of [...SEAS, CALLS.raft3, CALLS.low2, CALLS.step3]) for (const [x, y] of from) { if (x === 98.4 && y === 0 && by !== CALLS.low2) continue; const r = visit({ late: 0.2, habit: 'honey' }, { x, y, by, safe: 1, secs: 60, until: there }); expect(r.ok, `${x},${y} with the sea of flower ${by}: he is at ${r.s.x.toFixed(1)},${r.s.y.toFixed(1)}`).toBe(true); }
  }, 300000);
});

describe('visitors', () => {
  const lates = [0.25, 0.35, 0.45];
  it('who go only where the light is like honey never meet a wrong door, and are there in time', () => { for (const late of lates) for (const dashes of [false, true]) for (const seed of [7, 91]) { const r = visit({ late, habit: 'honey', dashes, seed }, { secs: 160 }); expect(r.ok, `${late} ${dashes} ${seed} at ${r.s.x.toFixed(1)},${r.s.y.toFixed(1)}`).toBe(true); expect(r.wrong).toBe(0); expect(r.time).toBeLessThan(140); } }, 300000);
  it('who go in wherever it is open get wet, lose no light by it, and get there as well', () => { for (const late of lates) for (const dashes of [false, true]) for (const seed of [7, 91]) { const r = visit({ late, habit: 'open', dashes, seed }, { secs: 200 }); expect(r.ok, `${late} ${dashes} ${seed} at ${r.s.x.toFixed(1)},${r.s.y.toFixed(1)}`).toBe(true); expect(r.wrong).toBeGreaterThan(0); expect(r.time).toBeLessThan(180); } }, 300000);
  it('get there from every post, right after a fall, in both modes', () => { for (const gentle of [false, true]) for (let post = 0; post < D.posts.length; post++) for (const habit of ['honey', 'open'] as const) for (const safe of [0, 1.2]) { const r = visit({ late: 0.25, habit }, { post, safe, gentle, secs: 150 }); expect(r.ok, `${post} ${gentle} ${habit} at ${r.s.x.toFixed(1)},${r.s.y.toFixed(1)}`).toBe(true); } }, 300000);
  it('who only ever hop along the top of the water and to the right do not get past the doors that way', () => { for (const late of [0.05, 0.25]) { const r = visit({ late, habit: 'hops' }, { secs: 120 }); expect(r.ok).toBe(false); } }, 120000);
  it('a wrong door costs less than ten seconds', () => {
    for (const [door, by, hall] of [[STREET1, -1, HALL1], [JETTY2, CALLS.hall1, HALL2]] as const) for (const late of [0.05, 0.25, 0.45]) {
      const o = D.solids[door], r = visit({ late, habit: 'open' }, { x: o.x + 1.4, y: o.y, by: by < 0 ? undefined : by, secs: 40, until: s => s.x < hall.x1 - 0.5 && s.x > hall.x0 && s.y > -0.05 && s.grounded });
      expect(r.ok, `${o.x},${o.y} at ${r.s.x.toFixed(1)},${r.s.y.toFixed(1)}`).toBe(true); expect(r.time).toBeLessThan(10); expect(r.hurts).toBe(0);
    }
    expect(level.id).toBe('doors');
  }, 120000);
});

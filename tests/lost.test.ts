import { expect, it } from 'vitest';
import { levels, nightPlaces, useLevel } from '../src/level';
import { LOST, SHELL_SAYS, createLost, nearestSign } from '../src/lost';
import { create } from '../src/sim';

const enter = (id: string) => { nightPlaces(true); useLevel(levels.findIndex(l => l.id === id)); return levels.find(l => l.id === id)!; };
/** Seconds pass; what is said, and when. */
const pass = (l: ReturnType<typeof createLost>, s: ReturnType<typeof create>, secs: number, each = (_t: number) => {}) => { const out: [number, string][] = []; for (let i = 1; i <= secs * 60; i++) { each(i / 60); const w = l.tick(s, 1 / 60); if (w) out.push([Math.round(i / 60), w.gentle ? 'gentle' : w.text!]); } return out; };

it('somebody who stands about hears the nearest sign again, then of the gentle flame, and then nothing more', () => {
  const v = enter('pears'), s = create(), l = createLost(); expect(nearestSign(s), 'before the first sign').toBe(-1); s.x = v.signs[0].x; s.y = v.signs[0].y; const i = nearestSign(s); expect(i).toBe(0);
  expect(pass(l, s, 300)).toEqual([[LOST.sign, v.signs[i].text], [LOST.gentle, 'gentle']]);
});
it('somebody who gets on hears nothing', () => {
  enter('pears'); const s = create(), l = createLost(); expect(pass(l, s, 300, t => { s.x = 4 + t * 0.5; })).toEqual([]);
  // Running to and fro over the same ground is not getting on, a flower is.
  l.reset(); expect(pass(l, s, 60, t => { s.x = 40 + 8 * Math.sin(t); }).length).toBe(1); s.blooms[0] = true; expect(pass(l, s, LOST.sign - 1)).toEqual([]); expect(pass(l, s, 2).length).toBe(1);
});
it('on her shell it says where the next stair is, once for each side, and only to those who do not find it', () => {
  const v = enter('fathom'), s = create(), l = createLost(), x = v.shell!.x0; s.x = x + 20; s.y = 5.4; expect(pass(l, s, 20)).toEqual([]); s.noon!.shell!.lit = 1; expect(pass(l, s, 30).filter(w => w[1] === SHELL_SAYS)).toEqual([[LOST.shell, SHELL_SAYS]]);
  s.noon!.shell!.lit = 2; s.x = x + 4; s.y = 10.4; expect(pass(l, s, 10, t => { if (t > 5) { s.x = x + 19; s.y = 11.5; } })).toEqual([]); expect(pass(l, s, 30).filter(w => w[1] === SHELL_SAYS)).toEqual([]);
});
it('Mr. Wend and Captain Buttonby have advice of their own', () => { for (const id of ['doors', 'cloaks']) { const v = enter(id), s = create(); if (!v.boss) continue; s.x = (v.boss.x0 + v.boss.x1) / 2; expect(pass(createLost(), s, 200), id).toEqual([]); } });

/** The Sail Loft (`sail`): a white sheet over the whole floor, and three trays of colour. He runs about with wet feet, and his running hauls the sheet: it creeps away under him, towards the back and up, so that what he has run stands before him like a picture somebody draws. When it is full, or when he rings, it is hoisted. docs/world3/plan.md 5 T.
 * Events: `dip` (`n` which colour), `print` (`n` how many marks, `i` its kind), `ring` (the bell over the right end), `hoisted`. */
import { give, type HouseRule } from './sim-house-kit';

/** One mark on the sheet. `x`: where he was; `z`: how far down the sheet, from 0 at the yard to `long`; `tint`: which colour; `kind`: 0 a step, 1 a landing, 2 a dash.
 * `to`: a step's direction (-1 or 1), how hard a landing was (0 to 1), how far a dash went (with its sign). `wet`: how much colour was left on his feet, 0 to 1. */
export interface Mark { x: number; z: number; tint: number; kind: 0 | 1 | 2; to: number; wet: number }
export interface SailState { marks: Mark[]; /** the colour on his feet, -1 none */ tint: number; /** how much of it, 0 to 1 */ wet: number; /** seconds since the sheet went up, 0 before */ up: number;
  /** how much of the sheet has gone by under him, 0 to `long` */ roll: number; /** since the last step, and which foot comes next */ gait: number; foot: 0 | 1; /** the dash that is being drawn, in `marks`, or -1 */ stroke: number; /** he is in the bell */ bell: boolean; /** where he was a step ago */ was: number }
/** `x0` to `x1`: the width of the sheet. `long`: how much of it he fills; `pull`: how much each unit he runs hauls in once his feet are wet (in the air about half), and `drop` a landing. `step`: from print to print. `dry`: he runs so far until his feet are nearly dry, `least`: and so much is always left. `few`: the bell hoists nothing while there are fewer marks than this.
 * After the sheet has gone up: `lift` the time that takes, and at `gift` it is his. */
export const SAILS = { most: 160, x0: 1.3, x1: 14.7, long: 6.8, pull: 0.045, drop: 0.075, step: 1.12, dry: 17, least: 0.3, trays: [3.7, 8, 12.3], half: 0.5, bell: { x: 15.45, y: 3.5 }, few: 40, lift: 2.6, gift: 3.7 };

export const SAIL: HouseRule<SailState> = {
  start: () => ({ marks: [], tint: -1, wet: 0, up: 0, roll: 0, gait: 0, foot: 0, stroke: -1, bell: false, was: 2 }), copy: q => ({ ...q, marks: q.marks.map(m => ({ ...m })) }),
  step(s, h, q, dt, emit, _inp, fell) {
    const S = SAILS, near = S.bell, inBell = Math.abs(s.x - near.x) < 0.45 && s.y + 1.05 > near.y - 0.45 && s.y < near.y + 0.2, rung = inBell && !q.bell; q.bell = inBell; if (rung) emit('ring', near.x, near.y);
    if (q.up) { q.up += dt; if (q.up > S.gift) give(h, emit); return; }
    const gone = Math.abs(s.x - q.was); q.was = s.x; if (gone < 1 && q.tint >= 0) q.roll += gone * S.pull * (s.grounded ? 1 : 0.55);
    const tray = s.grounded || (s.y < 0.45 && s.vy < 0) ? S.trays.findIndex(x => Math.abs(s.x - x) < S.half) : -1, on = s.x > S.x0 && s.x < S.x1;
    const put = (kind: Mark['kind'], x: number, z: number, to: number) => { if (q.tint < 0 || !on || q.marks.length >= S.most) return false; q.marks.push({ x, z, tint: q.tint, kind, to, wet: q.wet }); emit('print', s.x, s.y, kind, q.marks.length); return true; };
    if (tray >= 0) { if (q.tint !== tray || q.wet < 0.9) emit('dip', S.trays[tray], 0, undefined, tray); q.tint = tray; q.wet = 1; q.gait = S.step * 0.55; q.stroke = -1; }
    else {
      q.wet = Math.max(S.least, q.wet - ((s.y < 0.5 ? gone : 0) * (1 - S.least)) / S.dry);
      // A dash along the floor is one long stroke; it grows while he is still in it.
      if (s.dashT > 0 && s.y < 0.5) { if (q.stroke < 0) { if (put(2, s.x, q.roll, 0)) q.stroke = q.marks.length - 1; } else { const m = q.marks[q.stroke]; m.to = Math.max(S.x0, Math.min(S.x1, s.x)) - m.x; } q.gait = 0; }
      else {
        q.stroke = -1;
        if (fell > 4) { if (q.tint >= 0) q.roll += S.drop; put(1, s.x, q.roll, Math.min(1, fell / 17)); q.gait = S.step * 0.6; }
        else if (s.grounded && (q.gait += gone) >= S.step) { q.gait -= S.step; put(0, s.x, q.roll + (q.foot ? 0.13 : -0.13), s.face); q.foot = q.foot ? 0 : 1; }
      }
    }
    if (q.roll >= S.long || q.marks.length >= S.most || (rung && q.marks.length >= S.few)) { q.roll = Math.min(q.roll, S.long); q.stroke = -1; q.up = 1e-3; emit('hoisted', 8, 4); }
  },
};

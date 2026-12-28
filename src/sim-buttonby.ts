/** Old Buttonby (`level.hands`), who holds all the coats and has not shaken a hand for years. Six cuffs reach for him, one at a time; he takes each while it trembles. docs/world3/plan.md 8.2; the trials are in docs/world3/trial/rules/sim-hands.ts and docs/world3/trial/runs/hands2.ts.
 * `hands`: the lower left corner of his room. The cuffs go by the numbers in sim-cuff.ts. He is drawn by buttonby.ts and heard by audio-buttonby.ts.
 * A hand that has been shaken is a friend for good, also after a fall. He is helped, never beaten, so he helps back: in gentle mode, and after three pinches, a pinch only pushes; and the longer nobody understands, the longer the next hand waits, until it comes to him by itself.
 * Events: `buttonby-seen` (he has noticed him), `sleeve` and `tremble-hand` (`i` -1: one of his), `hand-shaken` (`n`, the how-manieth), `buttonby-done` (he sits down). A pinch is an ordinary `hurt`. */
import { level } from './level';
import { apart } from './sim-cupboard';
import { CUFF, stretch } from './sim-cuff';
import type { Rule } from './sim-base';
import type { State } from './sim';

export interface Hand { /** where it is sewn on */ bx: number; by: number; x: number; y: number; /** seconds it still trembles, seconds it still sulks */ still: number; rest: number; shaken: boolean; awake: boolean }
export interface HandsState { got: number; h: Hand[]; /** the one whose turn it is, -1 none */ one: number; seen: boolean; /** seconds since then */ up: number; /** pinches since the last post */ pinched: number; /** hands that trembled in vain since the last one was shaken */ vain: number; /** seconds since the last hand was shaken, 0 before */ done: number }
declare module './sim-base' { interface NoonState { hands?: HandsState } }
export const BUTTONBY = { wide: 26, reach: 6.5, near: 9, /** the last two see him from everywhere, and hold out their hand to him from there */ last: 4, /** a hand stirs so long before it sets off */ stirs: 0.7, /** the second hand comes after so many handshakes, and only from so far off the first */ two: 4, off: 11, /** he waits so much longer for every hand held out in vain, and never longer than this */ longer: 0.6, most: 4.6, /** after so many in vain it comes to him, so fast */ comes: 3, walk: 1.5,
  /** the dash comes back in his room, also in the sea */ dash: true, /** he has understood; he sits down; his wardrobe opens */ sits: 3, opens: 4.6, /** he looks up first, so long after somebody has come in */ looks: 1.8,
  /** three on the floor, three on the ceiling */ roots: [[3, 0.4], [12, 0.4], [21, 0.4], [5, 10.6], [14, 10.6], [20, 10.6]] as const };
/** Where a hand is when it is at home. */
export const handHome = (h: Pick<Hand, 'bx' | 'by'>) => [h.bx, h.by + (h.by - level.hands!.y < 5 ? CUFF.hang : -CUFF.hang)] as const;
/** Whether he is in Old Buttonby's room. */
export const inHis = (s: State) => { const a = level.hands; return !!a && s.x > a.x + 1.2 && s.x < a.x - 1 + BUTTONBY.wide; };
const make = (): Hand[] => BUTTONBY.roots.map(([x, y]) => { const h = { bx: level.hands!.x + x, by: level.hands!.y + y }, [hx, hy] = handHome(h); return { ...h, x: hx, y: hy, still: 0, rest: 0, shaken: false, awake: false }; });
export const BUTTONBYS: Rule = {
  start(n) { n.hands = { got: 0, h: make(), one: -1, seen: false, up: 0, pinched: 0, vain: 0, done: 0 }; },
  step(s, _i, dt, emit) {
    const m = s.noon!.hands!, cx = s.x, cy = s.y + 0.5, inside = inHis(s), mid = level.hands!.x + BUTTONBY.wide / 2;
    if (inside && !m.seen) { m.seen = true; m.up = 0; if (m.got < 6) emit('buttonby-seen', mid, level.hands!.y + 5); } m.up += dt;
    if (inside && s.wet && !s.canDash && s.dashCool <= 0) s.canDash = true;
    if (m.got === 6) {
      const was = m.done; m.done += dt; if (was < BUTTONBY.sits && m.done >= BUTTONBY.sits) emit('buttonby-done', mid, level.hands!.y + 3);
      if (m.done >= BUTTONBY.opens) level.spawns.forEach((p, i) => { if (p.kind === 'sleeve' && p.y < -50) s.enemies[i].held = 1e9; });
    }
    const v = CUFF.speed[Math.min(2, m.got >> 1)] * (s.gentle ? 0.75 : 1), near = m.got >= BUTTONBY.last ? 99 : BUTTONBY.near, far = (h: Hand) => Math.hypot(h.bx - cx, h.by - cy);
    // One at a time: whoever has begun goes on while he is near. Later a second one, from the other side of the room.
    const free = inside && m.up > BUTTONBY.looks ? m.h.filter(h => !h.shaken).sort((a, b) => far(a) - far(b)) : [], now = m.h[m.one], one = inside && now && !now.shaken && far(now) < near ? now : free[0], two = m.got >= BUTTONBY.two && one ? free.find(h => h !== one && Math.hypot(h.bx - one.bx, h.by - one.by) > BUTTONBY.off) : undefined;
    m.one = one ? m.h.indexOf(one) : -1;
    for (const h of m.h) {
      const was = h.awake, [hx, hy] = handHome(h); h.awake = h === one || h === two; h.rest = Math.max(0, h.rest - dt, h.awake && !was ? BUTTONBY.stirs : 0);
      if (h.awake && !was) emit('sleeve', h.x, h.y, -1);
      if (h.still > 0 && inside) {
        h.still = Math.max(0, h.still - dt); if (m.vain >= BUTTONBY.comes) stretch(h, h.bx, h.by, cx, cy, BUTTONBY.reach, BUTTONBY.walk, dt); if (!h.still) { h.rest = CUFF.rest; m.vain++; } continue;
      }
      h.still = 0; const on = h.awake && !h.rest && far(h) < near;
      const d = stretch(h, h.bx, h.by, on ? cx : hx, on ? cy : hy, BUTTONBY.reach, on ? v : CUFF.home, dt);
      if (on && d > BUTTONBY.reach * CUFF.stretch) { h.still = Math.min(BUTTONBY.most, CUFF.still + BUTTONBY.longer * m.vain); emit('tremble-hand', h.x, h.y, -1); }
    }
  },
  touch(s, _i, emit) {
    const m = s.noon!.hands!; if (!inHis(s)) return null;
    for (const h of m.h) {
      if (h.shaken || Math.abs(h.x - s.x) > 3) continue; const d = apart(s, h.x, h.y);
      if (h.still > 0) { if (d < CUFF.take) { Object.assign(h, { shaken: true, still: 0, rest: 0, awake: false }); m.got++; m.vain = 0; s.canDash = true; emit('hand-shaken', h.x, h.y, m.h.indexOf(h), m.got); } continue; }
      if (!h.awake || h.rest || s.dashT > 0 || s.safe > 0 || s.won || d >= CUFF.r) continue;
      h.rest = CUFF.sulk; if (!s.gentle && m.pinched < 3) { m.pinched++; return h.x; }
      s.vx = (s.x < h.x ? -1 : 1) * 6; s.vy = 3; s.stun = 0.18; s.safe = 0.6; s.grounded = false; s.ride = -1;
    }
    return null;
  },
  back(s) { const m = s.noon!.hands!; m.seen = false; m.up = 0; m.one = -1; for (const h of m.h) { if (!h.shaken) [h.x, h.y] = handHome(h); h.still = h.rest = 0; h.awake = false; } },
  over: s => s.noon!.hands!.done >= BUTTONBY.opens,
  key: s => { const m = s.noon!.hands!; return !inHis(s) ? `${m.got}` : `${m.got}:${m.one}:${m.up < BUTTONBY.looks ? Math.floor(m.up * 3) : ''}:${m.h.map(h => (h.shaken ? 's' : `${Math.round(h.x * 2)}.${Math.round(h.y * 2)}${h.still > 0 ? `t${Math.ceil(h.still * 3)}` : ''}${h.rest > 0 ? `r${Math.ceil(h.rest * 3)}` : ''}`)).join()}:${Math.floor(m.done * 2)}`; },
};

/** The doorbell (docs/world3/plan.md 4.10): once D is lit, Mr. Wend looks out of a front door on the first floor and, at the same time, out of another under the roof. He takes the bell off its hook and rings it, and the sea comes. In the last scene he looks out once more. */
import { TorusGeometry } from 'three';
import { SLOT, V, ball, box, clamp, limb, lerp, smoothstep, mat, rod, turn, type Kit } from './kit';
import { size } from './cast';
import { MORNING_ } from './finale';
import { Clock, nearer, spotOf, tall } from './clock';
import type { Land, Part } from './scene';

const T = { open: 0.95, out: 1.15, ring: [2.35, 2.95, 3.55], sea: 2.6, takes: 2.6, home: 4.6, ends: 5.8 };
/** A newt of some age, in a nightcap: his head and as much of his coat as comes out of a door. Looks along +z, his neck at the origin. */
function head(k: Kit) {
  const blue = 0x3f9ac0, dark = 0x1f6090; limb(k, [V(0, -0.02, -0.30), V(0, 0.0, -0.14), V(0, 0.03, 0.0)], 0.088, 0.080, 6, 10, 0x7636b4, 0.05, 1, 0); k.add(new TorusGeometry(0.082, 0.020, 6, 16), 0xffa224, mat(0, 0.03, 0.0));
  ball(k, (x, y, z, o) => { o.set(y < 0.015 ? 0xff7426 : (Math.sin(x * 60) * Math.sin(z * 50) > 0.75 ? dark : blue)); }, 0.115, 0, 0.055, 0.115, 0.82, 2); ball(k, (_x, y, _z, o) => { o.set(y < 0.02 ? 0xff8a3a : blue); }, 0.085, 0, 0.035, 0.20, 0.72, 2);
  for (const s of [-1, 1]) { ball(k, blue, 0.048, s * 0.068, 0.125, 0.135, 1, 1); ball(k, 0xffd84a, 0.040, s * 0.074, 0.132, 0.160, 1, 1); ball(k, 0x141030, 0.020, s * 0.074, 0.132, 0.192, 1.4, 1); limb(k, [V(s * 0.008, 0.022, 0.275), V(s * 0.06, 0.012, 0.262), V(s * 0.115, 0.036, 0.215)], 0.024, 0.008, 5, 6, 0xffffff, 0.05, 1, 0); ball(k, dark, 0.009, s * 0.022, 0.062, 0.278, 1, 0); }
  // the cap, striped, hanging over to one side
  const N = 6, c = (i: number) => { const u = i / N; return V(0.02 + 0.15 * u * u, 0.135 + 0.17 * u - 0.12 * u * u * u, 0.07 - 0.05 * u); }; turn(k, 0xfffaf0, [[0.090, 0], [0.104, 0.014], [0.090, 0.030]], 0, 0.118, 0.085, 14); for (let i = 0; i < N; i++) rod(k, i % 2 ? 0xfff4e4 : 0xf0402a, c(i), c(i + 1), lerp(0.090, 0.022, i / N), 10, lerp(0.090, 0.022, (i + 1) / N)); ball(k, 0xfffaf0, 0.036, c(N).x, c(N).y, c(N).z, 1, 1);
}
const leaf = (k: Kit, w: number, h: number) => { box(k, 0xe03a24, w, h, 0.026, w / 2, h / 2, 0); box(k, 0xa82418, w * 0.6, h * 0.3, 0.032, w / 2, h * 0.7, 0); box(k, 0xa82418, w * 0.6, h * 0.24, 0.032, w / 2, h * 0.26, 0); ball(k, 0xffd070, 0.013, w * 0.84, h * 0.46, 0.024, 1, 0); };

export function build({ cast, spray }: Land): Part {
  const clock = new Clock(), front = spotOf('D', 0.20, 0.42, 0.262), back = spotOf('D', 0.02, 1.02, 0.262), size_ = [1.12, 1.16], LOOK = spotOf('D', 0.0, 0.70, 0.3);
  const heads = [front, back].map(p => cast.joint(null, p.clone())), hall = [front, back].map(p => cast.joint(null, p.clone())), doors = [front, back].map((p, i) => cast.joint(null, V(p.x - 0.057, p.y, p.z + 0.012))), arm = cast.joint(heads[0], V(0.10, 0.0, 0.10)), bell = cast.joint(arm, V(0.085, 0.10, 0.10));
  heads.forEach(h => { cast.draw(h, head, true); size(h, 0); }); doors.forEach(d => { cast.draw(d, k => leaf(k, 0.114, 0.22), true); size(d, 0); }); hall.forEach(h => { cast.draw(h, k => { const [w, q] = [0.114, 0.22]; k.lit(1.9, () => box(k, 0xffb040, w, q, 0.006, 0, q / 2, 0.006)); }, true); size(h, 0); });
  cast.draw(arm, k => { limb(k, [V(0, -0.02, -0.12), V(0.045, 0.0, -0.02), V(0.085, 0.09, 0.09)], 0.036, 0.030, 6, 7, 0x7636b4, 0.05, 1, 0); ball(k, 0x3f9ac0, 0.034, 0.085, 0.10, 0.10, 1, 1); }, true);
  cast.draw(bell, k => { rod(k, 0x7a3040, V(0, -0.01, 0), V(0, 0.09, 0), 0.013, 6); k.lit(-1, () => turn(k, 0xffb030, [[0.012, 0.0], [0.045, -0.018], [0.058, -0.07], [0.090, -0.115], [0.094, -0.128], [0.0, -0.118]], 0, 0.0, 0, 14)); k.lit(1.2, () => ball(k, 0xffd070, 0.022, 0, -0.128, 0, 1, 1)); }, true);
  let rung = 0, late = 0;
  return {
    rest() { clock.stop(); rung = 0; late = 0; },
    finish(n) {
      if (n.last && n.p.done.has('D')) { late = MORNING_.wend; clock.start(late + 3.3); return; } if (n.id !== 'D' || !n.lit || n.last) return; late = 0; clock.start(T.ends); n.turn(T.sea, T.takes); n.cue(T.ring[0], 'bell'); n.cue(T.ring[1], 'bell', 1); n.tell('bell'); n.wait(SLOT.floats, T.ring[1]); n.wait(SLOT.east, T.sea); for (let i = 0; i < 5; i++) n.wait(SLOT.strand + i, 3.5 + i * 0.34); n.hold(T.ends);
    },
    update({ dt, S, time }) {
      const q = clock.tick(dt), t = q < 0 ? -1 : late ? Math.max(0, q - late) : q, shut = late ? 2.9 : T.home, off = late ? 0.75 : 0, up_ = (a: number, b: number) => (t < 0 ? 0 : smoothstep(t, a, b)); if (t >= 0) S[SLOT.doors] = up_(T.open - off, T.open + 0.35 - off) * (1 - up_(shut - 0.3, shut + 0.15)); const k = S[SLOT.doors]; if (k <= 0) { [...heads, ...hall, ...doors].forEach(o => size(o, 0)); return; } cast.busy(true);
      const out = clamp((k - 0.25) / 0.75, 0, 1), pop = out * out * (3 - 2 * out) + 0.12 * Math.sin(out * Math.PI), now = t >= 0 ? t : time, ringing = t >= 0 && !late ? T.ring.reduce((m, a) => m + Math.max(0, 1 - Math.abs(now - a - 0.22) / 0.3), 0) : 0;
      doors.forEach((d, i) => { size(d, k > 0.001 ? 1 : 0); d.rotation.y = -2.0 * Math.min(1, k * 1.5) * (i ? 0.95 : 1); }); hall.forEach(h => size(h, k > 0.001 ? 1 : 0));
      heads.forEach((h, i) => { size(h, out > 0 ? size_[i] * lerp(0.55, 1, out) : 0); const p = i ? back : front; h.position.set(p.x, p.y + 0.10, p.z + lerp(-0.16, 0.10, pop));
        // he looks one way, then the other; and then each end of him has heard something, and looks for who it was
        const a = Math.sin((now - T.out) * 3.1), b = t >= 0 ? up_(late ? 1.3 : 3.0, late ? 1.7 : 3.35) : 0.5 + 0.5 * Math.sin(time * 1.1); h.rotation.set(lerp(0.10, i ? 0.62 : -0.62, b), lerp((i ? -0.55 : 0.55) * a, i ? -0.25 : 0.15, b), 0.06 * Math.sin(now * 2.3 + i), 'YXZ'); });
      const up = t >= 0 && !late ? up_(1.95, 2.25) : 0; size(arm, up > 0 ? up : 0); arm.rotation.set(0, 0.2, lerp(-0.5, 0.25, up)); bell.rotation.set(0.2, 0, t >= 0 ? 0.75 * Math.sin((now - T.ring[0]) * 10.5) * Math.min(1, ringing * 1.3) : 0.5 * Math.sin(time * 9) * Math.max(0, Math.sin(time * 1.3)));
      if (t >= 0 && !late && rung < 3 && t >= T.ring[rung]) { rung++; for (let i = 0; i < 4; i++) spray.spark(front.x + 0.28 + (spray.chance() - 0.5) * 0.3, front.y + 0.32 + spray.chance() * 0.15, front.z + 0.3, 0.11, 0.8, 0.35); }
    },
    eye(_, e) { if (late) return; const k = clock.bow(0.35, 1.35, 2.9, 4.5), t = tall(); nearer(e, k, LOOK, lerp(0.24, 0.42, t), lerp(0.62, 0.72, t)); },
  };
}

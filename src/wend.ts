/**
 * Mr. Wend at work: this file lets the body of wend-body.ts do what sim-wend.ts has worked out, and wakes the room round him (wend-room.ts). main.ts adds it to every level whose `boss.who` is 'wend'. docs/world3/plan.md 8.1.
 * He runs with his head half turned to us, and looks over his shoulder now and then. Behind his own end he stops short, stands up and bows; and because he is polite at both ends, his end bows back.
 */
import * as THREE from 'three';
import type { Extras } from './contracts';
import { level } from './level';
import { Spring, clamp01, smooth } from './props-kit';
import type { State } from './sim';
import { WEND as W, doorOf, filled, wide, type WendState } from './sim-wend';
import { createWendBody, type Pose } from './wend-body';
import { createWendRoom } from './wend-room';

/** How far back he runs; how deep his doors stand. */
export const LANE = -1.75, DOOR = -3.1, BEND_IN = 3;
/** His way across a floor: `u` from the door he came out of. It leaves the door aslant and comes round into the lane. */
function crossing(u: number, y: number, dir: number, out: THREE.Vector4) {
  const a = level.wend!, L = wide(), h = LANE - DOOR, v = Math.min(u, L - u), z = v < 0 ? DOOR + (2 * h * v) / BEND_IN : LANE - h * Math.max(0, 1 - v / BEND_IN) ** 2, gap = Math.max(0, Math.min(1, (u - 6.6) / 1.2, (L - 6.6 - u) / 1.2));
  return out.set(dir > 0 ? a.x0 + u : a.x1 - u, a.ys[y] - (y ? 0.12 * gap * gap : 0), z, smooth(-1.5, -0.7, v));
}
/** His last way: in at the door, once round the whole room and half round again, until both ends of him lie by the bell. */
function wayHome(y: number, dir: number) {
  const a = level.wend!, p: THREE.Vector3[] = [], f = a.ys[0], x = (u: number) => (dir > 0 ? a.x0 + u : a.x1 - u), at = (u: number, h: number, z: number) => p.push(new THREE.Vector3(x(u), h, z)), v = new THREE.Vector4(), F = -1.3, B = -3.35;
  for (const u of [0, 0.8, 1.6, 2.4, 3.2]) { crossing(u, y, dir, v); p.push(new THREE.Vector3(v.x, v.y, v.z)); }
  if (y) { for (const [u, h] of [[4.6, 5], [6.2, 5], [7.3, 4.75], [8, 3.8], [8.4, 2.4], [8.9, 1], [9.9, 0.15], [11.4, 0]]) at(u, f + h, -1.75); } else for (const u of [5, 8, 11.5]) at(u, f, F - 0.2);
  for (const [u, z] of [[14.5, F], [16.2, F - 0.15], [17.1, (F + B) / 2], [16.2, B + 0.1], [14, B], [10, B], [6, B], [3, B], [1.9, (F + B) / 2 - 0.1], [2.4, F - 0.2], [3.8, F + 0.05], [5.9, F + 0.35]]) at(u, f, z);
  const c = new THREE.CatmullRomCurve3(p, false, 'centripetal'); c.arcLengthDivisions = 400; const N = 420, q = c.getSpacedPoints(N); return (d: number, out: THREE.Vector4) => { const k = clamp01(d / W.rug) * N, i = Math.min(N - 1, Math.floor(k)), t = k - i; return out.set(q[i].x + (q[i + 1].x - q[i].x) * t, q[i].y + (q[i + 1].y - q[i].y) * t, q[i].z + (q[i + 1].z - q[i].z) * t, 1); };
}

export function createWend(): Extras {
  const group = new THREE.Group(), body = createWendBody(), room = createWendRoom(); group.name = 'wend'; group.add(room.group, body.group);
  const yaw = new Spring(90, 14), pitch = new Spring(120, 15), roll = new Spring(110, 9), rear = new Spring(60, 11), cap = new Spring(70, 6), capSide = new Spring(60, 6), keys = new Spring(80, 5), keysSide = new Spring(70, 5), lids = new Spring(160, 22), tail = new Spring(80, 9), brows = new Spring(80, 14), lookX = new Spring(120, 20), lookY = new Spring(120, 20), fore = new Spring(30, 10), all = [fore, yaw, pitch, roll, rear, cap, capSide, keys, keysSide, lids, tail, brows, lookX, lookY];
  let step = 0, fresh = 0, home: ReturnType<typeof wayHome> | null = null, homeKey = '', w: WendState | undefined, bump = 0; const tip = new THREE.Vector3(), from = new THREE.Vector4();
  const pose: Pose = { long: 25, at(b, out) { const s = w!; if (!s.legs.length) return out.set(0, -50, 0, 0); let k = s.legs.length - 1, u = s.d - b; if (home && (u >= 0 || !k) && (s.mode === 'home' || s.mode === 'calm')) { home(u, out); const t = s.mode === 'home' ? smooth(0, 1.1, s.t) : 1; if (t < 1 && u < 6) { const l = s.legs[k]; crossing(u, l.y, l.dir, from); out.lerp(from, 1 - t); } return out; } /* behind a door he is nothing at all, and only well behind it he goes on at another: or a suitcase on his back would be stretched between the two */ while (u < -4 && k > 0) u += wide() + s.legs[--k].gap; const l = s.legs[k]; crossing(Math.min(u, wide() + 1.6), l.y, l.dir, out);
    // His head comes forward to where Lampling walks, so that one sees whom it will knock against; it swings round the bell.
    if (b < 4) out.z += fore.x * smooth(4, 0.7, b) * smooth(0.2, 2.6, u) * smooth(-0.2, 2.6, wide() - u) * (l.y ? 1 : smooth(1.7, 3, Math.abs(u - wide() / 2))); return out; } };
  const reset = () => { all.forEach(s => s.set(0)); lids.set(0.4); step = bump = fresh = 0; home = null; homeKey = ''; room.reset(); body.group.visible = false; };
  const extras: Extras = {
    group, reset,
    onEvent(e) { if (e.type === 'spring') bump = 1; room.onEvent(e); },
    update(s: State, f) {
      w = s.noon?.wend; if (!w) return; const dt = f.dt, t = w.t, l = w.legs[w.legs.length - 1], dir = l?.dir ?? 1, lies = w.mode === 'home' || w.mode === 'calm';
      // Far from his room neither is drawn, but for the first pictures of a level: what has been drawn once does not stutter later.
      fresh++; room.group.visible = fresh < 4 || s.x > level.wend!.x0 - 38; body.group.visible = w.legs.length > 0 || fresh < 4;
      if (lies) { const key = `${doorOf(l.y, l.dir)}`; if (key !== homeKey) { homeKey = key; home = wayHome(l.y, l.dir); } } else home = null, homeKey = '';
      bump = Math.max(0, bump - dt * 3);
      if (body.group.visible) {
        step += (w.v * dt * Math.PI * 2) / 1.7; const stride = clamp01(w.v / 2.5), us = -dir; let Y = 0.42 * us, P = 0.02, R = 0, up = 0, L = 0.4, T = 0, B = 0.5, X = 0.4, Z = 0; const hands: Pose['hands'] = [null, null];
        if (w.mode === 'go' || w.mode === 'part') { const back = Math.sin(f.time * 0.9) > 0.72 && w.d > 3 ? 1 : 0; Y += back * 1.1 * us; X = back ? -0.8 : 0.5; L = back ? 0.12 : 0.3; B = 1; P = -0.05; T = 0.06; }
        if (w.mode === 'meet') { Y = 0.2 * us; L = -0.05; B = 1; X = 1; P = 0.12; up = 0.25 * smooth(0, 0.4, t); T = 0.1; }
        if (w.mode === 'see') {
          Y = 0.3 * us; up = 0.7; L = 0; B = 0.9; X = 1; const bow = smooth(0.4, 0.62, t) * smooth(1.35, 1.05, t), ans = smooth(0.7, 0.95, t) * smooth(1.65, 1.35, t); P = 0.22 - 1.05 * bow; up -= 0.42 * bow; T = 0.75 * smooth(0, 0.3, t) - 0.95 * ans; if (bow > 0.3) L = 0.8; hands[dir > 0 ? 0 : 1] = [-0.9 - 0.5 * bow, -0.35]; hands[dir > 0 ? 1 : 0] = [0.5, 0.1]; if (t > 1.3) { L = 0.35; B = 0.1; }
          // The third time he follows himself with his eyes, all the way.
          if (w.got === 3 && t > W.looks) { const q = smooth(W.looks, 2.5, t), n = smooth(2.75, 3.1, t); up = 0.85; P = 0.1 - 0.12 * Math.sin(q * 3.1) - 0.2 * n; Y = us * (0.1 + 1.3 * q * (1 - n) + 0.5 * n); X = 1 - 1.6 * q * (1 - n); L = n > 0.5 ? 0.35 : -0.1; T = 0.7 * (1 - n * 0.6); B = 1 - n; R = 0.12 * Math.sin(q * 3.1) * us; }
        }
        if (w.mode === 'home') { Y = 0.4 * us; L = 0.42; B = 0; T = 0.12; X = 0.3; P = 0; }
        if (w.mode === 'calm') { const z = smooth(1.6, 4, t); Y = 0.62 * us; L = 0.42 + 0.58 * z; B = 0; P = 0.02 + 0.03 * Math.sin(f.time * 1.3); T = 0.1 + 0.25 * smooth(0.3, 0.8, t) * smooth(1.6, 1, t); X = 0.8; up = 0; }
        // He blinks.
        if ((f.time * 0.37) % 1 < 0.035 && w.mode !== 'see') L = 1;
        const go = (p: Spring, to: number) => { p.to = to; p.tick(dt); }; go(fore, w.mode === 'go' ? 0.85 : 0.35); go(yaw, Y); go(pitch, P - bump * 0.3); go(roll, R + 0.05 * Math.sin(step) * stride); go(rear, up); go(lids, L); go(tail, T); go(brows, B); go(lookX, X); go(lookY, Z); go(cap, -0.1 + 0.05 * w.v + 0.1 * Math.sin(step * 2) * stride + (w.mode === 'see' ? -pitch.x * 1.1 : 0)); go(capSide, 0.12 * Math.sin(step) * stride - yaw.x * 0.25); go(keys, 0.02 * w.v + 0.35 * Math.sin(step) * stride - pitch.x * 0.6); go(keysSide, 0.2 * Math.sin(step * 0.5) * stride);
        const flat = lies ? smooth(W.rug - 8, W.rug, w.d) : 0;
        Object.assign(pose, { long: w.long, yaw: yaw.x, pitch: pitch.x, roll: roll.x, rear: rear.x, lids: lids.x, tail: tail.x, brows: brows.x, look: [lookX.x, lookY.x], cap: cap.x, capSide: capSide.x, keys: keys.x, keysSide: keysSide.x, step, stride, hands, flat, sway: lies ? 1 - 0.7 * flat : 1, jaw: 0 }); body.show(pose);
      }
      if (body.group.visible) body.point(w.long - 0.4, 0.9, 0, tip);
      room.update(s, w, filled(w), f, tip);
    },
  };
  reset(); return extras;
}

/** The House with Too Many Front Doors: what moves in it. The doors (doors-live.ts), what the sea lifts, the trapdoors, and a few things that only happen while he looks. */
import * as THREE from 'three';
import type { Extras } from '../contracts';
import { rng } from '../art';
import { level } from '../level';
import { END, HALL1, HALL2, HALL3, RAFT } from '../levels/doors';
import type { State } from '../sim';
import { CLOTH, Kit, PLANK, STRIPES, many, put, walls } from './doors-kit';
import { Live } from './doors-live';
import { C } from './doors-look';

const damp = THREE.MathUtils.damp, smooth = THREE.MathUtils.smoothstep;
/** Dinner for three, laid under the sea. Its top is at the origin. */
function table(w: number) {
  const k = new Kit(); k.box(C.wood, w, 0.2, 2.3, 0, -0.28, -0.2); k.box(C.cream, w + 0.04, 0.09, 2.36, 0, -0.09, -0.2, CLOTH); for (const s of [-1, 1]) { k.quad(s > 0 ? [[-w / 2, -0.62, 0.99], [w / 2, -0.62, 0.99], [w / 2, -0.02, 0.99], [-w / 2, -0.02, 0.99]] : [[w / 2, -0.62, -1.39], [-w / 2, -0.62, -1.39], [-w / 2, -0.02, -1.39], [w / 2, -0.02, -1.39]], C.cream, CLOTH); for (let i = 0; i < 9; i++) k.box(C.door, 0.16, 0.14, 0.02, -w / 2 + 0.3 + i * (w - 0.6) / 8, -0.6, s > 0 ? 1 : -1.4); for (const z of [-1, 0.6]) k.box(C.wood, 0.16, 0.5, 0.16, s * (w / 2 - 0.3), -0.78, z); }
  for (const x of [-1.1, 0, 1.1]) { k.turn(0xffffff, [[0.12, 0], [0.34, 0.05], [0.36, 0.08], [0, 0.06]], x, 0, -0.95, 12); k.box(C.brass, 0.04, 0.02, 0.34, x + 0.46, 0, -0.95); k.turn(0x3a50b0, [[0.09, 0], [0.02, 0.05], [0.02, 0.2], [0.11, 0.24], [0.12, 0.42]], x - 0.42, 0, -1.1, 8); } k.turn(C.brass, [[0.18, 0], [0.05, 0.08], [0.05, 0.5]], 0.55, 0, -1.15, 8); k.box(C.cream, 0.1, 0.26, 0.1, 0.55, 0.5, -1.15); k.ball(0xffd890, 0.09, 0.55, 0.86, -1.15, 0, 2.6, 1.6, 6); return k.geometry();
}
/** A front door without a house makes a good raft. */
function raft(w: number) {
  const k = new Kit(); k.box(C.frame, w, 0.26, 2.7, 0, -0.36, -0.2); k.box(C.door, w - 0.3, 0.14, 2.4, 0, -0.13, -0.2, PLANK); for (const [x, a] of [[-1.35, 1.6], [0.95, 2.4]]) for (const z of [-0.78, 0.38]) k.box(0xc02a1c, a, 0.03, 0.9, x, 0, z, 0, 0, 0.94); k.ball(C.brass, 0.13, w / 2 - 0.32, 0.03, 0.5, 0, 0.5, 1, 8); k.box(C.brass, 0.08, 0.02, 0.5, 0.0 - 0.32, 0.02, -0.2, 0, 0.4); k.box(C.brass, w + 0.04, 0.06, 2.74, 0, -0.42, -0.2); for (const s of [-1, 1]) k.turn(C.cream, [[0.02, 0], [0.24, 0.1], [0.24, 0.24], [0.02, 0.34]], s * (w / 2 - 0.4), -0.72, 0.8, 8); return k.geometry();
}
/** Half of a trapdoor, its hinge at the origin. */
function flap() { const k = new Kit(); k.box(0xc88a52, 1.48, 0.14, 3.3, 0.75, -0.14, -0.6, PLANK); for (const z of [-1.9, 0.7]) k.box(C.brass, 1.48, 0.03, 0.12, 0.75, 0, z); k.turn(C.brass, [[0.16, 0], [0.16, 0.04], [0.1, 0.04]], 1.2, 0, 0.1, 10); return k.geometry(); }
function hatbox() { const k = new Kit(); k.turn(C.door, [[0, 0], [0.42, 0], [0.42, 0.42]], 0, 0, 0, 12, STRIPES); k.turn(C.cream, [[0.45, 0.38], [0.45, 0.58], [0, 0.61]], 0, 0, 0, 12); return k.geometry(); }
/** An umbrella that floats on its back. */
function boat() { const k = new Kit(); k.skin((u, v) => { const a = u * Math.PI * 2, R = Math.sin(v * 1.25) * 1.05; return [Math.sin(a) * R, 0.75 - Math.cos(v * 1.25) * 0.8 - 0.06 * Math.abs(Math.sin(a * 4)) * v, Math.cos(a) * R]; }, 16, 4, (u) => (Math.floor(u * 8) % 2 ? C.door : C.cream), CLOTH); k.beam(C.wood, [0, 0, 0], [0, 1.3, 0], 0.035, 0.035, 5); k.rope(C.wood, [[0, 1.28, 0], [0.06, 1.42, 0], [0.18, 1.42, 0], [0.2, 1.3, 0]], 0.04, 5, 5); return k.geometry(); }
/** Somebody looks out through the slot for letters. */
function eyes() { const k = new Kit(); k.box(0x120812, 0.62, 0.22, 0.03, 0, 0, 0); for (const s of [-1, 1]) { k.ball(0xfff4d0, 0.085, s * 0.15, 0.11, 0.03, 0, 0.9, 1, 8); k.ball(0x120812, 0.045, s * 0.15 + 0.01, 0.11, 0.1, 0, 0, 1, 6); } return k.geometry(); }

export function createExtras(): Extras {
  const group = new THREE.Group(), mat = walls(), live = new Live(mat), S = level.solids, r = rng(77); group.name = 'doors-extras'; group.add(live.group);
  const lifted = S.flatMap((o, i) => { if (o.kind !== 'float' || o.x > END) return []; const m = new THREE.Mesh(i === RAFT ? raft(o.w) : table(o.w), mat); m.castShadow = m.receiveShadow = true; m.position.set(o.x + o.w / 2, o.y + o.h, 0); group.add(m); return [{ i, m, y: o.y + o.h, dip: 0, ride: false }]; });
  const traps = [HALL1.trap, HALL2.trap].map(x => ({ x, a: 0, v: 0 })), flaps = many(flap(), mat, Array.from({ length: 4 }, () => new THREE.Matrix4()), true); flaps.frustumCulled = false; group.add(flaps);
  // What floats about in the halls, and lies on their floors when the sea is gone.
  const drift = [HALL1, HALL2, HALL3].flatMap((h, n) => Array.from({ length: 6 }, (_, i) => ({ x: h.x0 + 4.6 + r() * (h.x1 - h.x0 - 9), z: -4.6 - i * (n === 0 ? 3.8 : 5.6) - r() * 2, a: r() * 6, s: 0.9 + r() * 0.4, box: i % 3 === 1 }))), boats = many(boat(), mat, drift.filter(d => !d.box).map(() => new THREE.Matrix4())), boxes = many(hatbox(), mat, [...drift.filter(d => d.box), { head: true }].map(() => new THREE.Matrix4()), true); boats.frustumCulled = boxes.frustumCulled = false; group.add(boats, boxes);
  const peeps = [[39.4, 5, -4.02], [45.2, 5, -4.02], [51, 5, -4.02], [55.6, 5, -4.02], [100.2, 10, -4.02]].map(([x, y, z]) => ({ x, y, z, o: 0, blink: r() * 5 })), look = many(eyes(), mat, peeps.map(() => new THREE.Matrix4())); look.frustumCulled = false; group.add(look);
  // The end of somebody very long, on his way out.
  const tailKit = new Kit(); tailKit.rope(0x3f9ac0, [[0, 0.62, 0], [1.6, 0.42, 0.12], [3.2, 0.32, -0.12], [5, 0.2, 0.1], [6.6, 0.1, 0], [7.4, 0.16, 0]].map(([x, y, z]) => [-x, y, z]), t => 0.56 * (1 - t) ** 0.7 + 0.03, 26, 10); tailKit.rope(0xff7426, [[0, 1.16, 0], [-1.6, 0.86, 0.12], [-3.2, 0.62, -0.12], [-5, 0.4, 0.1], [-6.6, 0.2, 0]], t => 0.1 * (1 - t) + 0.02, 20, 5, 0, 0.2); const tail = new THREE.Mesh(tailKit.geometry(), mat); tail.castShadow = true; tail.frustumCulled = false; group.add(tail);
  let gone = 0, inside = false, hat = 0, hx = 0, hy = 0, hv = 0; const M = new THREE.Matrix4(), hide = put(0, -90, 0, 0, 0.001);
  return {
    group,
    update(s: State, f) {
      const dt = Math.min(f.dt, 1 / 30), t = f.time, h = s.noon!.tide!.h; live.update(s, dt, t);
      for (const l of lifted) { const up = s.noon!.y[l.i], on = s.ride === l.i, floating = up > 0.02 ? 1 : 0; l.dip = damp(l.dip, on ? 0.06 : 0, 8, dt); l.m.position.y = l.y + up - l.dip + floating * 0.03 * Math.sin(t * 1.3 + l.i); l.m.rotation.z = floating * 0.012 * Math.sin(t * 0.9 + l.i); }
      traps.forEach((q, n) => { const under = Math.abs(s.x - q.x - 1.5) < 1.9 && s.y < 0.05 && s.y > -2.4 && s.vy > 0 || Math.abs(s.x - q.x - 1.5) < 1.6 && s.vy > 2 && s.y < 1 && s.y > -2 ? 1 : 0; q.v += ((under - q.a) * 60 - q.v * 9) * dt; q.a += q.v * dt; if (q.a < 0) { q.a = 0; q.v = 0; } const wob = (h > -1 && h < 0 ? 0.012 : 0.02) * Math.max(0, Math.sin(t * 2.1 + n)); flaps.setMatrixAt(n * 2, put(q.x, 0, 0, 0, 1, q.a * 1.5 + wob)); flaps.setMatrixAt(n * 2 + 1, M.copy(put(q.x + 3, 0, 0, 0, 1, -q.a * 1.5 - wob)).multiply(put(0, 0, -1.2, Math.PI))); }); flaps.instanceMatrix.needsUpdate = true;
      let a = 0, b = 0; for (const d of drift) { const y = Math.max(d.box ? 0.02 : 0.05, h - (d.box ? 0.2 : 0.22) + 0.07 * Math.sin(t * 0.9 + d.a)), wet = smooth(h, 0.2, 0.8), x = d.x + wet * Math.sin(t * 0.11 + d.a) * 1.4; (d.box ? boxes : boats).setMatrixAt(d.box ? b++ : a++, put(x, y, d.z, d.a + wet * t * 0.12, d.s, (d.box ? 0.1 : 0.12) * wet * Math.sin(t * 1.1 + d.a) + (d.box ? 0 : (1 - wet) * 0.5))); }
      // In the cupboard a hat box falls on his head. He notices a moment later.
      const now = s.x > 96.9 && s.x < 99.8 && s.y < 3; if (inside && !now) hat = 1.5; inside = now; if (hat > 0) { hat -= dt; if (hat > 0.35) { hx = f.hx; hy = f.hy + 1.18; hv = 2.6; } else { hv -= 22 * dt; hy += hv * dt; hx -= 1.6 * dt; } boxes.setMatrixAt(b, hat > 0 ? put(hx, hy, 0.02, t * 0.6, 0.92, hat > 0.35 ? 0.06 * Math.sin(t * 13) : (0.35 - hat) * 5) : hide); } else boxes.setMatrixAt(b, hide); boxes.instanceMatrix.needsUpdate = boats.instanceMatrix.needsUpdate = true;
      peeps.forEach((p, i) => { const d = Math.abs(f.hx - p.x), on = d < 5.5 && d > 1.1 && Math.abs(f.hy - p.y) < 3; p.o = damp(p.o, on ? 1 : 0, 7, dt); const blink = (t * 0.9 + p.blink) % 3.4 < 0.12 ? 0.1 : 1; look.setMatrixAt(i, p.o < 0.02 ? hide : put(p.x + THREE.MathUtils.clamp((f.hx - p.x) * 0.02, -0.08, 0.08), p.y + 1.12 + 0.11 * (1 - p.o * blink), p.z, 0, 1, 0, 0, Math.max(0.02, p.o * blink))); }); look.instanceMatrix.needsUpdate = true;
      if (s.x > 200.6 && gone < 9) gone += dt * (s.x > 203 ? 1.5 : 1); if (s.x < 190) gone = 0; tail.visible = s.x > 180 && gone < 5; tail.position.set(END + 0.6 + Math.max(0, gone - 0.5) ** 1.35 * 1.9, 0, -0.5); tail.rotation.y = 0.03 * Math.sin(t * 3); tail.scale.z = 1 + 0.5 * Math.sin(t * 4) * Math.min(1, gone);
    },
    onEvent(e) { live.onEvent(e); if (e.type === 'respawn') hat = 0; }, reset() { live.reset(); gone = hat = 0; inside = false; traps.forEach(q => { q.a = q.v = 0; }); },
  };
}

/** Her room at the end of the House of Folded Nights, her pile, the nights that he pulls out of it, and herself. main.ts adds this to the extras of a level whose `boss.who` is 'folderol'. Everything from x 203 on is drawn here. docs/world2-board.md 6.3. */
import * as THREE from 'three';
import type { Extras, Frame } from './contracts';
import { createFolderol, folderolPose } from './folderol';
import { WIN, createRoom } from './folderol-room';
import { Sail, clamp, foldGeometry, heapGeometry, lerp, silkMat, smooth } from './folderol-silk';
import { ARENA } from './levels/folds-arena';
import { extraPools, type Pool } from './night';
import { Spring } from './props-kit';
import { FOLDEROL as F, railed, sways, type FolderolState } from './sim-folderol';
import type { State } from './sim';
import { HANG } from './worlds/folds-kit';

const { x0, x1, y: Y } = ARENA, MID = (x0 + x1) / 2, HEAP = { x: x0 + 7.5, w: 2.9, h: 1.2 }, SIT = 0.02, AWAY = 1e6, damp = (a: number, b: number, k: number, dt: number) => a + (b - a) * (1 - Math.exp(-k * dt));
/** The colour each night throws on the wood while it hangs open. */
const POUR = [[0.10, 0.62, 0.46], [0.30, 0.50, 0.95], [0.62, 0.30, 0.95]].map(c => new THREE.Color(...(c as [number, number, number])));
/** The breath before she runs: 0..1 over the last 0.35 s of a mode that ends in a run, times the way she will go. The pile and she lean back from it. */
const windUp = (f: FolderolState, gentle: boolean) => { const last = f.mode === 'sway' ? sways(f, gentle) : f.mode === 'wake' ? F.gasp : f.mode === 'stare' && f.hp === 2 ? F.stare : 0; return last ? smooth(f.t, last - 0.35, last - 0.05) * (f.mode === 'sway' ? -f.dir : f.dir) : 0; };
/** Snow that drifts out of the second night, and lint that her pile throws up. */
class Flecks {
  o: THREE.InstancedMesh; p: number[][] = []; private d = new THREE.Object3D(); private i = 0;
  constructor(private n: number, color: number, private size: number) { this.o = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), new THREE.MeshBasicMaterial({ color, fog: false }), n); this.o.frustumCulled = false; this.o.castShadow = false; for (let i = 0; i < n; i++) this.p.push([0, 0, 0, 0, 0, 0, 9, 1]); }
  add(x: number, y: number, z: number, vx: number, vy: number, vz: number, life = 1.6) { const q = this.p[this.i++ % this.n]; q[0] = x; q[1] = y; q[2] = z; q[3] = vx; q[4] = vy; q[5] = vz; q[6] = 0; q[7] = life; }
  tick(dt: number, fall: number, drag: number) { let k = 0; const slow = Math.exp(-drag * dt); for (const q of this.p) { if (q[6] >= q[7]) continue; q[6] += dt; q[4] -= fall * dt; for (let i = 0; i < 3; i++) { q[3 + i] *= slow; q[i] += q[3 + i] * dt; } if (q[1] < Y + 0.03) { q[1] = Y + 0.03; q[3] *= 0.8; q[4] = 0; } const u = q[6] / q[7]; this.d.position.set(q[0] + 0.06 * Math.sin(q[6] * 3 + q[2] * 9), q[1], q[2]); this.d.rotation.set(q[6] * 2, q[6] * 3, 0); this.d.scale.setScalar(this.size * Math.min(1, u * 8) * (1 - u * u)); this.d.updateMatrix(); this.o.setMatrixAt(k++, this.d.matrix); } this.o.count = k; this.o.instanceMatrix.needsUpdate = true; }
  clear() { for (const q of this.p) q[6] = 9; }
}

export function createFolderolArena(): Extras {
  const group = new THREE.Group(), room = createRoom(), she = createFolderol(), p = folderolPose(); group.add(room.group, she.group); she.group.scale.setScalar(1.14);
  // Three folds, each with its own colours and its own way of being late.
  const folds = [0, 1, 2].map(k => { const s = silkMat(), m = new THREE.Mesh(foldGeometry(2.2, 1.6, k, k + 1, 4, 0.6), s.mat); m.castShadow = true; m.renderOrder = 1; group.add(m); return { m, s, x: new Spring(150, 13), y: new Spring(420, 24), r: new Spring(160, 12) }; });
  const armSilk = silkMat(), arm = new THREE.Mesh(foldGeometry(1.25, 0.72, 2, 3, 4, 0.9), armSilk.mat); arm.castShadow = true; group.add(arm);
  const heapSilk = silkMat(), heap = new THREE.Mesh(heapGeometry(HEAP.w, 2.1, 1), heapSilk.mat); heap.castShadow = heap.receiveShadow = true; heap.position.set(HEAP.x, Y, 0); group.add(heap); const heapUp = new Spring(210, 13), sag = new Spring(260, 12);
  const sails = [0, 1, 2].map(k => { const s = new Sail(k); group.add(s.mesh); return s; }), tail = new Sail(2); group.add(tail.mesh);
  const snow = new Flecks(90, 0xeaf4ff, 0.055), lint = new Flecks(40, 0xfffaf0, 0.075), flies = new Flecks(26, 0xffffff, 0.05); (flies.o.material as THREE.MeshBasicMaterial).color.setRGB(3.2, 2.3, 0.7); group.add(snow.o, lint.o, flies.o);
  const pool: Pool = { x: x1 - 1, y: Y + 5, r: 0 }; extraPools.push(pool);
  /** seconds since each night was pulled, and where from */ const gone = [-1, -1, -1], from = [0, 0, 0].map(() => new THREE.Vector2()), at = new THREE.Vector3();
  const now = { window: 0, blind: 0, out: 0, first: 0, last: 0, day: 1 }, tip = new Spring(120, 7); let steps = 0, land = 0, scare = 0, px = 0, side = 0;

  /** Lights the room with night `k`. The house has four such lights, its own nights take the first ones; `i` counts from the last. */
  const pour = (i: number, k: number, x: number, y: number, w: number, h: number, power: number) => { const j = 3 - i; HANG.uHang.value[j].set(x, y, w, power); HANG.uHangH.value[j] = h; HANG.uHangC.value[j].copy(POUR[k]); lent[i] = power > 0; }, lent = [false, false];
  function light(f: FolderolState) {
    let k = -1; for (let i = 0; i < 3; i++) if (sails[i].mesh.visible) k = i; const u = k < 0 ? null : sails[k].u, a = u?.uAt.value;
    if (u && a) pour(0, k, a.x, a.y, u.uSize.value.x * 0.42, u.uSize.value.y * 0.42, 1.1 * u.uOpen.value * u.uFade.value * smooth(a.z, -9, -4)); else if (lent[0]) pour(0, 0, 0, -99, 1, 1, 0);
    const call = Math.max(...folds.map(q => q.m.visible ? q.s.call.value : 0), arm.visible ? armSilk.call.value : 0); if (call > 0.02) pour(1, Math.min(2, 3 - f.hp), f.x, f.y + 0.3, 1.1, 0.3, 0.8 * call); else if (lent[1]) pour(1, 0, 0, -99, 1, 1, 0);
  }
  function silk(s: State, f: FolderolState, fr: Frame) {
    const { dt } = fr, high = railed(f) && f.hp === 1, held = f.hp === 1 && (high || f.mode === 'climb'), wall = f.x > MID ? 1 : -1, sway = f.mode === 'sway' ? smooth(f.t, 0, 0.16) * (1 - 0.7 * smooth(f.t, sways(f, s.gentle) - 0.18, sways(f, s.gentle))) : 0, totter = Math.sin(f.t * 9.5) * Math.exp(-f.t * 0.35);
    const bottom = 3 - f.hp, running = f.mode === 'run' ? f.v / F.run[2] : 0, wind = windUp(f, s.gentle), press = Math.abs(wind); tip.to = 0; tip.tick(dt);
    folds.forEach((q, k) => {
      const j = k - bottom; q.m.visible = j >= 0 && f.hp > 0 && !held; if (!q.m.visible) { q.y.set(Math.max(0, j) * F.fold); q.x.set(0); q.r.set(0); return; }
      // The lowest runs on its corners. At the wall it sticks out towards the middle, and what is on it does not know which way to fall.
      q.x.to = -f.dir * running * 0.10 * j * (1 + 0.5 * Math.sin(steps * 2 + j)) + sway * (j === 0 ? -wall * 0.62 : wall * (0.10 + 0.20 * j * totter)) - wind * 0.13 * j; q.y.to = j * F.fold * (1 - 0.10 * press) + running * 0.05 * j * Math.abs(Math.sin(steps * 2 - j * 0.8)); q.r.to = f.dir * running * 0.05 * (j ? 1 : 0.3) + sway * (j === 0 ? 0 : -wall * totter * 0.10 * j) + wind * 0.07 * j;
      q.m.position.set(f.x + q.x.tick(dt), f.y + q.y.tick(dt) - land * 0.12 * (j + 1), 0); q.m.rotation.set(0, (k - 1) * 0.05, q.r.tick(dt)); q.m.scale.set(1 + 0.06 * land, F.fold * (1 - 0.2 * land) * (1 - 0.10 * press) * (1 + 0.04 * running * Math.sin(steps * 4)), 1 + 0.04 * land);
      q.s.call.value = j === 0 ? sway : 0; q.s.lit.value = lerp(1, 0.35, now.last); q.s.gait.value.set(j === 0 ? 0.55 * running : 0, steps * 2);
    });
    // The last one, in her arms, with an end that streams behind her and hangs down where she stops.
    arm.visible = held; tail.mesh.visible = held; if (held) {
      const c = f.mode === 'climb' ? smooth(f.t, 0, F.climb) : 1, w = 0.34; arm.position.set(f.x + she.group.rotation.z * -0.4 + f.dir * 0.12, f.y + 0.19 + 0.04 * Math.abs(Math.sin(steps * 2)), w); arm.rotation.set(0.10, 0, -f.dir * 0.12 + 0.06 * Math.sin(steps * 2) + sway * totter * 0.22); arm.scale.set(lerp(1.7, 1, c), 0.40, lerp(1.7, 1, c)); armSilk.call.value = sway * 0.7;
      const u = tail.u; side = damp(side, sway > 0.2 ? -wall : -f.dir, 9, dt); u.uAt.value.set(f.x + side * 0.42, f.y + 0.42, 0.44); u.uSize.value.set(lerp(1.7, 2.1, running), 0.95); u.uFlag.value = side || 0.01; u.uOpen.value = 1; u.uWind.value = 0.35 + running * 0.8; u.uPull.value.set(sway * -side * 0.45, -0.55 * (1 - running) - 0.80 * sway); u.uCall.value = sway;
    }
    // Pulled out, each in its own way.
    gone.forEach((g, k) => { if (g < 0) return; gone[k] = g + dt; fly(k, g + dt, f); });
  }
  function fly(k: number, t: number, f: FolderolState) {
    const s = sails[k], u = s.u, o = from[k]; if (t > 9) { s.mesh.visible = false; return; }
    if (k === 1) {
      // Snow is heavy: it rises, spreads, hangs a moment over the middle of the room and comes down in a heap.
      const a = smooth(t, 0, 0.34), b = smooth(t, 0.26, F.drop); s.mesh.visible = t < F.drop + 0.04; at.set(lerp(o.x, HEAP.x, a), o.y + 0.3 + 3.0 * a - 3.0 * b * b, 0.2); u.uAt.value.copy(at); u.uSize.value.set(lerp(5.4, 2.8, b), lerp(3.4, 1.1, b)); u.uOpen.value = smooth(t, 0.02, 0.26); u.uWind.value = 1.2; u.uTurn.value.set(0.12 * Math.sin(t * 6), 0.2); u.uFade.value = 1;
      if (t < 1.2) for (let i = 0; i < 2; i++) { const r = Math.random; snow.add(at.x + (r() - 0.5) * 4, at.y + (r() - 0.5) * 1.6, (r() - 0.5) * 2, (r() - 0.5) * 2.4, 0.6 + r(), (r() - 0.5) * 1.6, 1.4 + r() * 1.6); } return;
    }
    const start = k === 2 ? F.down + 0.35 : 0, q = t - start;
    if (k === 2 && q < 0) {
      // It opens over her like a sail, and she holds on to its corners.
      const up = smooth(t, 0, 0.35); s.mesh.visible = true; u.uAt.value.set(f.x, Math.max(f.y, Y) + 0.9 + 1.55 * up, -0.1); u.uSize.value.set(4.4, 2.6 * lerp(0.4, 1, up)); u.uOpen.value = smooth(t, 0, 0.4); u.uKnot.value = 1; u.uWind.value = 0.45; u.uTurn.value.set(0.07 * Math.sin(t * 3), 0); u.uFade.value = 1; at.copy(u.uAt.value); o.set(at.x, at.y); return;
    }
    // Over the room, through the window, and out over the land.
    const T = k === 2 ? 1.9 : 1.35, a = clamp(q / T, 0, 1), e = a * a * (3 - 2 * a), away = smooth(q, T * 0.72, T + 1.1), y0 = k === 2 ? o.y : o.y + 0.3; s.mesh.visible = q < T + 1.2;
    u.uAt.value.set(lerp(o.x, WIN.x + (k === 2 ? 0 : 0.4), smooth(a, 0, 0.92)), lerp(y0, Y + 5.2, e) + Math.sin(a * Math.PI) * (k === 2 ? 0.8 : 1.6), lerp(0.3, -5.4, e * e) - 6 * away); u.uSize.value.set(lerp(k === 2 ? 5.6 : 5.2, 5.0, e) * (1 + 0.6 * away), lerp(k === 2 ? 3.4 : 3.2, 3.2, e) * (1 + 0.6 * away)); u.uOpen.value = k === 2 ? 1 : smooth(q, 0, 0.5); u.uKnot.value = k === 2 ? 1 - smooth(q, 0, 0.4) : 0; u.uWind.value = 1.25; u.uTurn.value.set(0.25 * Math.sin(a * 5) * (1 - a), 0.35 * (o.x > WIN.x ? -1 : 1) * (1 - a)); u.uFade.value = 1 - smooth(q, T + 0.1, T + 1.15);
  }
  function herself(f: FolderolState, fr: Frame, gentle: boolean) {
    const wind = windUp(f, gentle), { dt, time } = fr, g = she.group, dx = f.x - px; px = f.x; if (Math.abs(dx) < 1) steps += Math.abs(dx) * 1.9; land = Math.max(0, land - dt * 4.5); scare = Math.max(0, scare - dt * 0.75);
    const up = f.hp === 1 && (railed(f) || f.mode === 'climb'), pile = f.hp > 0 && !up && f.mode !== 'calm', top = pile ? folds[2] : null, hop = f.mode === 'wake' ? Math.abs(Math.sin(f.t * 7.5)) * 0.42 * (1 - smooth(f.t, 0.4, 1)) : 0, go = (k: keyof typeof p, to: number, rate = 12) => { p[k] = damp(p[k], to, rate, dt); };
    if (top) { const q = top.m; g.position.set(q.position.x - Math.sin(q.rotation.z) * 0.55, q.position.y + F.fold * (1 - 0.2 * land) + SIT + hop, 0); }
    else g.position.set(f.x, f.y + (f.mode === 'climb' ? 0.7 * Math.sin(Math.PI * clamp(f.t / F.climb, 0, 1)) : 0), 0);
    const last = f.hp === 0 && f.mode === 'stare', calm = f.mode === 'calm', far = calm && f.t > F.stand && f.v === 0, run = f.mode === 'run';
    p.step = steps; go('walk', up && run ? 1 : calm && f.v ? 0.55 : 0); go('sit', pile && f.mode !== 'sleep' ? 1 : 0, 9); go('cling', pile && (run || f.mode === 'sway') ? 1 : 0); go('carry', up ? 1 : 0, 14); go('hang', last && f.t < F.down - 0.1 ? 1 : 0, 14); go('fright', Math.max(f.mode === 'wake' ? 1 - smooth(f.t, 0.7, 1.1) : 0, scare, f.mode === 'sway' ? 0.55 : 0), 16); go('ease', calm ? 1 : 0, 2); go('peg', calm ? 1 : 0, 5); go('tidy', f.mode === 'sleep' ? 1 : 0, 6);
    go('away', far ? 1 : 0, 3); go('up', far ? 0.7 : calm && !f.v ? 0.45 : last ? 0.8 : 0, 4); go('lean', (f.mode === 'sway' ? -Math.sin(f.t * 9.5) * Math.exp(-f.t * 0.35) * 0.24 * (f.x > MID ? 1 : -1) : run ? -f.dir * 0.10 : 0) + wind * 0.22, 14); { const under = f.hp === 3 && pile ? Math.min(Math.abs(f.x - x0 - 4.6), Math.abs(f.x - x0 - 10.4)) : 9; go('duck', 1 - smooth(under, 1.5, 2.3), 18); } go('turn', wind ? lerp(p.turn, Math.sign(wind) * 0.95, Math.abs(wind)) : f.mode === 'sleep' ? Math.sin(time * 0.5) * 0.7 : f.mode === 'stare' && !last ? clamp((WIN.x - f.x) * 0.2, -0.8, 0.8) : f.dir * (run ? 0.95 : 0.7), 9); she.pose(time, p);
  }
  return {
    group,
    update(s, fr) {
      const f = s.folderol; if (!f) return; const dt = fr.dt, n = 3 - f.hp;
      // What was pulled before (gentle mode, or a place opened in the middle) is already where it belongs; what is folded again has come back.
      for (let k = 0; k < 3; k++) { if (k >= n) { gone[k] = -1; sails[k].mesh.visible = false; } else if (gone[k] < 0) { gone[k] = AWAY; sails[k].mesh.visible = false; } }
      herself(f, fr, s.gentle); silk(s, f, fr); light(f);
      const fight = f.mode !== 'sleep' && f.mode !== 'calm'; now.window = damp(now.window, n > 0 ? 1 : 0, n > 0 ? 9 : 2, dt); now.blind = damp(now.blind, fight ? 1 : 0, fight ? 14 : 3, dt); now.out = damp(now.out, f.mode === 'calm' ? 1 : 0, 3, dt);
      now.first = gone[0] < 0 ? 0 : 1 - Math.pow(1 - smooth(gone[0], 1.15, 3.2), 3); const w = gone[2] < 0 ? 0 : smooth(gone[2], F.down + 2.0, F.down + 6.0); now.last = w * w; now.day = 1 - now.last; pool.r = 24 * now.last * (0.4 + 0.6 * now.last); room.set(now);
      heapUp.to = n > 1 && gone[1] > F.drop - 0.05 ? 1 : 0; if (gone[1] === AWAY || !heapUp.to) heapUp.set(heapUp.to); heapUp.tick(dt); const on = s.grounded && Math.abs(s.x - HEAP.x) < 1.6 && Math.abs(s.y - Y - HEAP.h) < 0.1; sag.to = on ? 1 : 0; sag.tick(dt); heap.visible = heapUp.x > 0.02; heap.scale.set(1 + 0.10 * (1 - heapUp.x) + 0.03 * sag.x, Math.max(0.02, HEAP.h * heapUp.x * (1 - 0.05 * sag.x)), 1); heapSilk.lit.value = lerp(1, 0.35, now.last);
      if (heap.visible && Math.random() < dt * 5) snow.add(HEAP.x + (Math.random() - 0.5) * 2.4, Y + HEAP.h, (Math.random() - 0.5) * 1.4, (Math.random() - 0.5) * 0.6, 0.7 + Math.random() * 0.6, (Math.random() - 0.5) * 0.5, 2.4);
      if (f.mode === 'run' && f.v > 2 && Math.random() < dt * 26) { const high = railed(f); lint.add(f.x - f.dir * (high ? 0.4 : 1), f.y + 0.08, (Math.random() - 0.3) * 1.4, -f.dir * (1 + Math.random()), 0.5 + Math.random() * 1.2, Math.random(), 0.5 + Math.random() * 0.5); } snow.tick(dt, 1.1, 1.3); lint.tick(dt, 1.4, 3);
      // With the last night the fireflies of the first come in to see where it lived.
      if (now.last > 0.4 && Math.random() < dt * 5) flies.add(WIN.x + (Math.random() - 0.3) * 6, Y + 1.5 + Math.random() * 4, -5 + Math.random() * 3, 0.4 + Math.random() * 1.4, (Math.random() - 0.4) * 0.5, 0.4 + Math.random() * 0.8, 4 + Math.random() * 4); flies.tick(dt, -0.02 * Math.sin(fr.time * 2), 0.05);
    },
    onEvent(e) {
      if (e.type === 'folderol-pull' && e.n) { const k = e.n - 1; gone[k] = 0; from[k].set(e.x!, e.y!); }
      if (e.type === 'folderol-fright' || e.type === 'folderol-wake') scare = 1; if (e.type === 'spring' && e.x! > x0) land = 1;
    },
    reset() { gone.fill(-1); for (const q of sails) q.mesh.visible = false; snow.clear(); lint.clear(); flies.clear(); pool.r = 0; scare = land = 0; Object.assign(now, { window: 0, blind: 0, out: 0, first: 0, last: 0, day: 1 }); },
  };
}

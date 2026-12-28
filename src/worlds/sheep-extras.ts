/** What moves in Four Million Sheep: the sheep that carry him, those that run along behind them, the counter, and tufts of wool. */
import * as THREE from 'three';
import type { Extras } from '../contracts';
import { level } from '../level';
import { Spring } from '../props-kit';
import type { State } from '../sim';
import { flockGround, flockHop, flockWay } from '../sim-flock';
import { REST, TAU, clamp, lerp, sheepMat, smooth } from './sheep-kit';
import { COUNT, STABLE } from './sheep-things';
import { BACK, Herd, WALKED, type Seat } from './sheep-wool';

/** One of the sheep he can ride: its row, its place in it, and how the row is numbered. */
interface Mine { i: number; k: number; n: number; row: number; gallop: boolean }
/** The two rows by the river are counted in millions. The odd ones and the even ones carry figures that say so. Those who run home are counted down. */
const number = (m: Mine, lap: number) => (m.gallop ? m.n + 1 - m.k : m.row === 2 ? 10 + m.k + 6 * (lap % 14) : (m.row ? 4817332 : 4817301) + m.k + lap * m.n);

/** Wool that comes loose and sinks. */
class Tufts {
  private at = Array.from({ length: 48 }, () => ({ x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, r: 0, t: 9, life: 1 })); private next = 0; private m = new THREE.Matrix4(); private q = new THREE.Quaternion(); private e = new THREE.Euler(); private p = new THREE.Vector3(); private s = new THREE.Vector3();
  mesh = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), sheepMat({ name: 'tuft', marks: false, frag: '{ float n = vn(vRaw.xy * 3.0 + vRaw.z * 4.0); paint = vec3(0.985, 0.99, 1.0); gInk = 0.32 * smoothstep(0.55, 0.30, n); gSoft = 1.0; gDark = vec3(0.12, 0.20, 0.32); gLum = vec3(0.12, 0.19, 0.27) * n; }' }), 48);
  constructor() { this.mesh.frustumCulled = false; this.mesh.castShadow = false; }
  burst(x: number, y: number, z: number, n: number, up: number, wide: number) { for (let i = 0; i < n; i++) { const a = this.at[this.next++ % 48], b = Math.random() * TAU, v = wide * (0.4 + Math.random()); Object.assign(a, { x: x + Math.cos(b) * 0.3, y, z: z + Math.sin(b) * 0.2, vx: Math.cos(b) * v, vy: up * (0.5 + Math.random() * 0.8), vz: Math.sin(b) * v * 0.6 + 0.3, r: 0.05 + 0.10 * Math.random(), t: 0, life: 1.1 + Math.random() }); } }
  update(dt: number, time: number) { let any = false; this.at.forEach((a, i) => { a.t += dt; const k = a.t / a.life; if (k < 1) { any = true; const d = Math.exp(-dt * 2.6); a.vx *= d; a.vz *= d; a.vy = (a.vy + 0.55) * d - 0.55 - 1.5 * dt; a.x += (a.vx + 0.2 * Math.sin(time * 2 + i)) * dt; a.y += a.vy * dt; a.z += a.vz * dt; } const r = k < 1 ? a.r * Math.min(1, k * 9) * (1 - k * k) : 0; this.m.compose(this.p.set(a.x, a.y, a.z), this.q.setFromEuler(this.e.set(i + time, i * 2, time * 0.7 + i)), this.s.set(r * 1.25, r * 0.85, r)); this.mesh.setMatrixAt(i, this.m); }); this.mesh.visible = any; this.mesh.instanceMatrix.needsUpdate = true; }
  reset() { for (const a of this.at) a.t = 9; }
}

export function createExtras(): Extras {
  const group = new THREE.Group(), near = new Herd(26, 0), behind = new Herd(24, 1, false), tufts = new Tufts(), give = new Spring(150, 9), mine: Mine[] = [], seat: Seat = { x: 0, y: 0, z: 0, low: 0, stride: 0, up: 1, run: 1, lean: 0, air: 0, seed: 0, number: 0, yaw: 0, sheep: 1 }; group.name = 'sheep extras'; group.add(near.mesh, behind.mesh, tufts.mesh);
  { let last = NaN, row = -1; level.solids.forEach((o, i) => { if (o.kind !== 'flock') return; if (o.x !== last) { last = o.x; row++; } mine.push({ i, k: 0, n: 0, row, gallop: o.h < 1.2 }); }); for (const m of mine) { const same = mine.filter(q => q.row === m.row); m.n = same.length; m.k = same.indexOf(m); } }
  // In the gallop the first of the platforms in the data is the last in the row.
  for (const m of mine) if (m.gallop) m.k = m.n - 1 - m.k;
  let depth = -1.1, ridden = -1, count = 331; const ways: number[] = [];
  return {
    group,
    update(s: State, f) {
      const dt = Math.min(f.dt, 0.05), n = s.noon!; REST.value = clamp(REST.value + (s.won ? dt * 0.8 : -dt * 3), 0, 1); WALKED.value += dt * (1 - REST.value); if (!n.flock) return; near.clear(); behind.clear(); give.to = 0; const sink = give.tick(dt); count = lerp(count, COUNT_TO.value, 1 - Math.exp(-dt * 5)); COUNT.value = count;
      // They walk past behind him while he stands beside them, and right under him while he is up there.
      let low = false; for (const { i } of mine) { const o = level.solids[i], x = o.x + o.w / 2 + n.x[i]; if (Math.abs(x - f.hx) < 4 && f.hy < o.y + o.h + n.y[i] - 0.35 && s.ride !== i) low = true; } depth += ((low ? -1.18 : -0.42) - depth) * (1 - Math.exp(-dt * (low ? 5 : 9)));
      for (const m of mine) {
        const { i } = m, o = level.solids[i], x = o.x + o.w / 2 + n.x[i]; const here = flockWay(s, i); if (m.row === 1) ways[m.k] = here[0]; if (Math.abs(x - f.hx) > 36) continue; const back = o.y + o.h + n.y[i], hop = flockHop(o, x), [lap, share] = here, up = n.flock.up[i] * (1 - REST.value * (hop > 0 ? 0 : 1)), L = o.mx!, hill = (flockGround(o, x + 0.5) - flockGround(o, x - 0.5)), run = m.gallop ? 1 : 0;
        const a = share * L - 0.4, b = L - share * L - 0.4, ina = 1 - smooth(a, 0, 2.0), inb = 1 - smooth(b, 0, 2.0), way = n.flock.up[i] > 0.02 || o.lamp === undefined ? Math.max(ina, inb) : 0;
        seat.x = x; seat.up = up; seat.y = back - BACK - 0.42 * (n.flock.up[i] - up) - (s.ride === i ? sink * 0.05 : 0); seat.low = BACK - o.h; seat.z = lerp(depth + 0.10 * Math.sin(i * 7.7), -2.9, way); seat.yaw = 1.0 * (ina * (1 - ina) * 4 - inb * (1 - inb) * 4) + 0.06 * Math.sin(i * 3.1); seat.run = (1 + run) * up * Math.min(1, n.flock.walked[i] > 0 ? 1 : 0); seat.stride = x * (run ? 2.6 : 5.0) + i * 1.7; seat.air = smooth(hop, 0, 0.6); seat.seed = ((i * 37) % 101) / 101;
        seat.lean = Math.atan2(hill, 1) * (1 - seat.air) + (hop > 0 ? clamp((flockHop(o, x + 0.05) - hop) * 2.2, -0.28, 0.28) : 0) + run * 0.05 * Math.sin(seat.stride) * up; seat.sheep = n.flock.up[i]; seat.number = number(m, lap); near.put(seat);
        if (run && m.k % 5 !== 2) { seat.x += 0.75 * Math.sin(i * 5.1); seat.z = lerp(-2.25 - 0.35 * Math.sin(i * 2.7), -2.9, way); seat.stride += 2; seat.number = 0; seat.seed = (seat.seed + 0.37) % 1; behind.put(seat); }
      }
      // Once the bell has rung they lie in the stable, each behind its number. Only the first stall stays empty.
      if (REST.value > 0.05 && Math.abs(f.hx - STABLE.x0) < 40) for (let k = 0; k < STABLE.n - 1; k++) { const q = clamp(REST.value * 2.2 - k * 0.22, 0, 1); if (q <= 0) continue; Object.assign(seat, { x: STABLE.x0 + STABLE.w * (k + 0.5) - 0.14, y: 0.04 - 0.42 * q, z: lerp(-5.2, STABLE.z - 1.0, smooth(q, 0, 1)), low: 0, stride: 0, up: 1 - q, run: 0, lean: 0.02 * Math.sin(f.time * 1.1 + k), air: 0, seed: (k * 0.37 + 0.2) % 1, number: 0, yaw: 1.32 - 0.12 * (k % 3), sheep: 1 }); near.put(seat); }
      if (s.ride !== ridden) { if (s.ride >= 0 && level.solids[s.ride].kind === 'flock') give.v += 7; ridden = s.ride; }
      near.done(); behind.done(); tufts.update(dt, f.time);
    },
    onEvent(e) {
      if (e.type === 'bleat') { const m = mine.find(q => q.i === e.i); if (m?.row === 1) COUNT_TO.value = number(m, ways[m.k]) - 4817000; tufts.burst(e.x, e.y - 0.7, -0.5, 2, 0.8, 0.5); }
      else if (e.type === 'fall') tufts.burst(e.x, Math.max(e.y, -3.2) + 0.4, 0.2, 20, 3.4, 1.5);
      else if (e.type === 'land' && mine.some(m => m.i === ridden)) tufts.burst(e.x, e.y + 0.02, -0.2, 4, 0.9, 1.0);
      
    },
    reset() { REST.value = 0; COUNT_TO.value = COUNT.value = count = 331; depth = -1.1; tufts.reset(); give.set(0); },
  };
}
const COUNT_TO = { value: 331 };

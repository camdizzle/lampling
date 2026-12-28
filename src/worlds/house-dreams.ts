/** B of World 2, The Waiting Room: a long bench full of dreams that nobody came to dream. He rings, one of them gets up, and he rides it once round the room, past the windows on the clouds. The three dreams are in house-dreams-three.ts, those that stay on the bench in house-dreams-others.ts, walls and bell in house-dreams-room.ts. */
import * as THREE from 'three';
import type { Look, Scenery } from '../contracts';
import { bubble } from '../dream';
import { DREAMS } from '../gifts';
import { BELL, RIDE, RIDES } from '../sim-dreams';
import { others } from './house-dreams-others';
import { BENCH, WINDOWS, bell, board, furniture, globes, lamps, roomMat, shell, sky } from './house-dreams-room';
import { dreamBody } from './house-dreams-three';
import { door } from './house-drowsy-room';
import { extras } from './house-kit';
import { Stuff, clamp01, ease, mix, spring } from './house-two-kit';

const LOOK: Partial<Look> = { key: [0xb8ccff, 0xc8d8ff], keyPower: [0.6, 0.75], back: [0x7ab8d8, 0x9ad0e8], backPower: [0.45, 0.55], sky: [0x8fb8d8, 0xa8c8e8], ground: [0x5a3048, 0x704058], hemiPower: [0.42, 0.55], fog: [90, 260], bloom: 0.42, bloomAt: 0.96, corners: 0.64, exposure: 1.06 };
export function createScenery(): Scenery { const group = new THREE.Group(); group.add(sky()); return { group, horizon: new THREE.Color(0x24406e), look: LOOK, update() {}, setQuality() {} }; }

const SIT = 0.7, LAMP = new THREE.Color(1, 0.7, 0.38), GOLD = new THREE.Color(1, 0.76, 0.42), MOON = new THREE.Color(0.45, 0.66, 1), MANY = 70;
export function createExtras() {
  const group = new THREE.Group(), mat = roomMat(), s = new Stuff(); shell(s); furniture(s); group.add(s.mesh(mat), globes());
  const ding = bell(mat), sign = board(mat), rest = others(mat), way = door(mat, 0x2f7f86), bodies = DREAMS.map(id => dreamBody(id, mat)), own = bubble(); group.add(ding.group, sign.group, rest.group, way.group, own.group, ...bodies.map(b => b.group));
  // Sparks that a dream loses on its way, and what the bell throws up.
  const P = new Float32Array(MANY * 3), A = new Float32Array(MANY), V = new Float32Array(MANY * 3), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('aA', new THREE.BufferAttribute(A, 1)); let next = 0, owed = 0;
  const dust = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: 'attribute float aA; varying float vA; void main(){ vA = aA; vec4 p = modelViewMatrix * vec4(position, 1.0); gl_PointSize = (90.0 + 110.0 * aA) / -p.z * 2.0; gl_Position = projectionMatrix * p; }', fragmentShader: 'varying float vA; void main(){ vec2 q = gl_PointCoord - 0.5; float r = length(q), k = smoothstep(0.5, 0.0, r); gl_FragColor = vec4(mix(vec3(1.0, 0.62, 0.32), vec3(1.0, 0.92, 0.7), k), (k * k * 0.5 + smoothstep(0.13, 0.06, r)) * min(1.0, vA * 1.6)); }' })); dust.frustumCulled = false; group.add(dust);
  const spark = (x: number, y: number, z: number, vx: number, vy: number, vz = 0) => { const i = next++ % MANY; P.set([x, y, z], i * 3); V.set([vx, vy, vz], i * 3); A[i] = 1; };
  const yaw = [0, 0, 0], grown = [0, 0, 0], roll = [0, 0, 0]; let t = 0, lx = 0, ly = 0, /** seconds since a dream became his */ mine = 99;
  const reset = () => { t = 0; mine = 99; yaw.fill(0.35); grown.fill(0); roll.fill(0); A.fill(0); own.set(''); }; reset();
  return extras(group, (st, f) => {
    const h = st.house!, q = h.dreams!, dt = Math.min(f.dt, 0.05); t += dt; const { mode } = q, busy = mode === 'round' || mode === 'wait' || mode === 'come';
    ding.pose(q.rang, mode === 'none' && !h.gift ? 1 : 0, f.time); sign.pose(q.up < 0 ? 0 : q.up + 1, dt);
    bodies.forEach((b, i) => {
      const d = RIDES[i], up = q.up === i && mode !== 'none', sx = d.seat, sy = BENCH.y + d.low * SIT + (i === 1 ? 0 : 0.02), out = !up ? 0 : mode === 'come' ? ease((q.t - 0.25) / (RIDE.come - 0.25)) : mode === 'home' ? 1 - ease(q.t / RIDE.home) : 1, wait = up && mode === 'wait' ? 0.05 * Math.sin(f.time * 2.4) : 0;
      // It stirs when it is called: a hop on the spot, and then it swims over.
      const stir = up && mode === 'come' ? Math.max(0, Math.sin(clamp01(q.t / 0.3) * Math.PI)) * 0.25 : 0; grown[i] = out; b.group.position.set(mix(sx, q.x, up ? out : 0), mix(sy, q.y, up ? out : 0) + stir + 1.1 * Math.sin(out * Math.PI) + wait * 0.6, mix(BENCH.z, 0, up ? out : 0)); b.group.scale.setScalar(mix(SIT, 1, mode === 'come' && up ? spring(out) : out));
      const vx = up && dt > 0 && mode === 'round' ? (q.x - lx) / dt : 0, vy = up && dt > 0 && mode === 'round' ? (q.y - ly) / dt : 0, to = !up || out < 0.4 ? 0.35 : mode === 'round' && Math.abs(vx) > 0.5 ? (vx > 0 ? 0 : Math.PI) : yaw[i] > 1.6 ? Math.PI : 0; yaw[i] += (to - yaw[i]) * (1 - Math.exp(-dt * 5)); b.group.rotation.y = yaw[i] + (up && mode === 'round' ? 0.1 : 0);
      const tilt = Math.max(-0.2, Math.min(0.2, vy * 0.055)); roll[i] += (tilt - roll[i]) * (1 - Math.exp(-dt * 6)); b.group.rotation.z = roll[i] * Math.cos(yaw[i]) * Math.sign(Math.cos(yaw[i]) || 1) + (up ? 0 : 0.025 * Math.sin(f.time * 1.1 + i * 2)); b.pose(f.time, up ? (mode === 'round' ? 1 : 0.45 * out) : 0, mode === 'round' ? (q.t / RIDE.round) * d.beats : f.time * 0.6);
      if (up && mode === 'round' && (owed += dt * 24) > 1) { owed = 0; const back = vx > 0 ? -1 : 1; spark(q.x + back * (0.9 + 0.4 * Math.random()), q.y - 0.4 + 0.5 * Math.random(), -0.4 + 0.8 * Math.random(), back * 0.4, 0.25 - 0.5 * Math.random()); }
    }); lx = q.x; ly = q.y;
    for (let i = 0; i < MANY; i++) { if (A[i] <= 0) continue; A[i] = Math.max(0, A[i] - dt * 0.75); for (let k = 0; k < 3; k++) P[i * 3 + k] += V[i * 3 + k] * dt; V[i * 3 + 1] -= dt * 0.35; } g.attributes.position.needsUpdate = g.attributes.aA.needsUpdate = true;
    const joy = ease(h.gift / 1.6); rest.pose(f.time, h.gift ? clamp01(h.gift / 1.8) : 0); way.update(h.gift > 0 ? ease(h.gift * 1.2) : 0, h.push);
    // His own: it pops up over his head as soon as it is his.
    mine += dt; if (mine < 1 && q.last >= 0) own.set(DREAMS[q.last]); own.pose(f.hx, f.hy, st.face, clamp01((mine - 0.4) * 1.6) * clamp01((6 - mine) * 2) * (q.on ? 0 : 1), f.time);
    const glow = 0.95 + 0.05 * Math.sin(f.time * 2.3); [6.5, 11.5].forEach((x, i) => lamps.set(i, x, 7.0, -1.7, (1.9 + 1.0 * joy) * glow, LAMP)); lamps.set(2, 16.2, 3.4, -2.2, 0.8 + 0.6 * joy, LAMP); lamps.set(3, BELL.x, 1.5, -0.2, (mode === 'none' && !h.gift ? 0.55 + 0.25 * Math.sin(f.time * 3.2) : 0.2) + 0.7 * Math.exp(-q.rang * 3), GOLD); lamps.set(4, q.x, q.y + 0.9, 1.0, busy ? 0.45 * (q.up >= 0 ? grown[q.up] : 0) : 0, GOLD); lamps.set(5, WINDOWS.x[1], 5.2, -3.4, 1.1, MOON);
  }, { reset, onEvent(e) { if (e.type === 'gift') mine = 0; if (e.type === 'ring') for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2; spark(BELL.x + Math.cos(a) * 0.4, 1.1, -0.9 + Math.sin(a) * 0.3, Math.cos(a) * 1.5, 1.0 + Math.random(), Math.sin(a)); } if (e.type === 'aboard') for (let i = 0; i < 10; i++) spark(e.x + (Math.random() - 0.5) * 1.8, e.y, 0.3, (Math.random() - 0.5) * 1.5, 0.6 + Math.random()); } });
}

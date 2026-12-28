/** The Sea Upstairs: Aunt Wakeful and everything she throws, the heap she comes to rest on, and what lives in the sea over her: fish on their backs, bubbles that rise in the pillars, small lights in the heather. */
import * as THREE from 'three';
import { U, rng } from '../art';
import { createAunt, cushion } from '../aunt';
import type { Extras, Frame } from '../contracts';
import { level } from '../level';
import { SEAS, UP } from '../levels/upstairs';
import type { State } from '../sim';
import { AUNT, falls, lies, pillowY, type Pillow } from '../sim-aunt';
import { clamp } from '../sim-base';
import { Build } from './ferry-kit';
import { ceil, ridgeStuff, topAt } from './upstairs-kit';

const smooth = (a: number, b: number, v: number) => THREE.MathUtils.smoothstep(v, a, b), LOOKS: [number, number][] = [[0xffffff, 0x6a9aff], [0xfff4fa, 0xff7ab0], [0xf6faff, 0x3ac8b8]], MOST = 10;
/** How a pillow gives: seconds since it was last touched, and how hard. */
interface Give { t: number; by: number; seen: number }

/** Points that move by themselves, all in one call. `body`: what the shader does with `aS` (four numbers of each). */
function motes(at: number[][], own: number[][], vertex: string, fragment: string, uniforms: Record<string, THREE.IUniform> = {}, add = true) {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(at.flat(), 3)); g.setAttribute('aS', new THREE.Float32BufferAttribute(own.flat(), 4));
  const m = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, uniforms: { uTime: U.uTime, ...uniforms }, vertexShader: `attribute vec4 aS; varying float vA; varying float vC; uniform float uTime; ${Object.keys(uniforms).map(k => `uniform ${k === 'uGlow' ? 'vec3' : 'float'} ${k};`).join(' ')} void main(){ vec3 q = position; float px = 0.1; ${vertex} vec4 mv = modelViewMatrix * vec4(q, 1.0); gl_Position = projectionMatrix * mv; gl_PointSize = px * 1300.0 / -mv.z; }`, fragmentShader: `varying float vA; varying float vC; void main(){ vec2 q = gl_PointCoord * 2.0 - 1.0; float r = length(q); ${fragment} }` })); m.frustumCulled = false; m.renderOrder = 5; return m;
}

export function createExtras(): Extras {
  const group = new THREE.Group(), r = rng(5), mat = ridgeStuff({ roughness: 0.7 }), aunt = createAunt(), M = new THREE.Matrix4(), P = new THREE.Vector3(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), E = new THREE.Euler(); group.add(aunt.group);

  // Her pillows: white, each with a coloured cord round its edge. Three kinds, one call each.
  const soft = LOOKS.map(([c, cord]) => { const b = new Build(); b.behind = true; cushion(b, c, 2.7, 1.78, 1.15, 0.14, cord, 20, true); const m = new THREE.InstancedMesh(b.geometry(), mat, MOST); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.count = 0; group.add(m); return m; });
  const gives = new WeakMap<Pillow, Give>(), ids = new WeakMap<Pillow, number>(); let made = 0;
  // The heap: all that she has ever thrown and nobody has picked up. It lies there from the beginning.
  const heap = new Build(); heap.behind = true; for (let i = 0; i < 17; i++) { const row = i < 8 ? 0 : i < 14 ? 1 : 2, n = [8, 6, 3][row], j = i - [0, 8, 14][row], x = (j - (n - 1) / 2) * [0.95, 0.9, 1][row] + (r() - 0.5) * 0.3, z = -1.9 - (j % 2) * 0.9 - row * 0.12 + (r() - 0.5) * 0.3, [c, cord] = LOOKS[Math.floor(r() * 3)]; heap.push(UP.heap.x + x, UP.heap.y + 0.42 + row * 0.42, z, (r() - 0.5) * 0.8, 1, -0.75 - r() * 0.6, (r() - 0.5) * 0.7); cushion(heap, i % 5 === 2 ? 0xffd4e6 : i % 5 === 4 ? 0xd0e0ff : c, 2.3, 1.6, 0.95, 0.1, cord, 12, i % 3 === 0); heap.pop(); }
  const heaped = heap.mesh(mat); group.add(heaped);

  // Feathers: a few always come down from her bed, a burst when a pillow lands.
  const FEATHERS = 110, card = new Build(); card.skin((u, v) => { const w = 0.085 * Math.sin(Math.min(1, v * 1.15 + 0.05) * Math.PI) * (u * 2 - 1); return [w, 0.34 * (v - 0.5), 0.07 * Math.sin(v * 3) + 1.6 * w * w]; }, 2, 5, 0xffffff, 0, 0.45);
  const down = new THREE.InstancedMesh(card.geometry(), mat, FEATHERS); down.frustumCulled = false; down.count = 0; group.add(down); interface Feather { x: number; y: number; z: number; vx: number; vy: number; t: number; end: number; k: number; s: number } const fly: Feather[] = [];
  const puff = (x: number, y: number, n: number, v: number) => { for (let i = 0; i < n; i++) { if (fly.length >= FEATHERS) fly.shift(); const a = Math.random() * Math.PI; fly.push({ x: x + Math.cos(a) * 0.9, y: y + Math.random() * 0.5, z: (Math.random() - 0.4) * 1.6, vx: Math.cos(a) * v * (0.5 + Math.random()), vy: Math.sin(a) * v * (0.5 + Math.random()), t: 0, end: 2.2 + Math.random() * 2, k: Math.random() * 9, s: 0.7 + Math.random() * 0.7 }); } };

  // Where one is about to come down, a column of pale light stands under it, so nobody has to look up.
  const beams = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).translate(0, 0.5, 0), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { uTime: U.uTime }, vertexShader: 'varying vec2 vQ; varying float vK; void main(){ vQ = uv; vK = instanceMatrix[2][2]; mat4 m = instanceMatrix; m[2] = vec4(0.0, 0.0, 1.0, 0.0); gl_Position = projectionMatrix * modelViewMatrix * m * vec4(position, 1.0); }', fragmentShader: 'varying vec2 vQ; varying float vK; uniform float uTime; void main(){ float e = 1.0 - abs(vQ.x * 2.0 - 1.0), a = smoothstep(0.0, 0.5, e) * (0.55 + 0.45 * smoothstep(0.35, 0.0, vQ.y)) * smoothstep(1.0, 0.7, vQ.y); float ring = smoothstep(0.12, 0.0, vQ.y) * 0.8; gl_FragColor = vec4(vec3(0.72, 0.84, 1.0) * (a * 0.17 + ring * e * 0.6) * vK, 1.0); }' }), 6); beams.frustumCulled = false; beams.count = 0; beams.renderOrder = 6; group.add(beams);

  // Fish that swim up there on their backs, in small companies that turn together.
  const SHOALS = SEAS.flatMap((w, i) => { const x = clamp(w.x + w.w / 2, 0, 240); return [[x - 3 + (i % 3) * 2, w.y + 1.0, -1.8, i], [x + 4, w.y + 2.0, -4.2, i + 0.5]]; }), PER = 9, f = new Build(); { f.skin((u, v) => { const a = u * Math.PI * 2, t = v * 2 - 1, R = 0.15 * Math.pow(Math.max(0, 1 - t * t), 0.6) * (1 - 0.35 * v); return [-t * 0.36, Math.sin(a) * R, Math.cos(a) * R * 0.5]; }, 10, 8, (_x, y, _z, c) => c.set(y > 0.02 ? 0xf8fbff : 0xff9a5a), 0, 0.42, true); f.cut(0xffb070, [[-0.3, 0], [-0.56, 0.17], [-0.5, 0], [-0.56, -0.17]], 0, 0, 0, 0.4); f.cut(0xffb070, [[0.08, -0.12], [-0.12, -0.13], [-0.14, -0.25]], 0, 0, 0, 0.4); f.ball(0x201040, 0.022, 0.24, 0.02, 0.055, 0, 0, 1, 6); }
  const fish = new THREE.InstancedMesh(f.geometry(), ridgeStuff({ roughness: 0.4 }), 40); fish.frustumCulled = false; fish.count = 0; group.add(fish);

  // Bubbles in the pillars, only while they stand; and in every pillar shafts of light.
  const pillars = level.waters.filter(w => w.wake !== undefined), rise: THREE.Points[] = [], uUp = pillars.map(() => ({ value: 0 })); pillars.forEach((w, i) => { const n = 90, at = Array.from({ length: n }, () => [w.x + 0.5 + r() * (w.w - 1), w.y, -1.9 + r() * 3.2]); rise.push(motes(at, at.map(() => [r(), 0.5 + r(), w.h + 0.4, r()]), `float k = fract(uTime * 0.23 * aS.y + aS.x); q.y += k * aS.z; q.x += 0.16 * sin(k * 17.0 + aS.w * 9.0); px = 0.09 + 0.13 * aS.w * aS.w; vA = uUp * smoothstep(0.0, 0.05, k) * smoothstep(1.0, 0.94, k); vC = aS.w;`, 'if (r > 1.0) discard; float rim = smoothstep(0.55, 0.92, r) * smoothstep(1.0, 0.94, r), dot1 = smoothstep(0.35, 0.0, length(q - vec2(-0.35, -0.4))); gl_FragColor = vec4(vec3(0.75, 0.9, 1.0) * (rim * 0.8 + dot1 + 0.06) * vA, 1.0);', { uUp: uUp[i] })); }); group.add(...rise);
  // Glow-worms, green, asleep and awake by turns.
  const worms: number[][] = [], own: number[][] = []; for (let x = -12; x < 244; x += 1.1 + r() * 2.6) { const y = topAt(x); if (y < -9) continue; worms.push([x, y + 0.25 + r() * 0.7, -1.7 - r() * 2.6]); own.push([r(), r(), r(), r()]); }
  group.add(motes(worms, own, 'q.x += 0.22 * sin(uTime * 0.5 + aS.y * 20.0); q.y += 0.12 * sin(uTime * 0.8 + aS.z * 20.0); px = 0.34; vA = pow(0.5 + 0.5 * sin(uTime * (0.5 + 0.5 * aS.x) + aS.w * 30.0), 3.0); vC = aS.x;', 'if (r > 1.0) discard; float g = pow(1.0 - r, 3.0); gl_FragColor = vec4((vec3(0.45, 1.0, 0.35) * g * 0.9 + vec3(0.9, 1.0, 0.7) * smoothstep(0.2, 0.0, r)) * vA, 1.0);'));

  let hang = level.start.y + 11, thrown = 0, last = 0, keen = 0, ear = 0, shed = 0, turned = 0, /** where he came down on one just now */ touched: [number, number] | null = null, from: [number, number] | null = null;
  const put = (m: THREE.InstancedMesh, i: number, x: number, y: number, z: number, sx: number, sy: number, sz: number, rx = 0, ry = 0, rz = 0) => m.setMatrixAt(i, M.compose(P.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz)), S.set(sx, sy, sz)));
  function draw(s: State, fr: Frame) {
    const a = s.noon!.aunt!, dt = Math.min(fr.dt, 0.05), t = fr.time;
    // Pillows. Each gives when he comes down on it, and rolls a little when it is pushed.
    const n = [0, 0, 0]; let shafts = 0; for (const p of a.p) {
      if (!ids.has(p)) ids.set(p, made++); const id = ids.get(p)!, look = p.kept ? 0 : id % 3, k = falls(s, p), y = pillowY(s, p); let g = gives.get(p); if (!g) gives.set(p, (g = { t: 9, by: 0, seen: k })); if (k >= 1 && g.seen < 1 && g.seen > -9) Object.assign(g, { t: 0, by: 1 }); g.seen = k; g.t += dt; if (touched && Math.abs(p.x - touched[0]) < 1.7 && Math.abs(p.y + AUNT.high - touched[1]) < 0.4) Object.assign(g, { t: 0, by: 0.8 });
      if (Math.abs(p.x - fr.hx) > 26) continue; const on = lies(s, p) && s.grounded && Math.abs(s.x - p.x) < AUNT.wide / 2 + 0.3 && Math.abs(s.y - p.y - AUNT.high) < 0.08, wob = g.by * Math.exp(-g.t * 5) * Math.cos(g.t * 21), sq = on ? 0.07 : 0, up = 1 - 0.3 * wob - sq, wide = 1 + 0.16 * wob + sq * 0.6, i = n[look]++; if (i >= MOST) continue;
      if (k < 1) { const born = smooth(0, 0.14, p.t), hangs = k < 0; put(soft[look], i, p.x, y + 0.93, -0.3, 0.4 + 0.6 * born, (0.4 + 0.6 * born) * (hangs ? 1 : 1.08), 0.4 + 0.6 * born, 0.25 * Math.sin(t * 5 + id), 0.2 * Math.sin(id), (hangs ? 0.12 * Math.sin(t * 17) : 0.5 * Math.sin(k * 2.6 + id))); if (shafts < 6) { const d = y - p.y, v = hangs ? smooth(0, 0.2, p.t) * (0.8 + 0.2 * Math.sin(t * 22)) : 1 - k * k; put(beams, shafts++, p.x, p.y + 0.02, -1.1, 2.3, d + 0.6, Math.max(0.001, v)); } }
      else put(soft[look], i, p.x, p.y + 0.8 * up, -0.62, wide, up * 0.95, wide, -0.13, 0.22 * Math.sin(id * 2.1), p.vx ? -Math.sign(p.vx) * 0.1 : 0.03 * Math.sin(id * 3.7));
    }
    touched = null; soft.forEach((m, i) => { m.count = Math.min(MOST, n[i]); m.visible = m.count > 0; m.instanceMatrix.needsUpdate = true; }); beams.count = shafts; beams.visible = shafts > 0; beams.instanceMatrix.needsUpdate = true; heaped.visible = Math.abs(fr.hx - UP.heap.x) < 34;

    // She. Her bed hangs from the sea; when the sea lies high she lets herself down on ropes of knotted sheets.
    const top = Math.min(ceil(a.x) + 0.05, a.y + 0.6), d = a.done; hang += (top - hang) * (1 - Math.exp(-3 * dt)); if (Math.abs(top - hang) > 12) hang = top; aunt.ropes.visible = !d && ceil(a.x) - hang > 0.5; if (a.n !== last) { if (a.n > last) thrown = 1; last = a.n; } thrown = Math.max(0, thrown - dt * 2.6); if (a.heard < 0.05) keen = 1; keen = Math.max(0, keen - dt * 0.55);
    let x = a.x, y = hang, z = -1.2, sleep = 0; if (d > 0) { from ??= [a.x, hang]; const q = smooth(0, AUNT.down, d); x = from[0] + (UP.heap.x - from[0]) * smooth(0, 0.7, q); y = from[1] + (UP.heap.y + 1.12 - from[1]) * smooth(0.15, 1, q) + 0.25 * Math.sin(Math.min(1, d / AUNT.down) * Math.PI); z = -1.2 - 1.2 * q; turned = smooth(0.05, 0.75, q); sleep = smooth(AUNT.sleeps - 0.6, AUNT.sleeps + 0.5, d); } else { from = null; turned = 0; }
    aunt.group.visible = Math.abs(x - fr.hx) < 26; aunt.group.position.set(x, y + (d > AUNT.down ? 0.05 * Math.exp(-(d - AUNT.down) * 3) * Math.sin((d - AUNT.down) * 16) : 0.06 * Math.sin(t * 0.9)), z); aunt.group.scale.setScalar(1.2); const way = Math.PI * (1 - turned), nx = a.ear - x, ny = s.y - y; ear = d ? 0 : Math.atan2(-ny, -nx * 1.0); let point = ear > 1.4 ? 1.4 : ear; if (nx > 0) point = Math.PI - ear > 1.4 ? 1.4 : Math.PI - ear;
    aunt.pose({ time: t, dt, turn: way, hears: d ? 0.2 : -(point - 0.5) * 0.9 * (nx > 0 ? 1 : -1) * 0.6, keen, throws: thrown * thrown, sleep, look: clamp((fr.hx - x) * (turned > 0.5 ? 1 : -1) / 5, -1, 1) });

    // Feathers.
    shed -= dt; if (shed < 0) { shed = d ? 1.1 : 0.42; if (aunt.group.visible && Math.abs(x - fr.hx) < 18) { fly.push({ x: x + (Math.random() - 0.5) * 4, y: y - (d ? 0 : 1.4), z: -1.2 + Math.random() * 1.6, vx: 0, vy: 0, t: 0, end: 7, k: Math.random() * 9, s: 0.7 + Math.random() * 0.5 }); if (fly.length > FEATHERS) fly.shift(); } }
    let m = 0; for (let i = fly.length - 1; i >= 0; i--) { const q = fly[i]; q.t += dt; if (q.t > q.end) { fly.splice(i, 1); continue; } const wag = Math.sin(q.t * 2.6 + q.k); q.vx += (wag * 0.9 + 0.35 - q.vx) * (1 - Math.exp(-3 * dt)); q.vy += (-0.95 - 0.5 * wag * wag - q.vy) * (1 - Math.exp(-3 * dt)); q.x += q.vx * dt; q.y += q.vy * dt; const e = q.s * smooth(0, 0.15, q.t) * (1 - smooth(q.end - 0.6, q.end, q.t)); put(down, m++, q.x, q.y, q.z, e, e, e, 1.1 + 0.4 * wag, q.k + q.t * 0.7, 1.2 + 0.8 * wag); } down.count = m; down.visible = m > 0; down.instanceMatrix.needsUpdate = true;

    // Fish: only the two or three companies that can be seen.
    let c = 0; for (const [X, Y, Z, k] of SHOALS) { if (Math.abs(X - fr.hx) > 21 || c + PER > 40) continue; for (let j = 0; j < PER; j++) { const w = t * 0.32 + k * 2.1 - (j * 0.13 + 0.05 * Math.sin(j * 5)), R = 3.6 + 0.5 * Math.sin(j * 2.3), dx = -Math.sin(w) * R, dz = Math.cos(w) * 1.4, head = Math.atan2(-dz, dx); put(fish, c++, X + Math.cos(w) * R, Y + 0.35 * Math.sin(j * 3.1 + t * 0.6), Z + Math.sin(w) * 1.4, 1, -1, 1, 0, head + 0.25 * Math.sin(t * 7 + j), 0); } }
    fish.count = c; fish.visible = c > 0; fish.instanceMatrix.needsUpdate = true; pillars.forEach((w, i) => { uUp[i].value = smooth(0, 0.7, s.glow[w.wake!]); rise[i].visible = uUp[i].value > 0; });
  }
  return {
    group, update: draw, reset() { fly.length = 0; from = null; hang = ceil(level.start.x); last = 0; thrown = keen = 0; },
    onEvent(e) {
      const x = e.x, y = e.y; if (e.type === 'pillow' && e.n === 1) puff(x, y + 0.4, 11, 2.6); if (e.type === 'push') puff(x, y + 0.6, 5, 2); if (e.type === 'puff') { puff(x, y - 0.3, 7, 1.8); touched = [x, y]; }
      if (e.type === 'aunt-sleeps') puff(UP.heap.x, UP.heap.y + 1, 24, 3.2);
    },
  };
}

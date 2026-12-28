/** Nana Fathom: what is far away. The place where the sun will be, mountains that stay where they are, the empty island behind him; and ahead, the rest of the harbour on its ropes, quay behind quay, with her at the end of it. */
import * as THREE from 'three';
import { U, noise, rng } from '../art';
import { F } from '../levels/fathom';
import { SEA } from '../sea';
import { BRICK, FLAME, PLANK, PLASTER, TILES, Kit } from './town-kit';
import { farHouse } from './town-kit-houses';
import { createNana } from '../nana';
import { createRopes, type Rope } from './fathom-ropes';
import { C } from './fathom-look';

const smooth = THREE.MathUtils.smoothstep, mix = THREE.MathUtils.lerp, col = (h: number) => { const c = new THREE.Color(h); return `vec3(${c.r.toFixed(3)}, ${c.g.toFixed(3)}, ${c.b.toFixed(3)})`; };
/** How far he has come, 0 to 1: with every quay it gets a little lighter. */
export const light = { k: 0 };

/** First light: a fan over the horizon, long thin clouds with a burning underside, and the glitter of it on the sea. It goes along with the camera. */
function firstLight() {
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uK: { value: 0 }, uTime: U.uTime, uGrain: SEA.uGrain, uSea: SEA.uSea }, vertexShader: 'varying vec2 q; void main(){ q = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `varying vec2 q; uniform float uK, uTime; uniform sampler2D uGrain; uniform vec4 uSea[11];
      void main(){ float dawn = uSea[10].x, r = length(q * vec2(0.62, 1.0)), up = max(q.y, 0.0), a = atan(q.x, up + 14.0); if (q.y < -1.0) discard;
        float disc = exp(-r / 26.0), wide = exp(-r / 95.0), ray = (0.5 + 0.5 * sin(a * 17.0 + 0.6)) * (0.5 + 0.5 * sin(a * 7.0 - 1.0 + uTime * 0.02)) * exp(-r / 120.0) * smoothstep(8.0, 40.0, r);
        vec3 c = ${col(0xff7a28)} * wide * (0.26 + 0.30 * uK) + ${col(0xffc860)} * disc * (0.42 + 0.36 * uK) + ${col(0xffb060)} * ray * (0.08 + 0.26 * uK);
        // Clouds, drawn out long; what is under them burns.
        float n = texture2D(uGrain, vec2(q.x * 0.0011 + uTime * 0.0006, q.y * 0.0105)).r * 0.65 + texture2D(uGrain, vec2(q.x * 0.0034 - uTime * 0.0004, q.y * 0.029)).g * 0.35, band = smoothstep(9.0, 26.0, q.y) * smoothstep(150.0, 60.0, q.y), cl = smoothstep(0.52, 0.66, n) * band, below = smoothstep(0.10, -0.02, texture2D(uGrain, vec2(q.x * 0.0011 + uTime * 0.0006, (q.y - 5.0) * 0.0105)).r - n + 0.03);
        vec3 body = mix(${col(0xf07a6a)}, ${col(0xffd8a0)}, below * (0.5 + 0.5 * exp(-r / 110.0))); float al = cl * (0.42 + 0.22 * uK) * (1.0 - 0.6 * dawn);
        gl_FragColor = vec4(c * (1.0 - 0.75 * dawn) * (1.0 - al * 0.4) + body * al, al); }`, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor });
  const o = new THREE.Mesh(new THREE.PlaneGeometry(760, 200).translate(0, 96, 0), m); o.frustumCulled = false; o.renderOrder = -9; return { mesh: o, set(k: number) { m.uniforms.uK.value = k; } };
}
/** Mountains in three rows, the nearest darkest, each pale at its foot; painted, so that no light of the night gets at them. */
function mountains() {
  const p: number[] = [], c: number[] = [], h: number[] = [], rows: [z: number, top: number, foot: number, high: number, wild: number, seed: number][] = [[-338, 0xe88a74, 0xffc078, 30, 0.012, 3], [-318, 0xc46a8a, 0xf8a070, 19, 0.019, 11], [-300, 0x7e58a4, 0xd8808a, 9.5, 0.03, 23]], A = new THREE.Color(), B = new THREE.Color();
  for (const [z, top, foot, high, wild, seed] of rows) { const y = (x: number) => { const n = noise(x * wild + seed, seed * 3.1), e = noise(x * wild * 3.1 + seed, 7.7); return Math.max(0, high * (Math.pow(n, 1.5) * 1.35 + 0.22 * Math.abs(e - 0.5) * 2 - 0.12)) + 0.4; }; A.set(top); B.set(foot);
    for (let x = -330; x < 330; x += 5) { const a = y(x), b = y(x + 5), sun = Math.exp(-(((x - 46) / 90) ** 2)); const v = (X: number, Y: number, H: number, e: number) => { p.push(X, Y, z); const q = B.clone().lerp(A, Math.min(1, (H / high) * 1.25 + 0.12)).multiplyScalar(1 + 0.25 * sun * e); c.push(q.r, q.g, q.b); h.push(e); }; v(x, -4, 0, 0); v(x + 5, -4, 0, 0); v(x + 5, b, b, 1); v(x, -4, 0, 0); v(x + 5, b, b, 1); v(x, a, a, 1); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setAttribute('aH', new THREE.Float32BufferAttribute(h, 1));
  const m = new THREE.ShaderMaterial({ uniforms: { uSea: SEA.uSea }, vertexShader: 'attribute vec3 color; attribute float aH; varying vec3 vC; varying float vH; varying float vY; void main(){ vC = color; vH = aH; vec4 w = modelMatrix * vec4(position, 1.0); vY = w.y; gl_Position = projectionMatrix * viewMatrix * w; }', fragmentShader: 'varying vec3 vC; varying float vH; varying float vY; uniform vec4 uSea[11]; void main(){ if (vY < uSea[0].x) discard; vec3 c = vC + vec3(0.30, 0.16, 0.05) * smoothstep(0.93, 1.0, vH); gl_FragColor = vec4(mix(c, mix(vec3(0.52, 0.70, 0.72), vec3(0.95, 0.80, 0.62), 1.0 - vH), uSea[10].x * 0.8), 1.0); }' }); const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = -8; return o;
}
/** The island in the middle of the board, where she used to sit. Nobody sits there now: a ring of wall with lamps, steps, and in the middle a round place, worn smooth. */
function emptySeat() { const k = new Kit(); k.turn(0x9a6a9a, [[13, -6], [12.4, 0.4], [11.6, 1.1], [9.8, 1.1], [9.6, 0]], 0, 0, 0, 24, BRICK); k.turn(0xf0c8a0, [[8.4, -2], [8, 1.2], [6.4, 1.6], [6, 3], [4.6, 3.3], [4.3, 4.6], [0.01, 4.2]], 0, 0, 0, 24, PLASTER); for (let i = 0; i < 9; i++) { const a = i * 0.698 + 0.3; k.ball(C.lamp, 0.42, Math.sin(a) * 11, 2, Math.cos(a) * 11, FLAME, 2.2, 1, 6); } for (const [x, z, h] of [[-9.6, 4, 2.2], [9.4, 3.4, 1.8], [-7.4, 7.6, 1.6]] as const) { k.box(C.walls[0], 1.8, h, 1.6, x, 1, z, PLASTER); k.turn(C.roofs[0], [[1.6, 0], [0.01, 1.4]], x, 1 + h, z, 4); } const m = k.build(false, false); m.matrixAutoUpdate = true; m.frustumCulled = false; return m; }

/** The harbour ahead of him, on its way: from the front of the picture to her. Where a quay is, seen from the camera, by how many quays it is ahead of him. Whoever hurries catches up with them, one after the other, and they slide out of the picture on the left. Nothing here is taller than her foot. */
const LINE = [[-49, -7], [-36, -10.5], [-23, -15.5], [-13.5, -21], [-4.5, -28], [3.6, -36], [11, -45], [17.6, -55], [23.5, -66]], WIDE = [6.5, 7, 7, 7.5, 7.5, 7], MANY = 10, SHOWN = 8;
const spot = (u: number): [x: number, z: number] => { const q = Math.min(LINE.length - 1.001, Math.max(0, u + 2)), i = Math.floor(q), k = q - i, at = (n: number) => LINE[Math.min(LINE.length - 1, Math.max(0, n))], e = (c: number) => { const [a, b, d, f] = [at(i - 1)[c], at(i)[c], at(i + 1)[c], at(i + 2)[c]]; return 0.5 * (2 * b + (d - a) * k + (2 * a - 5 * b + 4 * d - f) * k * k + (3 * b - a - 3 * d + f) * k * k * k); }; return [e(0), e(1)]; };
function convoy() {
  const group = new THREE.Group(), r = rng(71), one = (n: number) => { const k = new Kit(), w = WIDE[n]; k.box(C.quay, w, 2.6, 4.4, 0, -2.75, 0, BRICK); k.box(C.quayTop, w + 0.4, 0.3, 4.8, 0, -0.2, 0, PLANK); for (const s of [-1, 1]) k.turn(C.roofs[1], [[0.26, 0], [0.2, 0.42], [0.32, 0.56], [0.001, 0.72]], s * (w / 2 - 0.3), 0.1, 1.7, 7);
    const h = (x: number, W: number, H: number, wall: number, tile: number) => farHouse(k, x, 0.1, -0.4, W, H, 2.6, wall, tile, C.lamp, r, 0.85, 1.6);
    if (n === 0) { h(-1.4, 2.6, 1.9, C.walls[1], C.roofs[2]); h(1.4, 2.2, 1.5, C.walls[0], C.roofs[1]); } else if (n === 1) { h(-1.7, 2.5, 2, C.walls[1], C.roofs[3]); h(1.1, 2.6, 2.8, C.walls[0], C.roofs[0]); } else if (n === 2) { h(-1.6, 2.6, 1.7, C.walls[2], C.roofs[2]); k.box(0xc87a4a, 0.9, 0.8, 0.9, 1, 0.1, 0.2, PLANK); k.box(0xe0a050, 0.8, 0.7, 0.8, 1.9, 0.1, -0.2, PLANK); k.beam(0x5a3a5a, [0.6, 0.1, -1], [0.6, 4.4, -1], 0.09); k.beam(0xffb030, [0.6, 4.2, -1], [2.7, 3.4, -1], 0.06); } else if (n === 3) { h(0, 2.4, 2, C.walls[0], C.roofs[1]); h(-2.5, 1.9, 1.4, C.walls[1], C.roofs[2]); h(2.5, 1.9, 2.6, C.walls[2], C.roofs[0]); } else if (n === 4) { h(-1.4, 2.4, 2.6, C.walls[1], C.roofs[3]); k.turn(C.walls[0], [[1, 0], [0.9, 3.2]], 1.7, 0.1, -0.4, 9, PLASTER); k.turn(C.roofs[2], [[1.3, 0], [0.7, 0.9], [0.01, 2.6]], 1.7, 3.3, -0.4, 9, TILES); } else { h(0.6, 2.4, 1.7, C.walls[0], C.roofs[0]); h(-1.9, 2, 2.2, C.walls[2], C.roofs[1]); }
    k.beam(0x5a3a5a, [w / 2 - 0.9, 0.1, 1.5], [w / 2 - 0.9, 2.6, 1.5], 0.07); k.ball(C.lamp, 0.24, w / 2 - 0.9, 2.75, 1.5, FLAME, 2.2, 1.1, 7); const m = k.build(false, false); return [m.geometry, m.material as THREE.Material] as const; };
  const made = WIDE.map((_, n) => one(n)), quays = Array.from({ length: SHOWN }, () => { const m = new THREE.Mesh(made[0][0], made[0][1]); m.frustumCulled = false; group.add(m); return m; }), ropes = createRopes(2 * SHOWN); group.add(ropes.mesh);
  return { group, update(hx: number, camX: number, time: number, wide: number) {
    const gone = Math.max(0, hx) / (F.foot - 26) * (MANY + 1.6), first = Math.max(0, Math.ceil(gone - 2)), all: Rope[] = []; let last: number[] | null = null;
    quays.forEach((m, i) => { const n = first + i, u = n - gone; m.visible = n < MANY && u < 6.4; if (!m.visible) { last = null; return; } const [x, z] = spot(u), d = n % 6, w = WIDE[d], X = camX + x * wide, y = F.sea + 0.85 + 0.09 * Math.sin(time * 0.8 + n * 1.9); m.geometry = made[d][0]; m.position.set(X, y, z); m.rotation.set(0, 0.16, 0.018 * Math.sin(time * 0.6 + n * 2.3));
      // The rope to the next one, slack and dripping.
      if (last) for (const s of [0, 1]) all.push({ a: [last[0], last[1] + 0.45, last[2] - 0.6 + s * 1.7], b: [X - w / 2 + 0.3, y + 0.45, z + 0.9 + s * 1.2], sag: 0.7 + 0.12 * Math.sin(time + n), hum: 0, r: 0.1 }); last = [X + w / 2 - 0.3, y, z]; }); ropes.set(all);
  } };
}
/** Gulls. They sail in the wind of the morning, one behind the other, without moving their wings, and then they do. */
function gulls() {
  const N = 26, g = new THREE.InstancedBufferGeometry(), w: number[] = [], add = (...q: number[][]) => { for (const v of q) w.push(...v); }; for (const s of [-1, 1]) { const a = [0, 0, 0.16, 0], b = [0, 0, -0.16, 0], c = [s * 0.52, 0.1, -0.14, 1], d = [s * 0.52, 0.1, 0.1, 1], e = [s * 1.15, 0.02, -0.2, 2]; add(a, d, b, b, d, c, d, e, c); } add([0, 0.05, 0.34, 0], [0.07, 0, 0, 0], [-0.07, 0, 0, 0], [0, 0.02, -0.36, 0], [-0.08, 0, 0, 0], [0.08, 0, 0, 0]); g.setAttribute('position', new THREE.Float32BufferAttribute(w, 4)); const r = rng(8), at: number[] = []; for (let i = 0; i < N; i++) at.push(-50 + r() * 100, 9 + r() * 22, -28 - r() * 90, r()); g.setAttribute('aP', new THREE.InstancedBufferAttribute(new Float32Array(at), 4)); g.instanceCount = N;
  const m = new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { uTime: U.uTime, uCam: { value: 0 } }, vertexShader: `attribute vec4 position4; attribute vec4 aP; varying float vS; uniform float uTime, uCam; void main(){ vec4 q = vec4(position, 0.0); float part = abs(q.x) < 0.2 ? 0.0 : abs(q.x) < 0.8 ? 1.0 : 2.0, t = uTime * (0.8 + 0.4 * aP.w) + aP.w * 40.0, beat = smoothstep(0.35, 0.8, sin(t * 0.37)) * sin(t * 7.5); q.y += part * 0.14 * beat + part * 0.05; float s = 1.3 + 1.0 * aP.w, x = mod(aP.x - uTime * (0.5 + 0.5 * aP.w) - uCam * 0.4 + 60.0, 120.0) - 60.0; vS = part; vec3 P = vec3(uCam + x, aP.y + sin(t * 0.5) * 0.7, aP.z) + vec3(q.z * 0.9 + q.x * 0.45, q.y, q.x * 0.6) * s; gl_Position = projectionMatrix * viewMatrix * vec4(P, 1.0); }`.replace('attribute vec4 position4; ', ''), fragmentShader: `varying float vS; void main(){ gl_FragColor = vec4(mix(${col(0xfff4e4)}, ${col(0x7a6a9a)}, smoothstep(1.4, 2.0, vS)), 1.0); }` });
  const p3 = new Float32Array((w.length / 4) * 3); for (let i = 0; i < w.length / 4; i++) p3.set([w[i * 4], w[i * 4 + 1], w[i * 4 + 2]], i * 3); g.setAttribute('position', new THREE.BufferAttribute(p3, 3)); const o = new THREE.Mesh(g, m); o.frustumCulled = false; return { mesh: o, set(x: number) { m.uniforms.uCam.value = x; } };
}
/** Where she is while he is still on his way: at the end of the rope, always at the right of the picture, and nearer with every quay. Behind the last houses she goes ahead of him, out of the picture; and there, where she then stands, the real one takes her place (nana-shell.ts, from `X` minus 38 on). */
const X = F.shell, THERE = { x: X + 13, z: -13.2 };
export function nanaPlace(hx: number, camX: number, camZ: number, half: number) {
  const on = Math.min(1, Math.max(0, hx) / (F.wall + 6)), go = smooth(hx, F.wall + 14, X - 37), z = mix(mix(-92, -66, on), THERE.z, go), dz = camZ - z, x = camX + Math.min(0.52, half) * 0.5 * dz; return { x: mix(x, THERE.x, go), y: 0, z, s: mix(mix(0.34, 0.47, on), 1, go) };
}
export function buildFar(group: THREE.Group) {
  const sun = firstLight(), hills = mountains(), seat = emptySeat(), line = convoy(), birds = gulls(), nana = createNana(true, false); nana.group.traverse(o => { o.castShadow = o.receiveShadow = false; o.frustumCulled = false; }); group.add(sun.mesh, hills, seat, line.group, birds.mesh, nana.group);
  return { update(hx: number, camera: THREE.PerspectiveCamera, time: number, dt: number) {
    const x = camera.position.x, half = Math.tan((camera.fov * Math.PI) / 360) * camera.aspect; light.k += (smooth(hx, 0, F.foot) - light.k) * 0.03; sun.set(light.k); birds.set(x);
    const n = nanaPlace(hx, x, camera.position.z, half); nana.group.visible = hx <= X - 38; if (nana.group.visible) { nana.group.position.set(n.x, n.y, n.z); nana.group.scale.setScalar(n.s); nana.update({ time, dt, walk: 1, smile: 0.4, worry: 0.8 }); }
    sun.mesh.position.set(x + Math.min(0.42, half * 0.55) * 292, -2, -292); hills.position.x = x; seat.position.set(x - Math.min(74, half * 200), F.sea, -232); line.group.visible = hx < X - 30; if (line.group.visible) line.update(hx, x, time, Math.min(1, 0.45 + half));
  } };
}

/** How World 3 ends, once she has lit her lamp by herself (docs/world3/plan.md 9). The sea is morning now and lies down round her. The camera goes back until all of her is in the picture. The half of the harbour wall that she had been dragging behind her comes home against the other half, she blows the first note of the lullaby, the ferry far out answers, and the church. Then the edge of the sun, and nobody is holding it. He sits between her two eyes.
 * `createShell` (nana-shell.ts) hands `ending` on to main.ts, which gives it the camera and shows its lines; it can be skipped after three seconds. Everything goes by the seconds since her lamp came on, which the rule counts (`shell.done`), so sounds, picture and rule cannot come apart. */
import * as THREE from 'three';
import { U, rng } from './art';
import type { Extras } from './contracts';
import { SHELL } from './sim-shell';
import { C } from './worlds/fathom-look';
import { BRICK, FLAME, Kit, METAL, PLANK, PLASTER, TILES } from './worlds/town-kit';
import { farHouse } from './worlds/town-kit-houses';
import { glassFloat, pot } from './worlds/town-kit-things';

/** Seconds since her lamp: the camera is hers from here on; the wall is home; the church rings; the sun; the camera goes to him; the end. */
export const END = { from: SHELL.win + 5.2, bump: 11.6, ferry: SHELL.horn + 1.15, church: SHELL.horn + 2.3, sun: SHELL.horn + 1.6, near: SHELL.horn + 3.9, over: SHELL.horn + 12 };
const smooth = THREE.MathUtils.smoothstep, mix = THREE.MathUtils.lerp, v = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), ease = (q: number) => q * q * q * (q * (q * 6 - 15) + 10), clamp01 = (q: number) => Math.min(1, Math.max(0, q));
/** Where the two halves meet, from the left side of her shell, and how far back; how long the half is that comes home, and how far it has to come. */
const JOIN = 60, Z = -33, LONG = 33, WAY = 35;

/** A piece of harbour wall from a to b, with a step in its broken end (`tooth`: 1 sticks out in the middle, -1 is open there), and what stands on it. */
function wall(k: Kit, a: number, b: number, broken: 'a' | 'b') {
  const y0 = -7, top = 1.5, w = b - a, e = broken === 'b' ? b : a, d = broken === 'b' ? 1 : -1; k.box(C.quay, w, top - y0, 4.4, (a + b) / 2, y0, 0, BRICK); k.box(C.quayTop, w + 0.2, 0.32, 4.9, (a + b) / 2, top, 0, PLANK);
  // The break runs up in blocks: what juts out on one side is missing on the other.
  for (let i = 0; i < 5; i++) { const y = y0 + 1.7 * i, out = (i + (d > 0 ? 0 : 1)) % 2 ? 1.1 : 0; if (out) k.box(i % 2 ? 0x9a88b8 : 0x7e6c9e, out + 0.02, 1.68, 4.3, e + (d * out) / 2, y, 0, BRICK); }
  for (let x = a + 1.6; x < b - 1; x += 4.2) { k.turn(C.roofs[1], [[0.3, 0], [0.24, 0.48], [0.38, 0.62], [0.001, 0.8]], x, top + 0.32, 1.8, 9, METAL); }
}
function homecoming(X: number) {
  const mover = new THREE.Group(), r = rng(31), a = new Kit(), b = new Kit(), top = 1.82; const lamp = (k: Kit, x: number) => { k.beam(0x3a4a7a, [x, top, 1.4], [x, top + 2.3, 1.4], 0.07, 0.05, 6, METAL); k.ball(C.lamp, 0.27, x, top + 2.5, 1.4, FLAME, 2.0, 1.15, 9); };
  // The half that comes: houses, somebody's pots, and the church, whose bell has not known all night where it was.
  wall(a, -LONG, 0, 'b'); for (const [x, w, h, q, t] of [[-29.5, 3.6, 3.2, 1, 0], [-25.6, 3.2, 4.6, 0, 2], [-21.9, 3.4, 2.8, 2, 3], [-9.0, 3.4, 3.9, 1, 1], [-5.0, 3.1, 2.7, 0, 0]]) farHouse(a, x, top, -0.7, w, h, 2.8, C.walls[q], C.roofs[t], C.lamp, r, 0.9, 1.2);
  { const x = -15.6; a.box(C.walls[0], 5.2, 3.6, 3, x - 1.2, top, -0.7, PLASTER); a.cut(C.roofs[0], [[x - 4.1, top + 3.5], [x + 1.8, top + 3.5], [x + 1.2, top + 5.6], [x - 3.5, top + 5.6]], 1.0, 3.4, TILES); a.box(C.walls[1], 2.5, 6.4, 2.5, x + 2.2, top, -0.4, PLASTER); for (const s of [-1, 1]) a.box(C.walls[1], 0.42, 2.0, 2.5, x + 2.2 + s * 1.04, top + 6.4, -0.4, PLASTER); a.box(C.tower, 3.0, 0.26, 3.0, x + 2.2, top + 8.4, -0.4, PLASTER); a.turn(C.roofs[2], [[1.95, 0], [1.25, 0.8], [0.5, 2.6], [0.02, 4.0]], x + 2.2, top + 8.6, -0.4, 4, TILES); a.ball(0xffc860, 0.24, x + 2.2, top + 12.7, -0.4, METAL, 0.3); a.turn(0x8a3a3a, [[0.5, 0], [0.42, 1.3], [0.001, 1.75]], x - 1.6, top, 0.85, 12, PLANK); for (const q of [-3.1, -0.1]) a.win(x + q, top + 1.2, 0.82, 0.6, 1.3, C.lamp, 1.3, 3); }
  for (const x of [-32.2, -12.0, -1.6]) lamp(a, x); pot(a, -6.9, top, 1.2, 1.2, r, C.roofs[3]); pot(a, -23.6, top, 1.2, 1.1, r, C.roofs[2]);
  // Their ropes: slack now, one end still in the water.
  a.rope(C.rope, [[-LONG + 0.8, top + 0.5, 1.8], [-LONG - 1.4, 0.4, 2.0], [-LONG - 3.4, -1.0, 2.2], [-LONG - 6, -1.8, 2.4]], 0.11, 12, 6);
  // The half that stayed: a red light at its end, and one house whose people have kept a lamp on.
  wall(b, 0, 70, 'a'); b.turn(C.roofs[0], [[1.5, 0], [1.35, 0.7], [1.1, 0.9], [0.85, 4.6], [1.2, 4.8], [1.2, 5.0]], 5.2, top, -0.2, 18, PLASTER); b.turn(C.tower, [[1.0, 1.9], [0.93, 3.2]], 5.2, top, -0.2, 18, PLASTER); b.ball(0xff6a4a, 0.62, 5.2, top + 5.5, -0.2, FLAME, 2.0, 1.1, 12); b.turn(C.roofs[0], [[0.95, 0], [0.4, 0.55], [0.02, 0.9]], 5.2, top + 6.0, -0.2, 14, TILES);
  for (const [x, w, h, q, t] of [[12, 3.8, 3.4, 1, 2], [16.4, 3.4, 5.0, 0, 0], [20.4, 3.6, 3.0, 2, 1], [25, 3.4, 4.2, 0, 3], [30, 3.6, 3.1, 1, 0], [35, 3.4, 4.6, 0, 2]]) farHouse(b, x, top, -0.7, w, h, 2.8, C.walls[q], C.roofs[t], C.lamp, r, 0.7, 1.2); lamp(b, 1.6); lamp(b, 9); for (const [x, q] of [[-4, 0.4], [3, 0.3], [9.5, 0.45]]) glassFloat(b, x, -1.35, 4.2, q, [0xff6a4a, 0xffc048, 0x3ad0b0][Math.floor(q * 10) % 3]);
  const ma = a.build(false, true, true), mb = b.build(false, true, true); mover.add(ma); mover.position.set(X + JOIN - WAY, 0, Z); const still = new THREE.Group(); still.add(mb); still.position.set(X + JOIN + 0.12, 0, Z);
  // The bell in the church: it hangs from its own middle.
  const bk = new Kit(); bk.turn(0xffc050, [[0.02, 0], [0.28, -0.1], [0.4, -0.7], [0.66, -1.1], [0.62, -1.16]], 0, 0, 0, 14, METAL, 0.25); bk.ball(0x8a5a2a, 0.15, 0, -1.22, 0, METAL); const bell = bk.build(false, false, true); bell.matrixAutoUpdate = true; bell.position.set(-13.4, top + 8.25, -0.4); mover.add(bell); return { mover, still, bell };
}
/** The ferry, far out, small, all her lamps on, on her way in: she knows now where the harbour is. */
function ferry() {
  const k = new Kit(), g = new THREE.Group(); k.cut(0x1a4a5a, [[-7, 1.4], [-5.6, -1.6], [6, -1.6], [7.4, 1.6]], 1.4, 2.8); k.box(C.tower, 12.6, 1.5, 2.4, 0.2, 1.4, 0); k.box(C.tower, 9.4, 1.3, 2.0, -0.2, 2.9, 0); k.box(0xc02a3a, 13.4, 0.18, 2.8, 0.2, 1.35, 0); k.box(0xc02a3a, 10, 0.16, 2.4, -0.2, 2.86, 0); for (let i = 0; i < 11; i++) k.box(C.lamp, 0.6, 0.62, 0.05, -5.4 + i * 1.12, 1.85, 1.22, FLAME, 2.2); for (let i = 0; i < 8; i++) k.box(C.lamp, 0.55, 0.55, 0.05, -4.2 + i * 1.12, 3.25, 1.02, FLAME, 2.2); for (const x of [-1.7, 1.6]) { k.turn(0xee3a2a, [[0.62, 0], [0.55, 3]], x, 4.1, 0, 12); k.turn(0x2a1a3a, [[0.56, 0], [0.6, 0.6]], x, 6.7, 0, 12); }
  const m = k.build(false, false, true); g.add(m); return g;
}
/** Soft round clouds that grow, rise and are gone: steam from her horn, spray where the wall comes home. */
function puffs(n: number) {
  const g = new THREE.PlaneGeometry(1, 1), at = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4), k = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); g.setAttribute('aP', at); g.setAttribute('aQ', k);
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: 'attribute vec4 aP, aQ; varying vec2 u; varying vec4 q; void main(){ u = position.xy * 2.0; q = aQ; vec4 c = viewMatrix * vec4(aP.xyz, 1.0); c.xy += position.xy * aP.w; gl_Position = projectionMatrix * c; }', fragmentShader: 'varying vec2 u; varying vec4 q; void main(){ float r = length(u), a = smoothstep(1.0, 0.15, r) * q.w; if (a < 0.004) discard; gl_FragColor = vec4(q.rgb * (0.86 + 0.22 * smoothstep(-0.7, 0.8, u.y - u.x * 0.3)), a); }' });
  const o = new THREE.InstancedMesh(g, m, n); o.frustumCulled = false; o.renderOrder = 8; const I = new THREE.Matrix4(); for (let i = 0; i < n; i++) o.setMatrixAt(i, I); return { o, set(i: number, x: number, y: number, z: number, s: number, a: number, c: THREE.Color) { at.setXYZW(i, x, y, z, s); k.setXYZW(i, c.r, c.g, c.b, a); }, done() { at.needsUpdate = k.needsUpdate = true; } };
}
/** The sun: a disc that comes up out of the sea behind her, warm air round it, and the road it lays over the water. It goes along with the camera, as what is so far away does. */
function sunrise() {
  const u = { uUp: { value: 0 }, uWarm: { value: 0 }, /** 1 on an upright screen: a smaller sun that stands a little higher, so that it does not drown whoever sits in front of it */ uTall: { value: 0 }, uTime: U.uTime }, vert = 'varying vec2 q; void main(){ q = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(900, 260).translate(0, 130, 0), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: u, vertexShader: vert, fragmentShader: `varying vec2 q; uniform float uUp, uWarm, uTall; void main(){ float R = mix(17.0, 10.0, uTall); vec2 h = q - vec2(0.0, 3.0), p = h - vec2(0.0, mix(-21.0, mix(15.0, 34.0, uTall), uUp)); float r = length(p), w = length(h * vec2(0.36, 1.0)), a = fwidth(r), disc = smoothstep(R + a, R - a, r), near = exp(-max(0.0, r - R) / (R * 0.94)) * (1.0 - 0.5 * uTall);
        // Rose far out, orange, gold round the disc.
        vec3 c = mix(vec3(0.95, 0.26, 0.20), vec3(1.0, 0.46, 0.12), exp(-w / 34.0)); c = mix(c, vec3(1.25, 0.66, 0.20), near * (0.4 + 0.5 * uUp)); c = mix(c, vec3(2.3, 1.55, 0.62), disc); float al = uWarm * (0.80 * exp(-w / 80.0) + 0.55 * exp(-max(0.0, h.y) / 34.0)); al = max(al, max(disc, near * uUp * 0.85)); gl_FragColor = vec4(c, clamp(al, 0.0, 1.0)); }` }));
  const road = new THREE.Mesh(new THREE.PlaneGeometry(90, 330, 1, 1).rotateX(-Math.PI / 2).translate(0, 0, 165), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: u, vertexShader: 'varying vec3 w; varying vec2 q; void main(){ q = position.xz; w = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: `varying vec3 w; varying vec2 q; uniform float uUp, uWarm, uTime; void main(){ float wide = mix(12.0, 26.0, smoothstep(0.0, 330.0, q.y)), side = exp(-pow(q.x / wide, 2.0)), n = sin(w.z * 0.55 + sin(w.x * 0.35 + uTime * 0.7) * 1.6 - uTime * 1.1) * 0.5 + sin(w.z * 1.27 - uTime * 0.8 + sin(w.x * 0.8 - uTime * 0.4)) * 0.5; float a = side * smoothstep(0.05, 0.75, n) * smoothstep(0.0, 0.5, uUp) * smoothstep(330.0, 210.0, q.y); gl_FragColor = vec4(vec3(1.0, 0.66, 0.30) * a * 0.62, 1.0); }` }));
  sky.renderOrder = -7; road.renderOrder = 4; sky.frustumCulled = road.frustumCulled = false; return { sky, road, u, set(up: number, warm: number) { u.uUp.value = up; u.uWarm.value = warm; sky.visible = warm > 0.003; road.visible = up > 0.01; } };
}

export interface Homecoming { group: THREE.Group; /** once a frame: `t` the seconds since her lamp came on, 0 before; `sea` how high it lies */ update(t: number, dt: number, sea: number, tall: boolean): void; ending: NonNullable<Extras['ending']>; reset(): void }
/** `X`: the left side of her shell. `lamp`: where her lamp is. `him`: where he sits. */
export function createHomecoming(X: number, lamp: THREE.Vector3, him: { x: number; y: number }): Homecoming {
  const group = new THREE.Group(), h = homecoming(X), boat = ferry(), sun = sunrise(), P = puffs(44), white = new THREE.Color(0xfff2e2), spray = new THREE.Color(0xe8fffa); group.add(h.mover, h.still, boat, sun.sky, sun.road, P.o); group.visible = false;
  let now = 0; const cam = v(), to = v(), from = v(), look0 = v(), q0 = new THREE.Quaternion(), q1 = new THREE.Quaternion(), dir = v(), M = new THREE.Matrix4(), UP = v(0, 1, 0); let live = false, sunX = 0, haze: [number, number] | null = null; const clear = () => { const fog = (group.parent?.parent as THREE.Scene | null)?.fog as THREE.Fog | undefined; if (fog && haze) [fog.near, fog.far] = haze; haze = null; };
  const update: Homecoming['update'] = (t, _dt, sea) => {
    now = t; group.visible = t > 0; if (t <= 0) return; const go = clamp01((t - (END.bump - 5.4)) / 5.4), hit = t - END.bump, knock = hit > 0 ? Math.exp(-hit * 2.6) * Math.sin(hit * 11) : 0;
    // It comes slowly, gathers way, and is there: one bump, and both halves nod.
    h.mover.position.set(X + JOIN - WAY * (1 - Math.pow(go, 1.7)) - 0.25 * Math.max(0, knock), sea + 1.2 > 6 ? -3 : 0.12 * Math.sin(t * 1.3) * (1 - go) + 0.10 * knock, Z); h.mover.rotation.z = 0.010 * Math.sin(t * 1.1) * (1 - go) + 0.014 * knock; h.still.position.y = 0.07 * knock;
    const ring = t - END.church; h.bell.rotation.z = ring > 0 ? 0.62 * Math.sin(ring * 4.4) * Math.exp(-ring * 0.18) : 0.5 * knock;
    boat.position.set(X + 118 - 24 * clamp01((t - END.from) / 16), -0.1 + 0.12 * Math.sin(t), -118); boat.scale.setScalar(1.5);
    sun.set(ease(clamp01((t - END.sun) / 9)), smooth(t, SHELL.win + 1.5, END.sun + 2)); 
    // Steam: from her horn under the lamp, and twice from the ferry.
    let i = 0; const puff = (at: number, n: number, x: number, y: number, z: number, dx: number, size: number, life: number, every: number, up = 1.6) => { for (let j = 0; j < n; j++, i++) { const a = t - at - j * every; if (a < 0 || a > life) { P.set(i, 0, -99, 0, 0, 0, white); continue; } const q = a / life, s = Math.sqrt(q); P.set(i, x + dx * s * (1 + 0.1 * j) + Math.sin(j * 2.4) * size * 0.25 * q, y + up * a * (1 - 0.35 * q) + Math.cos(j * 1.7) * size * 0.12, z + Math.sin(j * 1.3) * 0.6, size * (0.25 + 0.95 * s), 0.72 * (1 - q) * smooth(a, 0, 0.12), white); } };
    puff(SHELL.horn, 14, X + 13 + lamp.x + 1.2, lamp.y + 1.3, -13.2 + 1.4, 6.5, 3.4, 3.4, 0.09); const bx = boat.position.x; puff(END.ferry, 5, bx + 2.4, 10.8, -118, 2, 4.4, 3, 0.1); puff(END.ferry + 0.5, 5, bx - 2.5, 10.8, -118, 2, 4.4, 3, 0.1);
    for (let j = 0; j < 20; j++, i++) { const a = hit - (j % 4) * 0.05, life = 1.3; if (a < 0 || a > life) { P.set(i, 0, -99, 0, 0, 0, spray); continue; } const q = a / life, w = (j / 19 - 0.5) * 2; P.set(i, X + JOIN + 0.5 + w * (1.2 + 3.4 * a), sea + (5.4 - 2.6 * Math.abs(w)) * a - 4.6 * a * a, Z + 2.6 + (j % 3) * 0.4, 1.0 + 1.3 * q, 0.75 * (1 - q), spray); } P.done();
  };
  const ending: Homecoming['ending'] = {
    lines: [[0, ''], [1.0, 'All night she had looked for the sea.'], [5.0, 'It was behind her, and it only wanted to come home.'], [10.2, 'Now it lies down round her, and it fits.'], [14.2, '']],
    start() { live = true; },
    update(_dt, time, camera) {
      const t = Math.max(now, END.from), tall = camera.aspect < 1, k = Math.tan((camera.fov * Math.PI) / 360); if (live) { live = false; from.copy(camera.position); q0.copy(camera.quaternion); look0.copy(from).add(camera.getWorldDirection(dir).multiplyScalar(from.z)); }
      // Back, until all of her is there and the place where the wall will be whole; then to him.
      const wide = tall ? 46 : 74, back = Math.min(tall ? 118 : 96, Math.max(50 / (2 * k), wide / (2 * k * camera.aspect))), a = ease(clamp01((t - END.from) / 4.2)), b = ease(clamp01((t - END.near) / 5)), cx = X + (tall ? 25 : 31 + 6 * clamp01(camera.aspect - 1.3));
      cam.set(cx + 2.5 * Math.sin((t - END.from) * 0.16), 12, back - 8).lerp(dir.set(him.x - (tall ? 1.6 : 3.4), him.y + 1.9, tall ? 43 : 17), b); to.set(cx, 17, -8).lerp(dir.set(him.x + (tall ? 0.5 : 0.9), him.y + 2.3, 0), b);
      // So far back the haze of the night would lie between us and her.
      const fog = (group.parent?.parent as THREE.Scene | null)?.fog as THREE.Fog | undefined; if (fog) { haze ??= [fog.near, fog.far]; const q = Math.max(a, 0); fog.near = mix(haze[0], 190, q); fog.far = mix(haze[1], 700, q); } if (tall) to.y = mix(to.y, 19, 1 - b); cam.x += 0.12 * Math.sin(time * 0.4) * b;
      M.lookAt(cam, to, UP); q1.setFromRotationMatrix(M); camera.position.lerpVectors(from, cam, a); camera.quaternion.copy(q0).slerp(q1, a); camera.updateMatrixWorld();
      return t >= END.over;
    },
  };
  // The sun stands where the morning has been waiting all level long, and that is always a little to the right.
  sun.sky.onBeforeRender = (_r, _s, camera) => { const c = camera as THREE.PerspectiveCamera, half = Math.tan((c.fov * Math.PI) / 360) * c.aspect; sun.u.uTall.value = c.aspect < 1 ? 1 : 0; const z = c.position.z, far = z + 345, b = clamp01((now - END.near) / 5); sunX = c.position.x + mix(Math.min(0.42, half * 0.55) * 340, ((him.x + 0.75 - c.position.x) / z) * far, ease(b)); sun.sky.position.set(sunX, c.position.y - 3, -345); sun.sky.updateMatrixWorld(); sun.sky.modelViewMatrix.multiplyMatrices(c.matrixWorldInverse, sun.sky.matrixWorld); };
  sun.road.onBeforeRender = (_r, _s, c) => { sun.road.position.set(c.position.x + (sunX - c.position.x) * 0.5, -0.9, -330); sun.road.rotation.y = 0; sun.road.updateMatrixWorld(); sun.road.modelViewMatrix.multiplyMatrices(c.matrixWorldInverse, sun.road.matrixWorld); };
  return { group, update, ending, reset() { clear(); group.visible = false; now = 0; live = false; } };
}

/** The Shadow House: the small chairs, the paper folk who come to clap, the lamps round the stage, the scraps on their strings, and the way out. Nothing here changes a rule. */
import * as THREE from 'three';
import { damp } from '../actors-kit';
import { halo, rng } from '../art';
import type { Frame } from '../contracts';
import { CREATURES } from '../house-creatures';
import { DOOR, SCREEN, findsOf, type HouseState, type Hung } from '../sim-house';
import { Bag, C, GILT, GX, GY, LIT, OAK, PAPERS, TAU, U, V, at, atticMat, box, crescent, cutout, cyl, h1, slab, star, strut } from './house-shadow-kit';

const { sin, cos, PI, abs, max, min } = Math, smooth = THREE.MathUtils.smoothstep, M = new THREE.Matrix4(), P = new THREE.Vector3(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), E = new THREE.Euler();
const put = (o: THREE.InstancedMesh, i: number, x: number, y: number, z: number, rx: number, ry: number, rz: number, sx: number, sy = sx, sz = sx) => { M.compose(P.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz, 'YXZ')), S.set(sx, sy, sz)); o.setMatrixAt(i, M); };
/** One geometry out of what `f` puts into a bag. */
const one = (f: (s: ReturnType<Bag['at']>) => void) => { const b = new Bag(400), g = new THREE.Group(); f(b.at(0)); b.build(new THREE.MeshBasicMaterial(), g, false); const m = g.children[0] as THREE.Mesh; (m.material as THREE.Material).dispose(); return m.geometry; };

/** Three rows of four and four with an aisle between them, all looking at the cloth. */
export const SEATS = Array.from({ length: 24 }, (_, i) => { const row = Math.floor(i / 8), k = i % 8; return { x: (k < 4 ? 1.3 + k * 1.3 : 8.8 + (k - 4) * 1.3) + (row - 1) * 0.16 * (k < 4 ? -1 : 1) + (h1(i * 3) - 0.5) * 0.12, z: -2.3 - row * 1.32 + (h1(i * 7) - 0.5) * 0.14, ry: (h1(i * 11) - 0.5) * 0.34, s: 1.18 + 0.14 * h1(i * 5) }; });
const SEAT = 0.45;
/** Where the seven gladdest come down to dance, behind the line on which he walks. */
const DANCE = [[6.3, -1.35], [8.3, -1.15], [4.95, -1.2], [2.75, -1.25], [10.1, -1.3], [12.3, -1.15], [7.35, -1.6]];

export function createCrowd() {
  const group = new THREE.Group(), N = SEATS.length, WHITE = C(0xffffff), mat = atticMat({ side: THREE.DoubleSide });
  const chairG = one(s => {
    slab(s, 0, SEAT - 0.03, 0, 0.5, 0.06, 0.46, WHITE, GX, 0, 0.02); for (const x of [-0.2, 0.2]) { strut(s, V(x, 0, -0.19), V(x * 0.95, SEAT - 0.05, -0.17), 0.045, 0.045, WHITE); strut(s, V(x * 1.08, 0, 0.25), V(x, SEAT, 0.2), 0.05, 0.045, WHITE); strut(s, V(x, SEAT, 0.2), V(x * 1.06, 0.66, 0.27), 0.05, 0.04, WHITE); } strut(s, V(-0.2, 0.17, 0.2), V(0.2, 0.17, 0.2), 0.03, 0.03, WHITE);
    s.add(cutout([[[-0.25, 0.5], [0.25, 0.5], [0.25, 0.63], [0.17, 0.69], [0.08, 0.67], [0, 0.72], [-0.08, 0.67], [-0.17, 0.69], [-0.25, 0.63]]], [star(0.065).map(([x, y]) => [x, y + 0.59] as [number, number])], 0.035), WHITE, at(0, 0, 0.28, 1, 0.14), { sway: GX }); s.add(box(0.4, 0.05, 0.03), WHITE, at(0, 0.45, 0.225, 1, 0.14), { sway: GX });
  });
  const chairs = new THREE.InstancedMesh(chairG, mat, N); chairs.castShadow = true; SEATS.forEach((q, i) => { put(chairs, i, q.x, 0, q.z, 0, q.ry, 0, q.s); chairs.setColorAt(i, [C(0xb0703c), C(0x2f6f74), C(0x8a5030), C(0x5c3a5e), C(0xa8643a)][Math.floor(h1(i * 2.7) * 5)]); }); group.add(chairs);
  // The chairs' own shadows, which swing round as he goes by: every corner is thrown onto the floor on the line from his flame.
  const cover = new THREE.ShaderMaterial({ uniforms: { uFlame: LIT.uFlame }, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendEquation: THREE.MinEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
    vertexShader: 'uniform vec3 uFlame; varying vec3 q; void main(){ vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.0); vec3 l = uFlame; float y = 0.03, h = l.y - w.y; vec4 s = vec4((l.y - y) * (w.xyz - l) + l * h, h); s.y = y * h; q = s.xyz / max(0.0001, h); if (h < 0.0) s.w = h; gl_Position = projectionMatrix * viewMatrix * s; }',
    fragmentShader: 'uniform vec3 uFlame; varying vec3 q; void main(){ if (q.z < -6.2 || q.x < -5.9 || q.x > 19.9) discard; float d = length(q - uFlame); gl_FragColor = vec4(vec3(0.034, 0.018, 0.050) + vec3(0.5, 0.4, 0.6) * pow(clamp(d / 12.0, 0.0, 1.0), 3.0), 1.0); }' });
  const shade = new THREE.InstancedMesh(chairG, cover, N); shade.instanceMatrix = chairs.instanceMatrix; shade.frustumCulled = false; shade.renderOrder = 1; group.add(shade);

  // The paper folk: torn cards with a face on one side, and two loose hands each.
  const cardG = one(s => { const r = rng(9), out: [number, number][] = [[-0.17, 0], [-0.06, 0.04], [0.05, 0], [0.17, 0.02], [0.21, 0.16], [0.2, 0.34], [0.14, 0.47], [0.05, 0.52], [-0.04, 0.49], [-0.13, 0.5], [-0.2, 0.36], [-0.22, 0.17]].map(([x, y]) => [x + (r() - 0.5) * 0.03, y + (r() - 0.5) * 0.03]); s.add(cutout([out], [], 0.045), WHITE); const ink = C(0x2a1838); for (const x of [-0.075, 0.075]) s.add(new THREE.CircleGeometry(0.032, 10), ink, at(x, 0.33, 0.03)); s.add(cutout([[...Array.from({ length: 9 }, (_, i) => { const a = PI + (i / 8) * PI; return [cos(a) * 0.055, sin(a) * 0.05 + 0.26] as [number, number]; })]], [], 0.01), ink, at(0, 0, 0.025)); });
  const handG = one(s => s.add(cutout([[[-0.05, 0], [0.05, 0], [0.09, 0.09], [0.03, 0.15], [-0.05, 0.14], [-0.08, 0.06]]], [], 0.03), WHITE));
  const folk = new THREE.InstancedMesh(cardG, mat, N), hands = new THREE.InstancedMesh(handG, mat, N * 2); folk.frustumCulled = hands.frustumCulled = false; for (let i = 0; i < N; i++) { const c = PAPERS[[4, 2, 5, 7, 4, 0, 6][Math.floor(h1(i * 4.3 + 1) * 7)]]; folk.setColorAt(i, c); hands.setColorAt(i * 2, c); hands.setColorAt(i * 2 + 1, c); } folk.castShadow = true; group.add(folk, hands);
  /** Seconds since each set off for its seat, below 0 while it waits; in the order in which seats fill, best places first. */
  const since = new Float32Array(N), order = SEATS.map((q, i) => ({ i, d: abs(q.x - 7) * 0.7 + (q.z + 5) * 0.35 + h1(i) * 2 })).sort((a, b) => a.d - b.d).map(q => q.i), rank = order.reduce((a, i, n) => ((a[i] = n), a), new Int32Array(N)); let glad = 0, face = 0, sat = 0;

  // Scraps thrown for joy.
  const uJoy = { value: 99 }, throwN = 150, bits = new THREE.InstancedBufferGeometry(), flat = new THREE.PlaneGeometry(0.15, 0.1); bits.index = flat.index; bits.setAttribute('position', flat.attributes.position); { const a = new Float32Array(throwN * 4), c = new Float32Array(throwN * 3); for (let i = 0; i < throwN; i++) { a.set([h1(i * 3.1), h1(i * 5.7), h1(i * 7.9), h1(i * 11.3)], i * 4); const q = PAPERS[i % 8]; c.set([q.r, q.g, q.b], i * 3); } bits.setAttribute('aR', new THREE.InstancedBufferAttribute(a, 4)); bits.setAttribute('aC', new THREE.InstancedBufferAttribute(c, 3)); bits.instanceCount = throwN; }
  const rain = new THREE.Mesh(bits, new THREE.ShaderMaterial({ uniforms: { uJoy }, side: THREE.DoubleSide, vertexShader: `attribute vec4 aR; attribute vec3 aC; varying vec3 c; uniform float uJoy; void main(){ float t = uJoy - aR.w * 1.6, a = t * (3.0 + 5.0 * aR.x) + aR.y * 6.3, b = t * (2.0 + 4.0 * aR.z); vec3 p = position; p.yz = mat2(cos(a), sin(a), -sin(a), cos(a)) * p.yz; p.xz = mat2(cos(b), sin(b), -sin(b), cos(b)) * p.xz;
    float y = 11.0 - t * (1.7 + 1.1 * aR.z); vec3 q = vec3(aR.x * 14.0 + 0.45 * sin(t * 2.0 + aR.y * 6.3), max(0.05 + aR.w * 0.02, y), mix(-6.0, 0.9, aR.y)); if (y < 0.05) p = vec3(position.x, 0.0, position.y); c = aC * (0.62 + 0.5 * abs(cos(a))); if (t < 0.0) p *= 0.0; gl_Position = projectionMatrix * viewMatrix * vec4(p + q, 1.0); }`, fragmentShader: 'varying vec3 c; void main(){ gl_FragColor = vec4(c, 1.0); }' })); rain.frustumCulled = false; rain.visible = false; group.add(rain);

  return { group,
    /** `awake`: seconds since the creature last woke, or -1. */
    update(h: HouseState, f: Frame, turn: number) {
      const q = h.shadow!, dt = f.dt, t = f.time, done = h.gift > 0; glad = damp(glad, q.awake >= 0 && (!done || h.gift < 6) ? 1 : done ? 0.25 : 0, 5, dt); face = damp(face, done && h.gift > 0.5 ? 1 : 0, 3, dt); sat = Math.round((N * q.found) / findsOf(turn));
      if (done) { uJoy.value += dt; rain.visible = true; }
      for (let i = 0; i < N; i++) {
        const seat = SEATS[i], n = rank[i]; since[i] = n < sat ? (since[i] < -1 ? -0.25 - 0.06 * (n % 12) : since[i] + dt) : -2; const k = min(1, max(0, since[i] / 0.85)); if (since[i] <= 0) { put(folk, i, 0, -50, 0, 0, 0, 0, 0.001); put(hands, i * 2, 0, -50, 0, 0, 0, 0, 0.001); put(hands, i * 2 + 1, 0, -50, 0, 0, 0, 0, 0.001); continue; }
        // Out of the nearest box in a high bow, a landing, and then no sitting still.
        const e = k * k * (3 - 2 * k), down = done && n < DANCE.length ? smooth(h.gift, 1.1 + n * 0.16, 1.7 + n * 0.16) : 0, side = seat.x < 7 ? -1.9 : 15, sx = side + (seat.x - side) * e, sz = -1.6 + (seat.z + 1.6) * e, x = sx + ((DANCE[n]?.[0] ?? sx) - sx) * down, z = sz + ((DANCE[n]?.[1] ?? sz) - sz) * down, beat = t * (9 + h1(i) * 2.5) + i, jig = glad * abs(sin(beat * 0.5)) * 0.16, y = SEAT * (1 - down) + sin(down * PI) * 0.9 + jig * (1 + 0.8 * down) + sin(k * PI) * 2.4, look = seat.ry + PI;
        const toHim = Math.atan2(U.uHero.value.x - x, U.uHero.value.z + 1.4 - z), yaw = look + face * (toHim - look), lean = 0.07 * sin(t * 1.7 + i) + glad * 0.09 * sin(beat * 0.5) + (1 - e) * TAU * 1.5 * (seat.x < 7 ? -1 : 1), sq = 1 + 0.06 * glad * sin(beat), size = 1.28 + 0.34 * h1(i * 13);
        put(folk, i, x, y, z, 0, yaw, lean, size, size * sq); const up = max(glad, 0.12), gap = 0.07 + 0.19 * abs(sin(beat)) * up + 0.16 * (1 - up), hy = y + size * (0.2 + 0.3 * up), c = cos(yaw), s = sin(yaw), fr = 0.1; for (const d of [-1, 1]) put(hands, i * 2 + (d > 0 ? 1 : 0), x + (d * gap * c + s * fr) * size, hy, z + (-d * gap * s + c * fr) * size, 0, yaw, d * (0.5 - up * 0.2), size * 0.95 * max(0.001, e * e));
      }
      folk.instanceMatrix.needsUpdate = hands.instanceMatrix.needsUpdate = true; folk.visible = hands.visible = sat > 0;
    },
    gift() { uJoy.value = 0; }, reset() { since.fill(-2); glad = face = 0; uJoy.value = 99; rain.visible = false; } };
}

/** Small lamps round the frame. They light up from both feet towards the crown the nearer the shadows come together. */
export function createLamps(finds: number) {
  const group = new THREE.Group(), pos: [number, number, number][] = [], ord: number[] = [], X0 = SCREEN.x0 - 0.88, X1 = SCREEN.x1 + 0.88, Y = SCREEN.y1 + 1.08; for (const q of [-1, 1]) { const x = q < 0 ? X0 - 0.16 : X1 + 0.16; for (let i = 0; i < 10; i++) { pos.push([x, 1.62 + i * 0.75, -6.42]); ord.push((i + 0.5) / 20); } for (let i = 0; i < 10; i++) { pos.push([(q < 0 ? X0 : X1) - q * (0.15 + i * 0.62), Y, -6.3]); ord.push((i + 10.5) / 20); } }
  const g = new THREE.SphereGeometry(0.075, 10, 8), uWarm = { value: 0 }, uT = U.uTime; g.setAttribute('aO', new THREE.InstancedBufferAttribute(new Float32Array(ord), 1)); const bulbs = new THREE.InstancedMesh(g, new THREE.ShaderMaterial({ uniforms: { uWarm, uT }, vertexShader: 'attribute float aO; varying float o; varying vec3 n; void main(){ o = aO; n = normal; gl_Position = projectionMatrix * viewMatrix * instanceMatrix * vec4(position, 1.0); }', fragmentShader: 'varying float o; varying vec3 n; uniform float uWarm, uT; void main(){ float k = smoothstep(o - 0.03, o + 0.03, uWarm) * (0.92 + 0.08 * sin(uT * 7.0 + o * 40.0)); gl_FragColor = vec4(mix(vec3(0.20, 0.11, 0.10) * (0.6 + 0.5 * n.y), vec3(3.1, 1.75, 0.62) * (0.7 + 0.3 * n.z), k), 1.0); }' }), pos.length); pos.forEach((p, i) => bulbs.setMatrixAt(i, M.makeTranslation(...p))); group.add(bulbs);
  // The lantern in the crescent on the crown: a third brighter with each find.
  const crown = new THREE.Mesh(new THREE.SphereGeometry(0.24, 16, 12), new THREE.MeshBasicMaterial({ color: 0x50301c })), glow = halo(0xffb050, 2.2, 0); crown.position.set(7, SCREEN.y1 + 0.72, -6.05); glow.position.set(7, SCREEN.y1 + 0.72, -5.8); group.add(crown, glow); const off = C(0x50301c), on = new THREE.Color(3, 1.65, 0.6); let lit = 0;
  return { group, update(found: number, warm: number, dt: number) { uWarm.value = damp(uWarm.value, warm, 5, dt); lit = damp(lit, found / finds, 2.5, dt); (crown.material as THREE.MeshBasicMaterial).color.copy(off).lerp(on, lit); glow.material.opacity = 0.5 * lit; }, reset() { uWarm.value = lit = 0; } };
}

/** The scraps of the creature on their strings, each under its own small wheel. They hang exactly where the rules say; only while the creature plays are they drawn up out of its way. */
export function createScraps(turn: number) {
  const group = new THREE.Group(), { parts } = CREATURES[turn], n = parts.length, mat = atticMat({ side: THREE.DoubleSide, roughness: 0.95 }), RAIL = 10.05, tops = parts.map(q => { let x = 0, y = -9; for (const r of q.rings) for (const v of r) if (v[1] > y) [x, y] = v; return [x / q.m, y / q.m]; }), tint = [0, 1, 2, 3, 5];
  const cut = parts.map((q, i) => { const k = 1 / q.m, small = (r: [number, number][]) => r.map(([x, y]) => [x * k, y * k] as [number, number]), m = new THREE.Mesh(one(s => { const c = PAPERS[tint[i]], rim = c.clone().lerp(C(0xfff4dc), 0.72); s.add(cutout(q.rings.map(small), q.holes.map(small), 0.035), (_x, _y, z, o) => o.copy(z > 0.017 || z < -0.017 ? c : rim)); s.add(new THREE.TorusGeometry(0.035, 0.013, 5, 10), GILT[0], at(tops[i][0], tops[i][1] + 0.015, 0), { k: -0.7 }); }), mat); group.add(m); return m; });
  const strings = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.013, 0.013, 1, 5).translate(0, 0.5, 0), new THREE.MeshBasicMaterial({ color: 0x8a5a48 }), n), wheels = new THREE.InstancedMesh(one(s => { s.add(cyl(0.11, 0.11, 0.05, 14), GILT[1], at(0, 0, 0, 1, PI / 2), { k: -0.7 }); s.add(cyl(0.035, 0.035, 0.09, 8), OAK[3], at(0, 0, 0, 1, PI / 2)); s.add(cutout([star(0.075, 4, 0.5)], [], 0.06), OAK[3]); s.add(box(0.05, 0.3, 0.07), OAK[2], at(0, 0.18, 0)); }), mat, n); strings.frustumCulled = wheels.frustumCulled = false; group.add(strings, wheels);
  const rails = new THREE.Mesh(one(s => { for (const q of parts) s.add(cyl(0.035, 0.035, 14.6, 8), OAK[2], at(7, RAIL + 0.32, SCREEN.z / q.m, 1, 0, 0, PI / 2), { sway: GX }); }), mat); group.add(rails); let lift = 0;
  return { group, update(hung: Hung[], whole: number, awake: number, done: boolean, f: Frame) {
    lift = awake >= 0 ? (done ? smooth(awake, 0.1, 1.1) * 9 : smooth(awake, 0, 0.6) * (1 - smooth(awake, SCREEN.awake - SCREEN.hang * 0.9, SCREEN.awake)) * 5.4) : damp(lift, 0, 20, f.dt);
    hung.forEach((h, i) => { const m = cut[i], sway = (1 - whole) * 0.1 * sin(f.time * 0.8 + i * 2); m.position.set(h.x, h.y + lift, h.z); m.rotation.y = sway + (awake >= 0 ? lift * 0.5 * sin(f.time * 2 + i) * 0.2 : 0); m.visible = h.y + lift < 11.5; const y = h.y + lift + tops[i][1]; put(strings, i, h.x + tops[i][0], y, h.z, 0, 0, 0, 1, max(0.001, RAIL - y), 1); put(wheels, i, h.x + tops[i][0] - 0.1, RAIL, h.z, 0, 0, 0, 1); }); strings.instanceMatrix.needsUpdate = wheels.instanceMatrix.needsUpdate = true;
  }, reset() { lift = 0; } };
}

/** The way out: a painted stage flat with two small doors in it. They stand open once the house has given its gift, and open under his hand before that. */
export function createDoor() {
  const group = new THREE.Group(), mat = atticMat({ side: THREE.DoubleSide }), arch = (w: number, h: number, n = 12): [number, number][] => [[-w, 0], [w, 0], ...Array.from({ length: n + 1 }, (_, i) => { const a = (i / n) * PI; return [cos(a) * w, h + sin(a) * w] as [number, number]; })], half = (q: number): [number, number][] => [[0, 0], [q * 0.53, 0], ...Array.from({ length: 7 }, (_, i) => { const a = (i / 6) * PI * 0.5; return [q * (0.53 - 0.53 * (1 - cos(a))), 1.3 + sin(a) * 0.53] as [number, number]; })];
  const flat = new THREE.Mesh(one(s => {
    const edge: [number, number][] = [[-0.98, 0], [0.98, 0], [1.0, 1.9], [0.86, 2.14], [0.62, 2.16], [0.5, 2.44], [0.2, 2.5], [0, 2.78], [-0.2, 2.5], [-0.5, 2.44], [-0.62, 2.16], [-0.86, 2.14], [-1.0, 1.9]]; s.add(cutout([edge], [arch(0.56, 1.3)], 0.08), C(0x2c7f86), null, { sway: GY }); s.add(cutout([edge.map(([x, y]) => [x * 1.05, y * 1.025] as [number, number])], [], 0.03), PAPERS[2], at(0, 0, -0.07)); s.add(cutout([arch(0.7, 1.3, 16)], [arch(0.56, 1.3)], 0.13), GILT[0], at(0, 0, 0.03), { k: -0.6 });
    for (const [x, y, r] of [[-0.8, 1.72, 0.09], [0.8, 1.5, 0.07], [-0.8, 0.5, 0.07], [0.82, 0.7, 0.1], [-0.78, 1.1, 0.06]]) s.add(cutout([star(r)], [], 0.03), PAPERS[4], at(x, y, 0.05)); s.add(cutout([crescent(0.2)], [], 0.05), PAPERS[2], at(0, 2.3, 0.06, 1, 0, 0, 0.5)); strut(s, V(-0.7, 1.7, -0.05), V(-0.7, 0.04, -0.75), 0.07, 0.06, OAK[2]); strut(s, V(0.7, 1.7, -0.05), V(0.7, 0.04, -0.75), 0.07, 0.06, OAK[2]); s.add(box(1.24, 0.07, 0.42), OAK[2], at(0, 0.02, 0.14));
  }), mat); flat.castShadow = true;
  const light = new THREE.MeshBasicMaterial({ color: 0x27356e }), hole = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(arch(0.56, 1.3).map(([x, y]) => new THREE.Vector2(x, y)))), light), glow = halo(0xffb060, 3.4, 0); hole.position.z = -0.045; glow.position.set(0, 1, 0.3);
  const leaves = [-1, 1].map(q => { const m = new THREE.Mesh(one(s => { s.add(cutout([half(q).map(([x, y]) => [x - q * 0.53, y] as [number, number])], [], 0.045), C(0xb8433f), null, { sway: GY }); s.add(cutout([[[-0.13, 0], [0.13, 0], [0.13, 0.42], [-0.13, 0.42]]], [], 0.02), C(0xd8674f), at(-q * 0.27, 0.22, 0.03)); s.add(cutout([[[-0.13, 0], [0.13, 0], [0.13, 0.5], [-0.13, 0.5]]], [], 0.02), C(0xd8674f), at(-q * 0.27, 0.82, 0.03)); s.add(new THREE.SphereGeometry(0.035, 8, 6), GILT[0], at(-q * 0.46, 0.74, 0.05), { k: -0.7 }); }), mat); m.position.set(q * 0.53, 0, 0.02); return m; });
  group.add(flat, hole, glow, ...leaves); group.position.set(0.12, 0, -1.0); group.rotation.y = 0.5; const shut = C(0x27356e), open = new THREE.Color(1.25, 0.80, 0.34); let k = 0, ajar = 0;
  return { group, update(h: HouseState, dt: number) { k = damp(k, h.gift ? 1 : 0, 1.8, dt); ajar = damp(ajar, max(k, min(1, h.push / DOOR.shy)), 7, dt); light.color.copy(shut).lerp(open, k); glow.material.opacity = 0.3 * k; leaves[0].rotation.y = -1.9 * ajar - 0.07; leaves[1].rotation.y = 1.9 * ajar + 0.07; }, reset() { k = ajar = 0; } };
}

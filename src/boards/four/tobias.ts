/** Tall Tobias, asleep behind the leaf with his hat over his face, so that nobody takes him for anything but a hill. In the end he lifts it, and there is the morning. */
import * as THREE from 'three';
import type { Bench } from '../../board/def';
import { rng } from '../../art';
import { sheet } from '../../worlds/tall-kit';
import { B, C, Kit, SLOT, V, X, Z, ball, box, clamp, fbm, lerp, limb, mat, smoothstep, st, tri, turn, type ColFn } from './kit';
import { cup } from './places';
import { daisy, tuft } from './land';

const skin: ColFn = (x, y, z, o) => { o.set(0xd98a5e).lerp(C(0xf6bd90), clamp(fbm(x * 1.7 + 3, y * 1.7 + z) * 1.4 - 0.1, 0, 1)); };
const rosy = (k: number): ColFn => (x, y, z, o) => { skin(x, y, z, o); o.lerp(C(0xe2523c), k); };
/** His middle, on the board. */
const AT = V(X(8.0), -0.1, Z(-3.55));
export class Tobias {
  readonly group = new THREE.Group(); private head = new THREE.Group(); private hat = new THREE.Group(); private lids: THREE.Mesh[] = []; private right = new THREE.Group(); private left = new THREE.Group(); private fingers = new THREE.Group(); private cup = new THREE.Group(); private from = V(0, 0, 0); private to = V(0, 0, 0);
  constructor({ put, solid }: Pick<Bench, 'put' | 'solid'>, start: THREE.Vector3) {
    const part = (into: THREE.Object3D, name: string, f: (k: Kit) => void, big = true) => { const k = new Kit(); k.free(); k.slot = st('K'); k.glowSlot = SLOT.hat; f(k); return put(k, solid, into, name, big); }, g = this.group; g.position.copy(AT); g.add(this.head, this.right, this.left);
    // shoulders in a checked shirt, braces, and grass that has grown up them
    part(g, 'tobias', k => { const R = rng(9), shirt: ColFn = (x, y, z, o) => { const a = Math.floor(x * 3.4 + 40) & 1, d = Math.floor((z - y) * 3.0 + 40) & 1; o.set(a && d ? 0xf4e4c4 : a || d ? 0xd8705a : 0xb83426); }; k.add(new THREE.SphereGeometry(1, 120, 40, 0, 6.2832, 0, 1.6).scale(5.1, 1.75, 1.9), shirt, mat(0, -0.75, -0.7)); for (const e of [-1, 1]) { limb(k, [V(e * 1.7, 0.6, -2.0), V(e * 2.0, 0.93, -0.6), V(e * 2.1, 0.5, 0.75), V(e * 2.1, -0.6, 1.2)], 0.2, 0.2, 12, 6, 0x3f5a34, 0); for (let i = 0; i < 6; i++) tuft(k, e * (3.0 + R() * 1.7), 0.35 - R() * 0.6, -0.4 + R() * 1.0, 4, 0.8, 0.16, [0x2e7b2c, 0xb8dd4a], R, 0.3); } daisy(k, 3.4, 1.35, 0.1, 0.32, 0xffffff, 12); daisy(k, -3.7, 1.2, 0.0, 0.28, 0xffc93a, 12); });
    // the head lies back, so that he looks up at whoever is looking down
    this.head.position.set(0, 0.95, 0.1); this.head.rotation.x = -0.62; part(this.head, 'face', k => {
      ball(k, skin, 1.42, 0, 0, 0, 1.08, 4); for (const e of [-1, 1]) { ball(k, rosy(0.25), 0.36, e * 1.40, -0.06, -0.1, 1.3, 2); ball(k, rosy(0.42), 0.42, e * 0.72, -0.36, 1.0, 0.8, 2); ball(k, 0xfffaf0, 0.30, e * 0.50, 0.30, 1.16, 1.05, 3); ball(k, 0x3f8a5a, 0.165, e * 0.47, 0.30, 1.36, 1.05, 2); ball(k, 0x1a1218, 0.09, e * 0.46, 0.30, 1.455, 1.05, 2); ball(k, 0xffffff, 0.03, e * 0.46 + 0.05, 0.36, 1.53, 1, 1); for (let i = 0; i < 7; i++) { const u = i / 6 - 0.5; limb(k, [V(e * (0.5 + u * 0.55), 0.68 - u * u * 0.3, 1.16), V(e * (0.58 + u * 0.75), 0.86 - u * u * 0.4, 1.24)], 0.085, 0.04, 2, 5, 0xf0e6d0, 0); } }
      ball(k, rosy(0.5), 0.36, 0, -0.10, 1.44, 0.92, 3); ball(k, rosy(0.4), 0.2, -0.24, -0.20, 1.34, 0.85, 2); ball(k, rosy(0.4), 0.2, 0.24, -0.20, 1.34, 0.85, 2);
      // a white beard, combed by nobody, with a nest in it
      const beard: ColFn = (x, y, z, o) => { o.set(0xd8cdb4).lerp(C(0xfffcf0), clamp(0.5 + 0.5 * Math.sin(x * 9 + fbm(x * 2, y * 2) * 9), 0, 1)); void z; }; for (let i = 0; i < 26; i++) { const u = i / 25, a = lerp(-1.5, 1.5, u), l = 1.0 + 0.5 * Math.cos(a) + 0.2 * Math.sin(i * 2.7); limb(k, [V(Math.sin(a) * 1.18, -0.30 - 0.32 * Math.cos(a), 0.12 + 0.92 * Math.cos(a)), V(Math.sin(a) * 1.28, -0.62 - 0.52 * Math.cos(a), 0.24 + 1.12 * Math.cos(a)), V(Math.sin(a) * 1.12, -0.62 - l, 0.3 + 1.0 * Math.cos(a)), V(Math.sin(a + 0.15) * 0.86, -0.9 - l, 0.42 + 0.85 * Math.cos(a))], 0.23, 0.05, 9, 5, beard, 0); } for (const e of [-1, 1]) limb(k, [V(e * 0.05, -0.42, 1.42), V(e * 0.42, -0.46, 1.46), V(e * 0.82, -0.36, 1.22), V(e * 1.06, -0.14, 0.98)], 0.17, 0.04, 9, 6, beard, 0);
      k.add(new THREE.TorusGeometry(0.17, 0.07, 6, 14).rotateX(1.1), 0x9a6a3a, mat(0.46, -1.02, 1.42)); for (const [x, y] of [[0.40, -1.0], [0.51, -1.01], [0.46, -0.94]]) ball(k, 0x9fdce0, 0.06, x, y, 1.45, 1.2, 1);
      for (const e of [-1, 1]) for (let i = 0; i < 6; i++) limb(k, [V(e * 1.15, 0.62 - i * 0.12, 0.3 - i * 0.12), V(e * (1.42 + 0.05 * i), 0.48 - i * 0.16, 0.36 - i * 0.12), V(e * (1.5 + 0.03 * i), 0.18 - i * 0.16, 0.42 - i * 0.12)], 0.12, 0.03, 4, 5, beard, 0);
    });
    for (const e of [-1, 1]) { const o = part(this.head, 'lid', k => k.add(new THREE.SphereGeometry(0.345, 20, 10, 0, 6.2832, 0, Math.PI * 0.56).scale(1, 1.05, 1), rosy(0.12)), false); o.position.set(e * 0.50, 0.30, 1.16); this.lids.push(o); }
    // the hat: straw, a red band, and a hundred years of moss, flowers and one small tree
    this.head.add(this.hat); part(this.hat, 'hat', k => {
      const R = rng(21), straw: ColFn = (x, y, z, o) => { const d = Math.hypot(x, z), a = Math.atan2(z, x); o.set(0xb8862e).lerp(C(0xf6d684), 0.5 + 0.5 * Math.sin(d * 26 + Math.sin(a * 30) * 1.2)); const m = fbm(x * 1.1 + 9, z * 1.1); if (y < 0.7) o.lerp(C(0x7fa83a), smoothstep(m, 0.50, 0.62) * 0.9); };
      sheet(k, 64, 9, (u, v) => { const a = u * Math.PI * 2, d = 1.0 + v * 1.62, w = 0.16 * Math.sin(a * 3 + 1) * v * v + 0.10 * Math.sin(a * 5) * v; return [Math.cos(a) * d * 1.12, -0.12 * v + 0.28 * v * v + w, Math.sin(a) * d * 0.98]; }, (_u, _v, o, p) => straw(p.x, p.y, p.z, o)); turn(k, straw, [[1.16, -0.03], [1.12, 0.3], [1.02, 0.86], [0.86, 1.08], [0.5, 1.16], [0.2, 1.08], [0.001, 1.04]], 0, 0, 0, 36); turn(k, 0xc8362c, [[1.17, 0.05], [1.14, 0.34], [1.10, 0.34]], 0, 0, 0, 36); for (let i = 0; i < 60; i++) { const a = (i / 60) * 6.283, d = 2.62; limb(k, [V(Math.cos(a) * d * 1.12, 0.16 + 0.16 * Math.sin(a * 3 + 1), Math.sin(a) * d * 0.98), V(Math.cos(a + 0.04) * (d + 0.16 + 0.1 * R()) * 1.12, 0.12 + 0.2 * R(), Math.sin(a + 0.04) * (d + 0.14) * 0.98)], 0.022, 0.008, 1, 3, 0xe8c468, 0.01); }
      const on = (a: number, d: number) => V(Math.cos(a) * d * 1.12, 0.10 + 0.05 * d, Math.sin(a) * d * 0.98); for (let i = 0; i < 16; i++) { const p = on(R() * 6.283, 1.45 + R() * 1.0); tuft(k, p.x, p.y, p.z, 4, 0.5, 0.10, i % 2 ? [0x2e7b2c, 0xb8dd4a] : [0x267048, 0x8fd060], R, 0.16); } for (let i = 0; i < 7; i++) { const p = on(i * 0.9 + 0.5, 1.8 + 0.5 * R()); k.add(new THREE.SphereGeometry(0.001, 3, 2), 0, mat(0, 0, 0)); const q = 0.16 + 0.06 * R(); for (let j = 0; j < 10; j++) { const a = j * 0.628; tri(k, V(p.x, p.y + 0.36, p.z), V(p.x + Math.cos(a) * q, p.y + 0.42, p.z + Math.sin(a) * q), V(p.x + Math.cos(a + 0.5) * q, p.y + 0.42, p.z + Math.sin(a + 0.5) * q), C([0xffffff, 0xf0442c, 0xffc93a, 0x3f64d8][i % 4])); } ball(k, 0xffc02a, 0.05, p.x, p.y + 0.40, p.z, 0.7, 1); limb(k, [V(p.x, p.y - 0.05, p.z), V(p.x, p.y + 0.36, p.z)], 0.015, 0.012, 1, 4, 0x6f9f3c, 0); }
      limb(k, [V(-0.35, 1.0, 0), V(-0.32, 1.35, 0.02), V(-0.24, 1.62, 0)], 0.07, 0.045, 4, 5, 0x7a4a34, 0); for (const [x, y, z, r] of [[-0.24, 1.78, 0, 0.32], [-0.48, 1.62, 0.1, 0.22], [0.0, 1.62, 0.08, 0.23]]) ball(k, (a, b, c, o) => o.set(0x2f7a34).lerp(C(0xa8d84a), clamp(fbm(a * 6, b * 6 + c * 6) * 1.5 - 0.1, 0, 1)), r, x, y, z, 0.85, 2);
    });
    // his hands: one for a cup, one that lies on the edge of the leaf
    const hand = (k: Kit, e: number) => { limb(k, [V(e * 0.9, -0.95, -0.7), V(e * 0.45, -0.45, -0.25), V(0, 0, 0)], 0.46, 0.34, 6, 9, (x, y, z, o) => { if (Math.hypot(x, y) > 0.72) o.set((Math.floor(x * 5 + 40) + Math.floor(y * 5 + 40)) & 1 ? 0xd8705a : 0xb83426); else skin(x, y, z, o); }, 0); ball(k, skin, 0.44, 0, 0.02, 0.18, 0.6, 3); };
    part(this.right, 'right hand', k => { hand(k, 1); for (let i = 0; i < 4; i++) limb(k, [V(-0.30 + i * 0.03, 0.02 + i * 0.13 - 0.16, 0.30), V(-0.52, i * 0.15 - 0.16, 0.52), V(-0.50, i * 0.15 - 0.14, 0.80)], 0.115, 0.09, 6, 7, skin, 0); limb(k, [V(0.24, 0.1, 0.3), V(0.1, 0.35, 0.5), V(-0.1, 0.42, 0.62)], 0.13, 0.10, 6, 7, skin, 0); });
    part(this.left, 'left hand', k => { hand(k, -1); limb(k, [V(0.28, 0.08, 0.02), V(0.55, 0.16, 0.16), V(0.70, 0.16, 0.38)], 0.13, 0.095, 6, 7, skin, 0); }); this.left.scale.setScalar(1.25); this.fingers.position.set(0, 0.06, 0.42); this.left.add(this.fingers); part(this.fingers, 'fingers', k => { for (let i = 0; i < 4; i++) { const x = -0.33 + i * 0.22, l = [0.5, 0.62, 0.6, 0.48][i]; limb(k, [V(x, -0.03, -0.1), V(x * 1.08, 0.02, l * 0.5), V(x * 1.15, 0.05, l)], 0.115, 0.09, 6, 7, skin, 0); ball(k, 0xffd8c0, 0.05, x * 1.15, 0.12, l + 0.02, 0.5, 1); } }, false);
    { const k = new Kit(); k.free(); k.slot = SLOT.awake; cup(k); put(k, solid, this.cup, 'cup', false); } g.parent; this.from.copy(start).sub(AT); g.add(this.cup); box; void 0;
  }
  /** Each frame. `calm`: nothing breathes. */
  update(time: number, calm: boolean) {
    const S = B.uS.value, hat = S[SLOT.hat], e = hat * hat * (3 - 2 * hat), open = S[SLOT.eyes], c = S[SLOT.cup], sip = Math.sin(Math.PI * S[SLOT.sip]), palm = smoothstep(S[SLOT.palm], 0, 1), br = calm ? 0 : Math.sin(time * 1.05), sleep = 1 - e;
    this.group.position.y = AT.y + 0.05 * br; this.head.rotation.set(-0.62 + 0.10 * e + 0.018 * br * sleep - 0.10 * sip, 0.05 * e * Math.sin(time * 0.35) * (calm ? 0 : 1), 0);
    // over his face while he sleeps; then he pushes it back until it sits as a hat should
    this.hat.rotation.set(lerp(1.02, -0.34, e), 0, lerp(0.10, -0.08, e)); this.hat.position.set(lerp(0.05, 0, e), lerp(0.42, 0.92, e) + 0.55 * Math.sin(Math.PI * e), lerp(1.28, -0.10, e) + 0.03 * br * sleep);
    const blink = open === 1 && !calm && time % 4.7 < 0.14 ? 0 : open; for (const o of this.lids) o.rotation.x = lerp(1.18, -0.55, blink);
    this.right.position.set(lerp(2.75, 1.5, sip) , lerp(0.35, 1.55, smoothstep(c, 0, 0.8)) - 0.05 * sip, lerp(1.5, 2.05, sip) + 0.02 * br); this.right.rotation.set(-0.35 - 0.2 * sip, 0, 0.1); this.left.position.set(-0.45, 0.88, 3.05); this.left.rotation.set(0.06, 0, 0); this.fingers.rotation.x = lerp(-2.15, 0.02, palm);
    // the cup: from where he climbed out of it to a hand of the right size
    const k = smoothstep(c, 0, 1), hand = this.to.set(0.02, 0.0, 0.72).applyEuler(this.right.rotation).add(this.right.position); this.cup.position.lerpVectors(this.from, hand, k); this.cup.position.y += 2.4 * Math.sin(Math.PI * k); this.cup.rotation.set(0.25 * (1 - k) - 0.3 * k - 0.5 * sip, 0.4 + 6.28 * k, 1.15 * (1 - k)); this.cup.scale.setScalar(lerp(1, 1.35, k));
  }
}

/** The row of coats (docs/world3/plan.md 4.10): out of the wardrobe at M comes a coat, holding the hem of the one before by both sleeves, and so on down the west side to the first hill. Each lies on a coat stand that reaches down to the ground of the low sea, so this road is dry at both heights. On the back of each sits one great button of pearl: that is where he steps. */
import { CylinderGeometry, TorusGeometry } from 'three';
import { C, SLOT, V, X, Z, ball, base, clamp, lerp, limb, mat, rod, smoothstep, tri, type Kit, type RGB } from './kit';
import { size } from './cast';
import { Clock, nearer, tall } from './clock';
import type { Land, Part } from './scene';

const LONG = 1.0, WHEN = 1.3, TAKES = 4.6;
/** Colour, lining, and how the cloth is cut. */
const COATS: [RGB, RGB, number][] = [[0xe04a24, 0xffc860, 0], [0x7a3ab8, 0xff9a5a, 1], [0x1f9a86, 0xffe0a0, 2], [0xe8a020, 0xc02a4a, 1], [0x2f5ad0, 0xffd0d8, 2], [0xc02a5a, 0xffe8c0, 0]];
/** One coat, face down on the water's side, its collar at `LONG` / 2 towards the one before. Its middle is the middle of its square; -z is where it comes from. */
function coat(t: Kit, [cloth, lining, cut]: [RGB, RGB, number]) {
  const c = C(cloth), d = C(cloth).multiplyScalar(0.66), l = C(lining), q = (a: number[], b: number[], e: number[], f: number[], k = c, up = 0.9) => { const [A, B_, E, F] = [a, b, e, f].map(p => V(p[0], p[1], p[2])); tri(t, A, B_, E, k, [0, 0, 0], up); tri(t, A, E, F, k, [0, 0, 0], up); };
  // the back of it, a little rounded, wider at the hem, with a pleat; and the hem turned over
  const N = 8, w = (v: number) => lerp(0.185, 0.30, v) + 0.02 * Math.sin(v * 3.14), y = (u: number, v: number) => 0.055 * (1 - (2 * u - 1) ** 2) + 0.012 * Math.sin(u * 19) * v, z = (v: number) => lerp(-0.26, 0.44, v), p = (i: number, v: number) => { const u = i / N; return [lerp(-w(v), w(v), u), y(u, v), z(v) + 0.012 * Math.cos(u * 25) * v]; };
  for (let j = 0; j < 5; j++) for (let i = 0; i < N; i++) { const v = j / 5, n = (j + 1) / 5, stripe = cut === 1 ? i % 2 === 0 : cut === 2 ? (i + j) % 2 === 0 : false; q(p(i, v), p(i + 1, v), p(i + 1, n), p(i, n), stripe ? c.clone().multiplyScalar(0.82) : c); }
  for (let i = 0; i < N; i++) { const a = p(i, 1), b = p(i + 1, 1); q(a, b, [b[0], b[1] - 0.05, b[2] + 0.012], [a[0], a[1] - 0.05, a[2] + 0.012], l, 0.2); } for (const s of [0, N]) for (let j = 0; j < 5; j++) { const a = p(s, j / 5), b = p(s, (j + 1) / 5); q(a, b, [b[0], b[1] - 0.05, b[2]], [a[0], a[1] - 0.05, a[2]], d, 0.2); }
  // collar, half belt with two buttons, two pockets' worth of piping
  t.add(new TorusGeometry(0.095, 0.034, 6, 12, 3.6), l, mat(0, 0.05, -0.245, 0, -Math.PI / 2, 0.23)); limb(t, [V(-0.235, 0.045, 0.03), V(0, 0.085, 0.03), V(0.235, 0.045, 0.03)], 0.024, 0.024, 6, 5, l, 0, 1, 0);
  // two sleeves that reach back and hold on, each with a cuff and a hand of a glove
  for (const s of [-1, 1]) { limb(t, [V(s * 0.15, 0.03, -0.20), V(s * 0.225, 0.045, -0.33), V(s * 0.20, 0.055, -0.47), V(s * 0.17, 0.06, -0.56)], 0.062, 0.046, 7, 7, cloth, 0.05, 1, 0); t.add(new CylinderGeometry(0.056, 0.060, 0.055, 9), 0xffc040, mat(s * 0.172, 0.06, -0.555, 0, Math.PI / 2)); ball(t, 0xfff8ea, 0.044, s * 0.165, 0.062, -0.615, 0.75, 1); for (const f of [-0.02, 0.012]) ball(t, 0xfff8ea, 0.020, s * 0.165 + f, 0.055, -0.655, 0.8, 0); }
  // the button he steps on, with its four holes and thread
  t.add(new CylinderGeometry(0.165, 0.175, 0.045, 22), 0x1c2440, mat(0, 0.088, 0.08)); t.lit(0.30, () => t.add(new CylinderGeometry(0.150, 0.155, 0.05, 22), 0xfff4e2, mat(0, 0.096, 0.08))); t.add(new TorusGeometry(0.118, 0.012, 4, 22), 0xe0c0d8, mat(0, 0.122, 0.08, 0, Math.PI / 2)); for (const a of [0.785, 2.356, 3.927, 5.498]) t.add(new CylinderGeometry(0.019, 0.019, 0.01, 7), 0x3a2a50, mat(Math.cos(a) * 0.045, 0.122, 0.08 + Math.sin(a) * 0.045));
  // and the small ones that keep it all together: they shine once he has done them up
  t.glowSlot = SLOT.buttons; t.lit(1.5, () => { for (const s of [-1, 1]) ball(t, 0xffc040, 0.030, s * 0.172, 0.118, -0.50, 0.6, 1); }); t.glowSlot = SLOT.one;
}
/** What it lies on: an old coat stand, its foot on the ground of the low sea. */
function stand(t: Kit) { rod(t, 0x6a3040, V(0, -1.05, 0), V(0, 0.02, 0), 0.032, 6); for (let i = 0; i < 3; i++) { const a = i * 2.094 + 0.5; limb(t, [V(0, -0.86, 0), V(Math.cos(a) * 0.12, -0.92, Math.sin(a) * 0.12), V(Math.cos(a) * 0.22, -1.08, Math.sin(a) * 0.22)], 0.026, 0.018, 5, 4, 0x6a3040, 0, 1, 0); } for (const s of [-1, 1]) { limb(t, [V(0, -0.10, 0), V(s * 0.16, -0.12, 0), V(s * 0.27, -0.05, 0), V(s * 0.29, 0.03, 0)], 0.020, 0.016, 6, 5, 0x8a4450, 0, 1, 0); ball(t, 0xffc040, 0.028, s * 0.29, 0.04, 0, 1, 1); } }

export function build({ cast, spray }: Land): Part {
  const clock = new Clock(), LOOK = V(X(1.7), base(6.6), Z(6.7));
  const row = COATS.map((c, i) => { const last = i === COATS.length - 1, r = 5 + i, ry = last ? 0.62 : 0.05 * Math.sin(i * 2.3), y = base(r) + 0.02, a = cast.joint(null, V(X(0) + (last ? 0.02 : 0.03 * Math.sin(i * 1.9)), y, Z(r))); a.rotation.order = 'YXZ'; const fold = cast.joint(a, V(0, 0.03, -LONG / 2)), body = cast.joint(fold, V(0, 0, LONG / 2 - 0.02)), post = cast.joint(a, V(0, -0.02, 0.10)); cast.draw(body, k => coat(k, c)).draw(post, stand); a.rotation.y = ry; return { a, fold, post, i, down: false }; });
  return {
    rest() { clock.stop(); },
    finish(n) {
      if (n.id !== 'M' || !n.lit) return; clock.start(9.5); n.wait(SLOT.coats, WHEN); if (n.opened.includes('coats')) n.road('M-start', WHEN + 0.4, TAKES); for (let i = 0; i < COATS.length; i++) n.cue(WHEN + ((i + 0.92) / 6.4) * 5, 'button', i); n.wait(SLOT.buttons, WHEN + 5.0); n.cue(WHEN + 5.1, 'button', 6); n.cue(WHEN + 5.3, 'button', 7); n.tell('button'); if (!n.last) n.turn(WHEN + 2.4, 2.4); n.hold(7.6);
    },
    update({ S, dt, time, calm }) {
      clock.tick(dt); const k = S[SLOT.coats];
      for (const q of row) { const u = clamp(k * 6.4 - q.i, 0, 1), e = smoothstep(u, 0, 0.9), fall = clamp((u - 0.86) / 0.14, 0, 1); size(q.fold, u > 0 ? lerp(0.35, 1, smoothstep(u, 0, 0.45)) : 0); q.fold.position.y = 0.03 + 0.35 * Math.sin(e * Math.PI) * (1 - e * 0.4); q.fold.rotation.set(-(1 - e) * 2.75 + 0.07 * Math.sin(fall * Math.PI) + (calm ? 0 : 0.012 * Math.sin(time * 1.1 + q.i * 0.9)), 0, 0); size(q.post, u > 0 ? 1 : 0); q.post.scale.y = Math.max(1e-4, smoothstep(u, 0.1, 0.7));
        if (u >= 0.95 && !q.down) { q.down = true; if (clock.t >= 0) { spray.ring(q.a.position.x, q.a.position.z, 0.3, 0.95, 1.6, 0.8); for (const s of [-1, 1]) spray.spark(q.a.position.x + s * 0.17, q.a.position.y + 0.15, q.a.position.z - 0.5, 0.14, 0.7, 0.15); } } if (u < 0.5) q.down = false; }
    },
    eye(_, e) { const k = clock.bow(0.7, 2.0, 5.6, 7.4), t = tall(); nearer(e, k, LOOK, lerp(0.52, 0.80, t), lerp(e.tip, 0.78, 0.6)); },
  };
}

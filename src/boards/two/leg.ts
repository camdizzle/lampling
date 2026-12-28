/** One colossal pale leg stands on the land and goes straight up out of the picture; another stands beyond its north edge. Nobody explains them. */
import * as THREE from 'three';
import { C, FAR_LEG, FOOT, Kit, LEG, V, X, Z, ball, base, feather, land, quad, ribbon, rod, turn } from './kit';

const UP = V(0, 1, 0);
/** How far up they can be seen at most. */
export const TALL = 23;
/** A tube of pleated paper, banded like a stocking, so that it can fold flat. Its foot is at 0. */
function pillar(t: Kit, r: number, tall: number, turnBy: number) {
  const SIDES = 12, step = 0.125, n = Math.round(tall / step), pale = C(0xfff4de), shade = C(0xd8defc), band = [C(0xf4687c), C(0x3f62e0), C(0xffb43c)], rad = (y: number) => r * (1 + 0.55 * Math.exp(-y * 4.2) + 0.32 * Math.exp(-(((y - 5.2) / 0.32) ** 2))), at = (i: number, y: number, out: number) => { const a = (i / SIDES) * 6.28318 + turnBy; return V(Math.cos(a) * (rad(y) + out), y, Math.sin(a) * (rad(y) + out)); };
  for (let j = 0; j < n; j++) { const y0 = j * step, y1 = y0 + step, k = j % 12, on = k === 6, thin = k === 5 || k === 7, a = on ? 0.022 : j % 2 ? 0.016 : -0.014, b = on ? 0.022 : j % 2 ? -0.014 : 0.016; t.tint(on ? 1 : thin ? 1 : 0.55, () => { for (let i = 0; i < SIDES; i++) quad(t, at(i, y0, a), at(i, y1, b), at(i + 1, y1, b), at(i + 1, y0, a), on ? band[Math.floor(j / 12) % 3] : thin ? 0xffe6a8 : j % 2 ? pale : shade); }); }
}
/** As much again above it, for a tall window and for the climb: only seen from far below, so with wider pleats. */
function above(t: Kit, r: number, from: number, to: number, turnBy: number) { const SIDES = 8, step = 0.375, n = Math.round((to - from) / step), at = (i: number, y: number, o: number) => { const a = (i / SIDES) * 6.28318 + turnBy; return V(Math.cos(a) * (r + o), y, Math.sin(a) * (r + o)); }; for (let j = 0; j < n; j++) { const y = from + j * step, o = j % 2 ? 0.016 : -0.014, band = j % 4 === 2; t.tint(band ? 1 : 0.55, () => { for (let i = 0; i < SIDES; i++) quad(t, at(i, y, o), at(i, y + step, -o), at(i + 1, y + step, -o), at(i + 1, y, o), band ? [0xf4687c, 0x3f62e0, 0xffb43c][(j >> 2) % 3] : j % 2 ? 0xfff4de : 0xd8defc); }); } }
/** Three long toes in front and one behind, each folded along its back, with a gilded claw. */
function toes(t: Kit, r: number, k: number) {
  for (const [a, l] of [[-0.78, 0.74], [0.02, 0.86], [0.82, 0.72], [Math.PI, 0.42]]) { const d = V(0.30, 0, 0.95).applyAxisAngle(UP, a), s = V(-d.z, 0, d.x), P = (u: number, w: number, y: number) => V(0, 0, 0).addScaledVector(d, (r * 0.4 + u * l) * k).addScaledVector(s, w * k).setY(y * k), w = (u: number) => 0.135 * (1 - u * 0.55) * (1 + 0.18 * Math.cos(u * 19)), h = (u: number) => 0.24 * (1 - u) ** 1.3 + 0.10 * (0.65 + 0.35 * Math.cos(u * 19)); const n = 8;
    t.tint(0.95, () => { for (let j = 0; j < n; j++) { const u0 = j / n, u1 = (j + 1) / n, c = j % 2 ? 0xffa04a : 0xf4763a; quad(t, P(u0, -w(u0), -0.02), P(u1, -w(u1), -0.02), P(u1, -0.02, h(u1)), P(u0, -0.02, h(u0)), c); quad(t, P(u0, -0.02, h(u0)), P(u1, -0.02, h(u1)), P(u1, 0.02, h(u1)), P(u0, 0.02, h(u0)), 0xffd890); quad(t, P(u0, 0.02, h(u0)), P(u1, 0.02, h(u1)), P(u1, w(u1), -0.02), P(u0, w(u0), -0.02), c); } });
    t.tint(1, () => t.lit(0, () => rod(t, 0x3a4ac0, P(0.95, 0, 0.06), P(1.17, 0, 0.0), 0.046 * k, 5, 0.004))); }
}
/** The near leg: pleats, toes, and what people have tied to it over the years. */
export function nearLeg(t: Kit) {
  t.free().loose(); pillar(t, LEG.r, LEG.tall, 0.2); above(t, LEG.r, LEG.tall, TALL, 0.2); toes(t, LEG.r, 1); const R = LEG.r;
  // ribbons: a bow low down, long tails that hang and stir
  for (const [y, a, l, col, w] of [[0.84, 1.15, 0.95, 0xf4506c, 0.085], [0.84, 0.55, 0.72, 0xff8a94, 0.07], [2.34, 2.3, 1.25, 0xffb43c, 0.085], [2.34, 1.7, 0.95, 0xffd98a, 0.07], [3.84, 0.7, 1.5, 0x3f7af0, 0.09], [3.84, 1.2, 1.1, 0x8fb8ff, 0.07], [6.8, 1.9, 1.6, 0xf4506c, 0.09]] as [number, number, number, number, number][]) { const p: THREE.Vector3[] = []; for (let i = 0; i <= 12; i++) { const u = i / 12; p.push(V(Math.cos(a) * (R + 0.035 + 0.10 * u) + 0.16 * u * l + 0.045 * Math.sin(u * 8 + a), y - 0.03 - u * l * 0.86, Math.sin(a) * (R + 0.035) + 0.06 * u + 0.03 * Math.cos(u * 7))); } t.phase = 0.4 + a; t.tint(1, () => ribbon(t, p, V(-Math.sin(a), 0, Math.cos(a)).multiplyScalar(0.4).add(V(0.85, 0.1, 0)).normalize(), w, col, 0.05)); t.phase = 0; }
  t.tint(1, () => { for (const e of [-1, 1]) for (const k of [0, 1]) quad(t, V(0.02 * e, 0.84, R + 0.05), V(0.19 * e, 0.84 + 0.085 - k * 0.01, R + 0.09), V(0.21 * e, 0.84 - 0.05, R + 0.10), V(0.02 * e, 0.84 - 0.03, R + 0.06), k ? 0xf4506c : 0xff7a88); ball(t, 0xffd98a, 0.04, 0, 0.83, R + 0.09); });
  // small bells, and a few feathers that never let go
  for (const [y, a] of [[1.62, 0.9], [1.62, 1.7], [3.1, 1.2], [4.6, 1.8]]) t.tint(1, () => t.lit(-1, () => { const p = V(Math.cos(a) * (R + 0.06), y, Math.sin(a) * (R + 0.06)); rod(t, 0xc98a30, p, p.clone().setY(y - 0.07), 0.006, 3); turn(t, 0xf5b848, [[0.001, 0.0], [0.02, -0.005], [0.03, -0.04], [0.045, -0.065]], p.x, y - 0.06, p.z, 9); }));
  for (let i = 0; i < 9; i++) { const a = i * 0.72, d = V(Math.cos(a), -0.9, Math.sin(a)).normalize(); t.tint(0.9, () => feather(t, V(Math.cos(a) * R * 1.1, 0.50, Math.sin(a) * R * 1.1), d, V(Math.cos(a), 0.6, Math.sin(a)).normalize(), 0.30, 0.13, -0.2, 0xffffff, i % 2 ? 0xffd48a : 0xb9c8ff, 3)); }
}
export function farLeg(t: Kit) { t.free().loose(); pillar(t, LEG.r * 1.05, LEG.tall, 0.6); above(t, LEG.r * 1.05, LEG.tall, TALL, 0.6); toes(t, LEG.r * 1.05, 1.1); for (const [y, a, l, col] of [[1.6, 1.2, 1.3, 0x3f7af0], [3.1, 1.9, 1.4, 0xffb43c], [4.6, 0.8, 1.5, 0xf4506c]] as [number, number, number, number][]) { const p: THREE.Vector3[] = []; for (let i = 0; i <= 10; i++) { const u = i / 10; p.push(V(Math.cos(a) * 0.26 + 0.26 * u + 0.05 * Math.sin(u * 8), y - u * l * 0.86, 0.26 + 0.05 * u)); } t.phase = 0.7 + a; t.tint(1, () => ribbon(t, p, V(0.95, 0.1, 0.2).normalize(), 0.09, col, 0.05)); t.phase = 0; } }
/** Where the two stand. The far one stands on something that is under the picture. */
export const NEAR_AT = V(X(FOOT.K[0]), land(...FOOT.K), Z(FOOT.K[1])), FAR_AT = V(X(FAR_LEG[0]), base(FAR_LEG[1]) - 1.1, Z(FAR_LEG[1]));

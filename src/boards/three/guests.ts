/**
 * The three on World 3's board who do not stay where they are: the Late Ferry, Nana Fathom, and the empty brass bed. Ferry and bed are joints of the one moving mesh (cast.ts), Nana is a mesh of her own (nana.ts), built round (0, 0, 0) with the waterline (Nana: her sole) at 0 and looking east, along +x.
 * They are put where the slots say in every frame, before any scene has its turn: a scene that wants one of them elsewhere simply moves its group afterwards (`Land.guests`).
 */
import * as THREE from 'three';
import type { Bench } from '../../board/def';
import { size, type Cast } from './cast';
import { B, BERTHS, C, Kit, NANA, SLOT, V, X, Z, ball, base, box, clamp, land, lerp, rod, row, seaTop, smoothstep, tri, type RGB } from './kit';
import { bed as brass } from './land';
import { buildNana, type BoardNana } from './nana';
import { SEAT } from './places';

const LAMP = 0xffb04a;
type Way = [number, number][];
/** Where they go, by (column, row), all of it over open water: the ferry along the lane of the spiral, Nana round the outside, then in through the gap where the beds lie. */
export const ROUTES = {
  /** the ferry out of the mist into the lagoon, on to Y, and home to Z */ come: [[14.6, 8.2], [13.0, 8.7], BERTHS[0]] as Way, offY: [BERTHS[0], [13.2, 8.5], [14.7, 7.2], [13.9, 5.2], [12.4, 4.3], [11.0, 3.0], [9.9, 2.1], BERTHS[1]] as Way, berth: [BERTHS[1], [9.9, 2.1], [11.0, 3.0], [12.4, 4.3], [13.9, 5.2], [14.0, 7.0], [12.2, 7.5], BERTHS[2]] as Way,
  /** Nana to the east, into the lagoon, out again and once round the seat, and home */ east: [NANA[0], [7.5, -1.7], [12.0, -2.0], [17.2, -1.5], [18.9, 0.6], NANA[1]] as Way, lagoon: [NANA[1], [17.0, 2.6], [15.9, 4.9], [15.0, 7.2], [13.2, 8.6], NANA[2]] as Way,
  walk: [NANA[2], [13.2, 8.4], [14.6, 6.8], [13.4, 4.9], [11.4, 4.2], [10.9, 2.7], [9.3, 1.9], [7.9, 2.3], [7.78, 3.1], [7.8, 4.0], [8.1, 4.8], [9.4, 5.0], [10.7, 4.5], [11.75, 3.25]] as Way, home: [[11.75, 3.25], [11.0, 2.55], [9.6, 1.95], [8.25, 2.15], [7.75, 3.2], [8.05, 4.35], [9.3, 4.95], [10.5, 4.55], [10.95, 3.7], [10.35, 3.15], [SEAT.c, SEAT.r - 0.05]] as Way,
};
const curves = new Map<Way, THREE.CatmullRomCurve3>(), P = V(0, 0, 0), H = V(0, 0, 0);
/** A point of a way, `k` 0 to 1 of its length, and the heading there. */
export function along(w: Way, k: number, at = P, to = H) { let c = curves.get(w); if (!c) curves.set(w, c = new THREE.CatmullRomCurve3(w.map(([a, b]) => V(X(a), 0, Z(b))), false, 'centripetal')); const u = clamp(k, 0, 1); c.getPointAt(u, at); c.getTangentAt(u, to); return at; }

const quad = (t: Kit, a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3, d: THREE.Vector3, col: RGB, up = 0.1) => { const q = C(col); tri(t, a, b, c, q, [0, 0, 0], up); tri(t, a, c, d, q, [0, 0, 0], up); };
/** An old paddle steamer, three decks of lit windows, two red funnels. 2.1 long. */
function steamer(t: Kit) {
  t.free(); t.slot = t.glowSlot = SLOT.one; const N = 14, plan = (u: number) => 0.27 * Math.pow(Math.max(0, Math.sin(Math.PI * clamp(u * 0.94 + 0.05, 0, 1))), 0.42), x = (u: number) => lerp(-1.02, 1.06, u), top = (u: number) => 0.17 + 0.10 * (2 * u - 1) ** 4;
  for (let i = 0; i < N; i++) { const a = i / N, b = (i + 1) / N; for (const s of [-1, 1]) { const p = (u: number, y: number, k: number) => V(x(u) * (y < 0 ? 0.93 : 1), y, s * plan(u) * k); quad(t, p(a, -0.20, 0.55), p(b, -0.20, 0.55), p(b, 0.05, 0.96), p(a, 0.05, 0.96), 0x8a2a2a); quad(t, p(a, 0.05, 0.96), p(b, 0.05, 0.96), p(b, top(b), 1), p(a, top(a), 1), 0x1c3448); quad(t, p(a, top(a), 1.02), p(b, top(b), 1.02), p(b, top(b) + 0.035, 1.02), p(a, top(a) + 0.035, 1.02), 0xf0602c); } quad(t, V(x(a), top(a), plan(a)), V(x(b), top(b), plan(b)), V(x(b), top(b), -plan(b)), V(x(a), top(a), -plan(a)), 0xc8905a, 1); }
  const decks: [number, number, number, number][] = [[-0.80, 0.80, 0.40, 0.19], [-0.70, 0.64, 0.30, 0.42], [-0.58, 0.46, 0.21, 0.65]];
  decks.forEach(([a, b, d, y], i) => { const w = b - a, m = (a + b) / 2; box(t, 0xfff0d8, w, 0.21, d, m, y + 0.105, 0); box(t, 0xf0452a, w + 0.12, 0.026, d + 0.12, m, y + 0.215, 0); box(t, 0xffe6c4, w + 0.06, 0.03, d + 0.06, m, y + 0.222, 0); t.glowSlot = SLOT.spare + i; const n = Math.round(w / 0.125); t.lit(2.1, () => { for (let k = 0; k < n; k++) for (const s of [-1, 1]) box(t, LAMP, 0.074, 0.135, 0.012, a + ((k + 0.5) / n) * w, y + 0.105, s * (d / 2 + 0.005)); box(t, LAMP, 0.012, 0.12, d * 0.7, b + 0.005, y + 0.105, 0); }); t.glowSlot = SLOT.one; for (let k = 0; k <= 7; k++) for (const s of [-1, 1]) rod(t, 0xffffff, V(a - 0.03 + (k / 7) * (w + 0.06), y, s * (d / 2 + 0.035)), V(a - 0.03 + (k / 7) * (w + 0.06), y + 0.21, s * (d / 2 + 0.045)), 0.007, 3); });
  for (const fx of [-0.28, 0.16]) { rod(t, 0xe03a24, V(fx, 0.86, 0), V(fx - 0.03, 1.08, 0), 0.075, 12, 0.07); rod(t, 0xfff0d8, V(fx - 0.03, 1.08, 0), V(fx - 0.042, 1.16, 0), 0.071, 12); rod(t, 0x1c2430, V(fx - 0.042, 1.16, 0), V(fx - 0.05, 1.22, 0), 0.076, 12, 0.082); }
  box(t, 0xfff0d8, 0.17, 0.12, 0.22, 0.34, 0.94, 0); box(t, 0xe03a24, 0.23, 0.02, 0.28, 0.34, 1.01, 0); t.glowSlot = SLOT.spare + 2; t.lit(2.2, () => { box(t, LAMP, 0.012, 0.07, 0.16, 0.43, 0.95, 0); box(t, LAMP, 0.10, 0.07, 0.012, 0.34, 0.95, 0.114); }); t.glowSlot = SLOT.one;
  // the wheel in its painted box
  for (const s of [-1, 1]) { const n = 11, z = s * 0.315; for (let i = 0; i < n; i++) { const a = Math.PI * (i / n), b = Math.PI * ((i + 1) / n), p = (g: number, r: number, q: number) => V(-0.10 + Math.cos(g) * r, 0.04 + Math.sin(g) * r, q); tri(t, V(-0.10, 0.04, z), p(a, 0.31, z), p(b, 0.31, z), C(i % 2 ? 0xfff0d8 : 0xe84a2c), [0, 0, 0], 0); quad(t, p(a, 0.32, z - s * 0.08), p(b, 0.32, z - s * 0.08), p(b, 0.32, z), p(a, 0.32, z), 0xffc860, 0.2); } ball(t, 0xffc860, 0.045, -0.10, 0.07, z + s * 0.01, 1, 1); }
  // a string of lamps from bow to stern, over both funnels
  const line = [V(1.0, 0.30, 0), V(0.62, 0.90, 0), V(0.12, 1.28, 0), V(-0.33, 1.28, 0), V(-0.70, 0.88, 0), V(-0.98, 0.32, 0)]; for (let i = 0; i + 1 < line.length; i++) for (let k = 0; k < 4; k++) { const u = (k + 0.5) / 4, p = line[i].clone().lerp(line[i + 1], u); p.y -= 0.05 * Math.sin(Math.PI * u); t.glowSlot = SLOT.spare + 2; t.lit(2.4, () => ball(t, [0xffc860, 0xff8a5a, 0x8ae8d0][(i * 4 + k) % 3], 0.022, p.x, p.y, 0.0, 1, 0)); t.glowSlot = SLOT.one; }
}
/** One who comes and goes. `group` may be moved and turned; one who is not there has no size. */
export interface Guest { group: THREE.Object3D; /** its lamp, or its lit side: for halos and sounds */ at: THREE.Vector3 }
export interface Guests { ferry: Guest & { /** how fast she goes, 0 to 1 */ going: number }; nana: Guest & BoardNana & { going: number }; /** laid down by bed.ts */ bed: Guest; /** called by the land in every frame */ place(time: number, dt: number): void }

export function buildGuests({ group, calm }: Bench, cast: Cast): Guests {
  const ferry = cast.joint(), bed = cast.joint(), her = buildNana(), S = B.uS.value, head = V(0, 0, 0); cast.draw(ferry, steamer).draw(bed, k => brass(k, 0xf04a2a, 0xffe0a0, { empty: true, lamp: 1.8, s: 1.7 })); group.add(her.group);
  const lead = (ways: [Way, number][]) => { let i = ways.length - 1; while (i > 0 && ways[i][1] <= 0.0005) i--; const [w, k] = ways[i], e = smoothstep(k, 0, 1); along(w, e, P, head); return P; };
  /** 0 where a way begins and ends, 1 between. */
  const run = (k: number) => (k <= 0.0005 || k >= 0.9995 ? 0 : Math.min(1, 9 * Math.min(k, 1 - k))), turn_ = (rest: number, m: number) => { const go = Math.atan2(-head.z, head.x); return rest + Math.atan2(Math.sin(go - rest), Math.cos(go - rest)) * m; };
  const G: Guests = { ferry: { group: ferry, at: V(0, 0, 0), going: 0 }, nana: { ...her, at: V(0, 0, 0), going: 0 }, bed: { group: bed, at: V(0, 0, 0) }, place(time, dt) {
    const sway = calm ? 0 : 1; for (let i = 0; i < 3; i++) S[SLOT.spare + i] = Math.max(1 - S[SLOT.decks + i], S[SLOT.gala]);
    { const out = S[SLOT.ferry], home = S[SLOT.berth], g = ferry; size(g, out > 0.01 ? lerp(0.6, 1, smoothstep(out, 0, 0.6)) : 0); const p = lead([[ROUTES.come, out], [ROUTES.offY, S[SLOT.offY]], [ROUTES.berth, home]]), floor = land(p.x + 9, row(p.z)) + 0.13, sea = seaTop(p.x, p.z, time), dry = smoothstep(floor - sea, -0.04, 0.12) * (1 - home); g.position.set(p.x, home > 0.5 ? sea : Math.max(sea, floor), p.z); const moving = G.ferry.going = home > 0 ? run(home) : S[SLOT.offY] > 0 ? run(S[SLOT.offY]) : run(out); g.rotation.set(0.10 * dry + sway * (1 - dry) * 0.014 * Math.sin(time * 0.9), turn_(0.10, moving), -0.075 * dry + sway * (1 - dry) * 0.010 * Math.sin(time * 0.7 + 1), 'YXZ'); }
    { const g = her.group, w = S[SLOT.walk], h = S[SLOT.homeward], sit = S[SLOT.sit], p = lead([[ROUTES.east, S[SLOT.east]], [ROUTES.lagoon, S[SLOT.lagoon]], [ROUTES.walk, w], [ROUTES.home, h]]), up = smoothstep(h, 0.80, 0.97), m = G.nana.going = h > 0 ? run(h) : w > 0 ? run(w) : S[SLOT.lagoon] > 0 ? run(S[SLOT.lagoon]) : run(S[SLOT.east]);
      // on the seat she turns round twice, a little unevenly, as somebody does who looks for the soft place
      const twice = smoothstep(sit, 0, 0.86) * 12.5664, e = clamp((sit - 0.80) / 0.20, 0, 1), drop = sit > 0 ? 0.10 * (1 - smoothstep(e, 0, 0.55)) + 0.035 * Math.sin(e * Math.PI) : 0.10 * up;
      g.position.set(p.x, base(row(p.z)) + lerp(-0.92, -0.12, up) + drop, p.z); g.rotation.set(0, turn_(h > 0.5 ? 0.12 : S[SLOT.walk] > 0.5 ? 0.35 : S[SLOT.lagoon] > 0.5 ? 2.75 : S[SLOT.east] > 0.5 ? 2.9 : -0.25, m) - (sit < 1 ? twice : 0), 0); g.scale.setScalar(lerp(1.10, 1, up)); g.updateMatrixWorld();
      const md = her.mood, turning = sit > 0 && sit < 0.86 ? 1 : 0; md.walk = calm ? 0 : Math.max(m, turning * 0.8); md.lamp = S[SLOT.lamp]; md.lids = lerp(0.40, 0.56, sit); md.smile = lerp(0.35, 1, sit); md.head = [0, -1.4 * e, 0]; md.wide = 0; her.update(calm ? 1 : time, calm ? 0 : dt); G.nana.at.copy(her.lamp); }
    G.ferry.at.copy(ferry.position).y += 0.5; G.bed.at.copy(bed.position).y += 0.3;
  } };
  return G;
}

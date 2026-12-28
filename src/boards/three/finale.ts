/**
 * She sits down, and the morning that does not stop (docs/world3/plan.md 9). Nana Fathom comes in along the lane of water, once round the empty seat, turns round twice like a cat, and sits down. It fits. For a moment nothing happens. Then she lights her own lamp, and its beam wipes the night off the board, once round (`SWEEP`, kit.ts). Behind it everybody opens both front doors, the beds sail home, the cups go back to their hooks; and one cup is left over.
 * All that stays afterwards follows the slots, so that a key at any second leaves the same board.
 */
import * as THREE from 'three';
import { B, BERTHS, C, FOOT, HIGH, NOISE, SLOT, SWEEP, TAIL, V, X, Z, ball, base, clamp, land, lerp, limb, mat, seaTop, smoothstep, st, tri, turn, type RGB } from './kit';
import { size, type Joint } from './cast';
import { nearer, spotOf, tall } from './clock';
import { along, type ROUTES } from './guests';
import { HOUSES, bed as brass } from './land';
import { CUP, SEAT, china, turf } from './places';
import type { Land, Part } from './scene';
import { Wake } from './spray';
import { THREE as WEB } from './web';

/** Seconds of the last scene. */
export const MORNING_ = { home: 0.2, sit: 4.5, down: 6.6, lamp: 7.3, day: 7.9, open: 9.2, hooks: 9.7, ferry: 10.5, wend: 10.4, cloth: 11.0, buoys: 11.3, upturned: 11.8, drift: 12.7, ends: 13.9 };
type Way = (typeof ROUTES)['walk'];
/** The way of the last cup: up the whole lane, the way he came, to her landing. */
const LANE: Way = [[1.3, 7.5], [3.2, 8.25], [5.7, 8.75], [8.6, 8.75], [11.4, 8.1], [13.5, 7.9], [14.45, 6.6], [13.5, 5.0], [12.0, 4.62], [10.5, 4.85], [9.3, 5.05], [8.15, 5.02]];
/** Beds with somebody in them, and the houses they belong to (column, row). */
const HOMING: { from: [number, number]; to: [number, number]; up: number; col: [RGB, RGB] }[] = [
  { from: [5.0, 8.7], to: [3.55, 9.1], up: 0.35, col: [0xff7a90, 0xfbf8ea] }, { from: [14.7, 7.6], to: [17.7, 9.3], up: 0.3, col: [0x20b890, 0xffe0a0] }, { from: [4.7, 4.6], to: [3.0, 3.75], up: 0.3, col: [0xffa81c, 0xfbf8ea] }, { from: [12.6, 3.4], to: [11.0, 1.6], up: 0.3, col: [0x2068b8, 0xffd0d8] }, { from: [4.6, 2.3], to: [6.0, 3.2], up: 0.3, col: [0xf04a2a, 0xffe8c0] }, { from: [9.6, 7.6], to: [8.0, 6.5], up: 0.3, col: [0x8a5ad0, 0xffe0a0] }, { from: [15.9, 2.3], to: [13.4, 2.3], up: 0.3, col: [0x3ac0a8, 0xfbf8ea] }, { from: [10.9, 8.2], to: [13.5, 10.9], up: 0.3, col: [0xe84a8a, 0xffe8c0] } ];
const CUPS: RGB[] = [0xffffff, 0x4a7af0, 0xffc030, 0xe8452e, 0xffffff, 0x3ac0a8, 0xff8ab0, 0x4a7af0];
/** The new Old Flames of this world: three in each place but the two that stand for a whole night. */
const FLAMES = 36, count = () => Math.min(FLAMES, WEB.played.reduce((n, id) => n + Math.min(3, B.uRelic.value[WEB.indexOf(id)]), 0));

/** All the doors of the board, two to a house, and one mesh: the red leaf turns on its hinge, and behind it a light is on. */
function doors(calm: boolean) {
  const leaf = new THREE.InstancedBufferGeometry(), p: number[] = [], k: number[] = []; for (const [z, part] of [[0, 0], [0.004, 1]] as const) { for (const [x, y] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) { p.push(x, y, z); k.push(part); } } leaf.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); leaf.setAttribute('aK', new THREE.Float32BufferAttribute(k, 1));
  const at: number[] = [], how: number[] = []; for (const h of HOUSES) for (const up of [0, 1]) { const w = 0.085, x = up ? -h.w * 0.30 + 0.13 * ((h.seed * 7) % 5) / 4 : h.w * 0.18 - 0.08 * ((h.seed * 3) % 3), y = up ? h.h * 0.34 : 0.0, z = h.deep / 2 + 0.018, cs = Math.cos(h.ry), sn = Math.sin(h.ry); at.push(h.x + x * cs + z * sn, h.y + y + 0.02, h.z - x * sn + z * cs, h.ry); how.push(w, 0.145, clamp(Math.hypot(h.x, h.z - Z(SEAT.r)) / 11, 0, 1) * 0.72 + up * 0.07, h.seed % 5); }
  leaf.setAttribute('aP', new THREE.InstancedBufferAttribute(new Float32Array(at), 4)); leaf.setAttribute('aQ', new THREE.InstancedBufferAttribute(new Float32Array(how), 4)); leaf.instanceCount = at.length / 4;
  const m = new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { ...B }, vertexShader: /* glsl */ `attribute vec4 aP, aQ; attribute float aK; varying vec3 vC; varying vec3 vMW; varying float vK; varying vec2 vU; uniform float uS[${B.uS.value.length}], uTime; void main(){ float u = clamp((uS[${SLOT.open}] - aQ.z) / 0.20, 0.0, 1.0), a = -(1.9 * u * u * (3.0 - 2.0 * u) + 0.35 * sin(u * 3.14159)${calm ? '' : ' + 0.05 * u * sin(uTime * 1.1 + aQ.w * 2.0 + aP.x)'}); vec3 q = position; q.xy *= aQ.xy; vU = position.xy; if (aK > 0.5) { q = vec3(cos(a) * q.x, q.y, -sin(a) * q.x + q.z); } else q *= step(0.001, u); q *= step(0.0001, uS[${SLOT.open}]); float c = cos(aP.w), s = sin(aP.w); vec3 w = vec3(aP.x + q.x * c + q.z * s, aP.y + q.y, aP.z - q.x * s + q.z * c); vK = aK; vC = aQ.w < 1.5 ? vec3(0.86, 0.10, 0.05) : aQ.w < 2.5 ? vec3(0.02, 0.40, 0.42) : aQ.w < 3.5 ? vec3(0.95, 0.52, 0.06) : vec3(0.80, 0.10, 0.28); vMW = w; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0); }`,
    fragmentShader: /* glsl */ `varying vec3 vC, vMW; varying float vK; varying vec2 vU; void main(){ vec3 c = vK > 0.5 ? vC * (0.75 + 0.35 * vU.y) : mix(vec3(1.35, 0.82, 0.28), vec3(1.0, 0.45, 0.12), vU.y); if (vK > 0.5 && length((vU - vec2(0.8, 0.45)) * vec2(0.6, 1.0)) < 0.09) c = vec3(1.2, 0.8, 0.2); gl_FragColor = vec4(c, 1.0); ${TAIL} }` });
  const o = new THREE.Mesh(leaf, m); o.frustumCulled = false; o.name = 'doors'; return o;
}
/** The beam of her lamp: a long fan of light that bends like an arm of the spiral, with the day right behind it. */
function beam() {
  const g = new THREE.BufferGeometry(), p: number[] = [], ix: number[] = [], N = 28; for (let i = 0; i <= N; i++) for (const v of [-1, 0, 1]) p.push(i / N, v, 0); for (let i = 0; i < N; i++) for (let j = 0; j < 2; j++) { const a = i * 3 + j; ix.push(a, a + 3, a + 1, a + 1, a + 3, a + 4); } g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); const from = { value: V(0, 0, 0) };
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { ...B, uFrom: from }, vertexShader: /* glsl */ `varying vec2 vU; uniform vec3 uFrom; uniform float uDay; void main(){ vU = position.xy; float r = position.x * 14.5, a = ${SWEEP.from.toFixed(3)} + uDay * ${SWEEP.turn.toFixed(3)} - min(12.5, r) * ${SWEEP.lag} - ${(SWEEP.wide * 0.42).toFixed(3)} + position.y * (0.085 + 0.02 / (0.06 + position.x)) * step(0.001, position.x); vec3 w = uFrom + vec3(cos(a) * r, 0.0, sin(a) * r); w.y = mix(uFrom.y, -0.055 * w.z + 0.35, smoothstep(0.0, 0.75, position.x)); gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0); }`,
    fragmentShader: /* glsl */ `varying vec2 vU; uniform float uDay, uTime; ${NOISE} void main(){ float v = abs(vU.y), k = smoothstep(0.0, 0.03, uDay) * smoothstep(0.98, 0.86, uDay), a = pow(1.0 - v, 1.5) * mix(1.0, 0.30, vU.x) * smoothstep(1.0, 0.7, vU.x) * k * (0.85 + 0.3 * vn(vec2(vU.x * 9.0 - uTime * 0.6, vU.y * 2.0))); vec3 c = mix(vec3(1.0, 0.95, 0.74), vec3(1.0, 0.70, 0.32), v) * a * 0.46; gl_FragColor = vec4(c, 1.0); ${TAIL} }` });
  const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = 6; o.visible = false; o.name = 'beam'; return { o, from };
}

export function build({ bench, group, guests, cast, spray, calm }: Land): Part {
  const T = MORNING_, ray = beam(), all = doors(calm), P = V(0, 0, 0), H = V(0, 0, 0), seat = V(X(SEAT.c), base(SEAT.r), Z(SEAT.r)); group.add(ray.o, all);
  // ---- the hill that is not a hill
  const hy = base(FOOT.P[1]), cup = cast.joint(null, V(X(FOOT.P[0]), hy + CUP.mid, Z(FOOT.P[1]))), grass = cast.joint(null, V(X(FOOT.P[0]), hy, Z(FOOT.P[1]))), wake = new Wake(spray, 0.5, 0.85, 2.4); cast.draw(cup, k => { china(k); for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.28318, b = ((i + 1) / 9) * 6.28318, p = (q: number, r: number) => V(Math.cos(q) * r, 0.512, Math.sin(q) * r), c = C(0x2a5ae0); if (i % 3 !== 2) { tri(k, p(a, 0.17), p(b, 0.17), p(b, 0.22), c, [0, 0, 0], 1); tri(k, p(a, 0.17), p(b, 0.22), p(a, 0.22), c, [0, 0, 0], 1); } } ball(k, 0xf0452a, 0.05, 0, 0.505, 0, 0.3, 1); }).draw(grass, turf); cup.rotation.order = 'YXZ';
  // ---- cups on their way back to the hooks of the market
  const cups = CUPS.map((c, i) => { const [x, z] = i < 4 ? [-0.61 + i * 0.14, 0.17] : [0.15 + (i - 4) * 0.14, 0.23], to = spotOf('7', x, 0.40, z), a = (i / CUPS.length) * 2.6 + 0.5, from = V(X(3.9 + 3.2 * Math.sin(i * 2.2)), 0, Z(3.6 + 1.9 * Math.cos(i * 1.7))), j = cast.joint(null, to.clone()); cast.draw(j, k => { k.add(new THREE.CylinderGeometry(0.058, 0.040, 0.082, 10, 1, true), c, mat(0, -0.02, 0)); k.add(new THREE.CylinderGeometry(0.040, 0.040, 0.004, 10), c, mat(0, -0.06, 0)); k.add(new THREE.TorusGeometry(0.026, 0.008, 4, 8), c, mat(0.066, -0.018, 0)); }); return { j, from, to, a }; });
  // ---- sleepers who sail home and go in by the upper door
  const beds = HOMING.map(h => { const j = cast.joint(); cast.draw(j, k => brass(k, h.col[0], h.col[1], { s: 1.35, lamp: 1.6 }), true); const [c, r] = h.to; return { ...h, j, end: V(X(c), land(c, r) + h.up, Z(r) + 0.12) }; });
  // ---- Aunt Wakeful, on the sea that lies the wrong way up. She is the only one still asleep
  const aunt = cast.joint(null, spotOf('4', 0.08, 1.16, 0.02)); cast.draw(aunt, k => brass(k, 0xff7a4a, 0xfff4dc, { s: 1.15 })); aunt.rotation.y = 0.35;
  // ---- a tablecloth, and the eight sleeves that have shaken it out
  const CLOTH = V(X(1.02), base(5.4), Z(5.4)), ribs: Joint[] = Array.from({ length: 5 }, () => cast.joint(null, V(CLOTH.x, CLOTH.y, CLOTH.z)));
  { const share = (x: number): [number, number, number] => { const v = clamp((x + 0.37) / 0.185, 0, 3.999), i = Math.floor(v); return [ribs[i].no, ribs[i + 1].no, v - i]; }, N = 8, M = 6, q = C(0); cast.draw(x => share(x), k => { const at = (i: number, j: number) => { const x = -0.37 + (i / N) * 0.74, z = -0.30 + (j / M) * 0.60, hang = i === 0 || i === N || j === 0 || j === M ? -0.05 : 0.02; return V(x, hang, z); }; for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { q.set((i + j) % 2 ? 0xfff6e6 : 0xf0452a); const a = at(i, j), b = at(i + 1, j), c = at(i + 1, j + 1), d = at(i, j + 1); tri(k, a, b, c, q, [0, 0, 0], 0.9); tri(k, a, c, d, q, [0, 0, 0], 0.9); }
      // breakfast for whoever comes by
      turn(k, 0x2a5ae0, [[0.05, 0.02], [0.085, 0.05], [0.09, 0.10], [0.05, 0.145], [0, 0.15]], 0, 0.01, -0.05, 12); ball(k, 0xffc040, 0.018, 0, 0.175, -0.05, 1, 0); limb(k, [V(0.08, 0.06, -0.05), V(0.14, 0.09, -0.05), V(0.155, 0.14, -0.05)], 0.018, 0.010, 4, 5, 0x2a5ae0, 0, 1, 0); for (const [x, z, c] of [[-0.25, -0.14, 0xffffff], [-0.22, 0.15, 0xffc030], [0.25, 0.15, 0xffffff], [0.27, -0.12, 0x3ac0a8]] as const) { turn(k, c, [[0.03, 0.02], [0.045, 0.03], [0.052, 0.085], [0.044, 0.085], [0.034, 0.045], [0, 0.045]], x, 0, z, 9); turn(k, 0xffffff, [[0.0, 0.022], [0.075, 0.024], [0.08, 0.032]], x, 0, z, 10); } ball(k, 0xe8a04a, 0.055, 0.12, 0.05, 0.16, 0.65, 1); ball(k, 0xe8a04a, 0.05, 0.05, 0.05, 0.19, 0.65, 1); ball(k, 0xe8a04a, 0.05, -0.08, 0.05, 0.12, 0.65, 1);
      const S: [number, number, RGB][] = [[-0.37, -0.30, 0xe04a24], [-0.37, 0.30, 0x1f9a86], [0.37, -0.30, 0xe8a020], [0.37, 0.30, 0x7a3ab8]]; for (const [x, z, c] of S) for (const e of [0, 0.13]) { const sx = Math.sign(x), sz = Math.sign(z); limb(k, [V(x + sx * 0.02 - sx * e, 0.0, z + sz * e * 0.3), V(x + sx * 0.09 - sx * e * 0.6, -0.04, z + sz * 0.09), V(x + sx * 0.12 - sx * e * 0.5, -0.24, z + sz * 0.13)], 0.034, 0.045, 5, 6, c, 0, 1, 0); ball(k, 0xfff8ea, 0.030, x - sx * e, 0.012, z + sz * e * 0.3, 0.8, 1); } }); }
  // ---- a buoy for each new Old Flame, round the shore; those he has not found keep their caps on
  const buoys = Array.from({ length: FLAMES }, (_, i) => { const a = 2.62 - (i / FLAMES) * 6.28318, c = Math.cos(a), s = Math.sin(a), e = (v: number) => Math.sign(v) * Math.abs(v) ** 0.62, j = cast.joint(null, V(e(c) * 10.15, 0, e(s) * 6.75 - 0.05)), flame = cast.joint(j, V(0, 0.27, 0)); cast.draw(j, k => { turn(k, i % 2 ? 0xe8452e : 0xfff4e0, [[0, -0.06], [0.085, -0.03], [0.095, 0.03], [0.045, 0.09], [0.022, 0.19], [0.034, 0.21], [0, 0.215]], 0, 0, 0, 7); }); cast.draw(flame, k => k.lit(1.25, () => ball(k, 0x1fe8c0, 0.085, 0, 0.03, 0, 1.25, 1))); return { j, flame, x: j.position.x, z: j.position.z, up: false }; });
  bench.L.halo(V(seat.x, seat.y + 1.72, seat.z + 0.3), 1.1, 0xffd890, 0.30, SLOT.lamp);
  let found = 0, set: ((slot: number, to: number) => void) | null = null; const gala = (over: boolean) => { found = over ? count() : 0; return found === FLAMES ? 1 : 0; }; const out: number[] = [];
  return {
    goals(p, to) { set = to; to(SLOT.gala, gala(WEB.over(p))); }, /* the machine tells how many Old Flames he has only after the goals */ rest(p) { const g = gala(WEB.over(p)); set?.(SLOT.gala, g); B.uS.value[SLOT.gala] = g; ray.o.visible = false; out.length = 0; },
    finish(n) {
      if (!n.last) return; const w = n.wait;
      w(SLOT.homeward, T.home); w(SLOT.sit, T.sit); w(SLOT.lamp, T.lamp); w(SLOT.day, T.day); w(SLOT.beam, T.day); w(SLOT.open, T.open); w(SLOT.hooks, T.hooks); w(SLOT.cloth, T.cloth); w(SLOT.buoys, T.buoys); w(SLOT.cup, T.upturned - 1.2); w(SLOT.upturned, T.upturned); w(SLOT.drift, T.drift); w(SLOT.gala, T.ends - 0.6); w(SLOT.hollow, T.ends);
      // Places he left out: she comes to Z by herself, and puts her lamps out there
      if (B.uS.value[SLOT.berth] < 0.5) { w(SLOT.berth, T.day + 1.6); for (let i = 0; i < 3; i++) w(SLOT.decks + i, T.day + 4.1 + i * 0.4); w(SLOT.aground, 0); }
      for (const s of [SLOT.coats, SLOT.buttons]) w(s, 0); n.cue(T.home + 0.5, 'tremble', 2); n.cue(T.home + 2.4, 'tremble', 3); n.cue(T.down, 'sit'); n.cue(T.day, 'beam'); n.cue(T.open + 0.5, 'both-doors'); n.cue(T.open + 1.5, 'both-doors', 1); n.cue(T.open + 2.5, 'both-doors', 2); for (let i = 0; i < CUPS.length; i++) n.cue(T.hooks + hang(i) * 3.0, 'hook-cup', i);
      n.cue(T.ferry, 'horn'); n.cue(T.cloth, 'cloth'); const lights = count(); for (let i = 0; i < lights; i++) n.cue(T.buoys + ((i + 0.5) / FLAMES) * 2.2, 'buoy', i); n.cue(T.upturned, 'last-cup'); n.tell('beam'); n.ends(T.ends);
    },
    update({ S, dt, time, finale }) {
      const t = calm ? 0 : time, over = S[SLOT.beam] > 0 || S[SLOT.open] > 0, plays = finale >= 0 && finale < 90 && !calm, day = B.uDay.value; 
      // her beam
      ray.o.visible = day > 0.001 && day < 0.985 && plays; if (ray.o.visible) ray.from.value.copy(guests.nana.lamp); all.visible = S[SLOT.open] > 0;
      // the cup: a hill, then a cup with its hill beside it, then the right way up and on its way
      const bare = smoothstep(S[SLOT.cup], 0, 1), over_ = smoothstep(S[SLOT.upturned], 0, 1), go = S[SLOT.drift], u = smoothstep(go, 0, 1); along(LANE, u, P, H); const sail = go > 0 ? 1 : 0, x = sail ? P.x : X(FOOT.P[0]), z = sail ? P.z : Z(FOOT.P[1]), sea = seaTop(x, z, time), hop = 0.50 * Math.max(0, 1 - Math.abs(P.x - X(12.1)) / 0.9) * sail * (P.z < Z(5.6) ? 1 : 0), bob = 0.03 * Math.sin(t * 0.9) * over_;
      cup.position.set(x, lerp(hy + CUP.mid, sea + 0.16 + bob, over_) + 0.55 * Math.sin(over_ * Math.PI) + hop, z); cup.rotation.set(Math.PI * over_ + 0.05 * Math.sin(t * 0.8) * over_, 0.4 * over_ + (go > 0 ? 2.2 * u : 0), 0.05 * Math.cos(t * 0.7) * over_); size(cup, lerp(1, 0.74, u)); if (go > 0 && go < 1 && !calm) wake.at(x, z, 0.8);
      grass.position.set(lerp(X(FOOT.P[0]), X(0.98), bare), lerp(hy, base(8.42) + HIGH + 0.10 + 0.02 * Math.sin(t * 0.7), bare) + 0.45 * Math.sin(bare * Math.PI), lerp(Z(FOOT.P[1]), Z(6.55), bare)); grass.rotation.set(0, 1.5 * bare, 0.4 * Math.sin(bare * Math.PI)); size(grass, lerp(1, 0.56, bare));
      // small cups, one after another, in long bows
      cups.forEach((c, i) => { const k = clamp((S[SLOT.hooks] * 2.6 - hang(i) * 3.0 + 1.1) / 1.1, 0, 1), e = smoothstep(k, 0, 1), sway = 0.10 * Math.sin(t * 1.3 + i) * e; size(c.j, k > 0 ? lerp(1.9, 1.15, e) : 0); if (k <= 0) return; c.j.position.lerpVectors(c.from, c.to, e); c.j.position.y = lerp(seaTop(c.from.x, c.from.z, time), c.to.y, e) + 1.5 * Math.sin(e * Math.PI); c.j.rotation.set(0, 0, k < 1 ? e * 6.28318 : sway + 0.5); });
      // beds
      const o = S[SLOT.open]; if (o > 0 && o < 1) cast.busy(true); beds.forEach((b, i) => { const k = clamp((o - 0.04 - i * 0.045) / 0.56, 0, 1), swim = smoothstep(k, 0, 0.62), rise = smoothstep(k, 0.55, 1); size(b.j, k > 0 && k < 1 ? 1 - 0.85 * smoothstep(k, 0.88, 1) : 0); if (k <= 0 || k >= 1) { if (k >= 1 && !out.includes(i)) { out.push(i); if (plays) for (let q = 0; q < 3; q++) spray.spark(b.end.x + (spray.chance() - 0.5) * 0.3, b.end.y + spray.chance() * 0.2, b.end.z + 0.1, 0.12, 0.8, 0.3); } return; } const [a, r] = b.from, near = [X(lerp(a, b.to[0], 0.62)), Z(lerp(r, b.to[1], 0.62))], px = lerp(lerp(X(a), near[0], swim), b.end.x, rise), pz = lerp(lerp(Z(r), near[1], swim), b.end.z, rise); b.j.position.set(px, lerp(seaTop(px, pz, time) + 0.03, b.end.y, rise) + 0.55 * Math.sin(rise * Math.PI), pz); b.j.rotation.set(0, Math.atan2(-(near[1] - Z(r)), near[0] - X(a)), 0.12 * Math.sin(k * 14) * (1 - rise) + 0.25 * Math.sin(rise * Math.PI)); });
      // Aunt Wakeful sleeps on, whoever else is up
      size(aunt, over && S[st('4')] >= 2 ? smoothstep(o, 0.3, 0.6) : 0); aunt.position.y = spotOf('4', 0, 1.18, 0).y + 0.012 * Math.sin(t * 1.0); if (o > 0.6 && !calm && spray.chance() < dt * 0.55) spray.puff(aunt.position.x - 0.18, aunt.position.y + 0.22, aunt.position.z, 0.07, 2.6, 0.06, 0.16, 0.7);
      // the cloth: it flies up, and lies down from one end to the other
      const cl = S[SLOT.cloth]; ribs.forEach((j, i) => { const k = clamp(cl * 1.5 - i * 0.125, 0, 1), e = smoothstep(k, 0, 1); size(j, cl > 0 ? 1 : 0); j.position.set(CLOTH.x - i * 0.185 * (1 - smoothstep(cl, 0, 0.5)), CLOTH.y + 0.10 + 0.55 * Math.sin(e * Math.PI) + 0.014 * Math.sin(t * 1.4 + i * 1.1), CLOTH.z + (i - 2) * 0.045); j.scale.x = Math.max(1e-4, cl > 0 ? 1 : 0); });
      // buoys
      const b = S[SLOT.buoys]; buoys.forEach((q, i) => { const k = clamp((b * (FLAMES + 5) - i) / 5, 0, 1); size(q.j, k > 0 ? 1.55 * (smoothstep(k, 0, 0.7) + 0.25 * Math.sin(k * Math.PI)) : 0); if (k > 0) { q.j.position.y = seaTop(q.x, q.z, time) + 0.02; q.j.rotation.set(0.10 * Math.sin(t * 0.9 + i), 0, 0.10 * Math.cos(t * 0.8 + i * 1.7)); } const on = i < found && k > 0.5; size(q.flame, on ? 1 : 0); if (on && !q.up && plays) spray.spark(q.x, q.j.position.y + 0.34, q.z, 0.26, 0.9, 0.12, 1); q.up = on; });
      // every one of them: the ferry goes round the lane again, for the pleasure of it
      if (S[SLOT.gala] > 0 && S[SLOT.berth] > 0.99 && !calm) { const f = guests.ferry, w = ((time * 0.016) % 1) * 2, v = w > 1 ? 2 - w : w, e = smoothstep(v, 0, 1); along(ROUND, e, P, H); if (w > 1) H.negate(); const g = f.group; g.position.set(lerp(X(BERTHS[2][0]), P.x, 1), seaTop(P.x, P.z, time), P.z); const yaw = Math.atan2(-H.z, H.x), rest = 0.10 + (w > 1 ? Math.PI : 0), m = smoothstep(Math.min(v, 1 - v), 0.0, 0.05); g.rotation.y = rest + Math.atan2(Math.sin(yaw - rest), Math.cos(yaw - rest)) * m; f.going = m * 0.6; }
      if (plays && S[SLOT.sit] >= 0.86 && S[SLOT.sit] < 0.90 && spray.chance() < 0.5) spray.ring(seat.x, seat.z + 0.1, 0.9, 2.6, 1.9, 0.8);
    },
    // He makes room for her, and looks up.
    person({ finale: t }, { hero, crumb, shadow }) { if (t < 0 || t > 60) return; const k = smoothstep(t, 2.0, 2.8) * (1 - smoothstep(t, MORNING_.open + 0.2, MORNING_.open + 1.0)); if (k <= 0) return; const hop = 0.10 * Math.abs(Math.sin(k * 9.42)) * (k < 1 ? 1 : 0); for (const o of [hero, crumb, shadow]) { o.position.x -= 1.02 * k; o.position.z += 0.20 * k; o.position.y -= 0.13 * k; } hero.position.y += hop; crumb.position.y += hop; hero.rotation.y = lerp(hero.rotation.y, 1.75, k); },
    // From outside, along the water, with her; near, while she looks for the soft place and sits, and nothing happens; and then back, as far as it goes, for the beam.
    eye({ finale }, e) {
      if (finale < 0 || finale > 60) return; const t = finale, up = tall(), her = guests.nana.group.position, on = smoothstep(t, 0.1, 1.6) * (1 - smoothstep(t, T.day + 0.15, T.day + 2.6)), close = smoothstep(t, 2.6, T.sit + 0.9), y = lerp(0.5, 0.95, close);
      nearer(e, on, { x: lerp(lerp(her.x, seat.x, 0.55), seat.x, close), y: seat.y + y, z: lerp(lerp(her.z, seat.z, 0.55), seat.z, close) }, lerp(lerp(0.56, 0.80, up), lerp(0.27, 0.42, up), close), lerp(e.tip, 0.50, close * 0.9 + 0.1)); e.yaw -= 0.10 * on * (1 - close) * (1 - up);
      // an upright phone shows a third of the board: for the morning it sees all of it
      const wide = up * smoothstep(t, T.day + 0.3, T.day + 2.8) * (1 - smoothstep(t, T.ends - 1.5, T.ends)); e.far *= lerp(1, 1.85, wide); e.x = lerp(e.x, 0.1, wide); e.z = lerp(e.z, 0.6, wide);
    },
  };
}
/** When a cup arrives at its hook, 0 to 1 of a second and a bit. */
const hang = (i: number) => 0.34 + i * 0.07;
/** The ferry's round for pleasure, there and back again. */
const ROUND: Way = [BERTHS[2], [11.6, 7.7], [13.7, 7.6], [14.5, 6.6], [13.6, 5.1], [12.7, 4.3], [11.6, 3.15]];

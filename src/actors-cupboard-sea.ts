/** What moves by the time alone: a spoon that leaps out of the water like a fish, an umbrella that swims, a harbour lamp that nods off on its rope. docs/world3/plan.md 6.5. */
import * as THREE from 'three';
import { lathe } from './art';
import { at, clamp, damp, smooth } from './actors-kit';
import { faces, light, rig, sew, sheet, type Joint, type Piece, type V3 } from './actors-cupboard-kit';
import type { Make } from './actors-cupboard-walkers';
import { METAL, glowMat, gp, taper } from './props-kit';
import { LAMP, SPOON, brollyShut, brollyTime, lampAwake, spoonFrom, spoonLive, spoonTime } from './sim-cupboard';
import { ease } from './sim-base';
import { level } from './level';

const TAU = Math.PI * 2;
/** One geometry for each look, made when the first of them is needed and forgotten with the level. */
const kept = new Map<string, THREE.BufferGeometry>();
const once = (key: string, make: () => THREE.BufferGeometry) => { let g = kept.get(key); if (!g) { g = make(); kept.set(key, g); g.addEventListener('dispose', () => kept.delete(key)); } return g; };

/* ------------------------------------------------------------------ spoon: its bowl goes first, with a drop of light in it that it would hate to spill */

const S: Joint[] = [[-1, 0, 0, 0], [0, 0, 0.02, 0], [0, 0, -0.16, 0], [2, 0, -0.42, 0], [3, 0, -0.68, 0], [1, 0, 0.36, 0.0]];
/** The rim of the bowl: an egg, pointed a little at its tip. */
const egg = (a: number): [number, number] => { const s = Math.sin(a), c = Math.cos(a); return [0.275 * s * (1 - 0.1 * c), 0.36 + 0.37 * c + 0.012 * Math.cos(2 * a)]; };
function spoonGeometry() {
  const out: Piece[] = [], copper = 0xe8742a, gold = 0xffd078, bowl = (z: (k: number) => number, back: boolean) => sheet((u, v) => { const [x, y] = egg((back ? -1 : 1) * u * TAU), k = v; return [x * k, 0.36 + (y - 0.36) * k, z(k)]; }, 30, 7);
  out.push([gp(bowl(k => -0.15 * (1 - k * k), true), 0xd8642a, METAL * 0.75), 1], [gp(bowl(k => -0.185 * (1 - Math.pow(k, 2.6)) - 0.004, false), (x, y, _z, o) => { o.set(0xf08a34).lerp(new THREE.Color(0x7a2414), 1 - smooth(Math.hypot(x / 0.27, (y - 0.36) / 0.37), 0.35, 1)); }, 0.2), 1]);
  const rim = Array.from({ length: 30 }, (_, i) => { const [x, y] = egg((i / 30) * TAU); return new THREE.Vector3(x, y, 0); }); out.push([gp(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rim, true), 56, 0.021, 7, true), copper, METAL * 0.7), 1]);
  // The handle: thin at the neck, and at its end broad, with a rim and a small shell on it.
  const hold = (_x: number, y: number): [number, number, number] => { const f = clamp((0.02 - y) / 0.26, 0, 2.999), k = Math.floor(f); return [k ? k + 1 : 1, k + 2, smooth(f - k, 0, 1)]; }, wide = (u: number) => 0.034 + 0.02 * Math.exp(-u * 18) + 0.075 * Math.pow(smooth(u, 0.45, 0.86), 1.3) * (1 - Math.pow(clamp((u - 0.8) / 0.2, 0, 1), 3) * 0.9);
  const stem = (deep: number, side: number) => sheet((u, v) => { const y = 0.03 - v * 0.96, w = wide(v), q = (u * 2 - 1) * side; return [q * w, y, -0.03 + deep * Math.sqrt(Math.max(0, 1 - q * q)) * side + 0.05 * Math.sin(v * 2.6)]; }, 8, 26);
  out.push([gp(stem(0.028, 1), copper, METAL * 0.75), hold], [gp(stem(0.028, -1), copper, METAL * 0.75), hold]);
  for (const k of [-2, -1, 0, 1, 2]) out.push([gp(taper([[k * 0.006, -0.84, 0.045], [k * 0.019, -0.76, 0.05], [k * 0.03, -0.69 - Math.abs(k) * 0.014, 0.046]], u => 0.011 * (0.35 + u), 6, 5), gold, 0.3), 4, true]);
  out.push([gp(at(new THREE.SphereGeometry(0.03, 10, 7), 0, -0.86, 0.042, 1, 1, 0.6), gold, 0.3), 4, true], [gp(at(new THREE.TorusGeometry(0.046, 0.014, 6, 16), 0, -0.02, 0.0, 1, 1, 1, Math.PI / 2), gold, METAL * 0.8), 1, true]);
  // The drop: two warm lights swim in it, as they do in everybody here.
  out.push([gp(at(new THREE.SphereGeometry(0.135, 16, 12), 0, 0.36, 0, 1, 1.05, 0.72), 0xffb84a, 1.25), 5, true]); for (const s of [1, -1]) out.push([light(s * 0.05, 0.385, 0.088, 0.026, 0xfff6dc, 3.6, 1.25), 5, true]); return sew(out);
}
export const makeSpoon: Make = (i, sp, air) => {
  const { m, b } = rig(once('spoon', spoonGeometry), glowMat({ min: 1, rim: 0.7 }, { roughness: 0.4, side: THREE.DoubleSide, envMapIntensity: 2.2 }), S, 1.7); let ang = 0, tail = 0, tailV = 0, roll = 0, was = false, drip = 0, gone = false, fell = 0, fx = 0, fy = 0, fvx = 0, fvy = 0, rung = false, ax = 0;
  const splash = (x: number, y: number, n: number, force: number) => { for (let k = 0; k < n; k++) air.drops.add(x + (Math.random() - 0.5) * 0.4, y, 0.4, (Math.random() - 0.5) * 3.4 * force, (2.4 + Math.random() * 3.4) * force, 0.035 + Math.random() * 0.045, k % 3 ? 0xfff0d8 : 0xffd070, 1.3, 0.75); for (let k = 0; k < 3; k++) air.rings.add(x, y, 1.0 + k * 0.45, 0.9, 0xffe8c0, 0.7, k * 0.13); };
  return {
    mesh: m,
    reset() { was = gone = rung = false; tail = tailV = fell = 0; },
    update(s, f, e) {
      const t = f.time, dt = Math.min(f.dt, 0.04), every = sp.every ?? SPOON.every, [n, k] = spoonTime(sp, s.t), out = e.alive && !!e.roam && k < SPOON.air, rest = every - k, live = spoonLive(s, sp), over = (sp.over ?? SPOON.over) + SPOON.dip;
      if (!e.alive) {
        // Knocked out of its leap it tumbles back and is not seen again until he has been set down somewhere.
        if (!gone) { gone = true; fx = e.x; fy = e.y; fvx = (e.vx || 1) * -1.5; fvy = 3; splash(fx, fy, 7, 0.8); } fell += dt; fvy -= 22 * dt; fx += fvx * dt; fy += fvy * dt; ang += dt * 7; const water = sp.y - 0.4; if (fy < water && fvy < 0 && live) { if (fvy < -2) splash(fx, sp.y, 8, 0.8); fvy *= 0.2; fvx *= 0.8; fy = Math.max(fy, water - fell); } m.position.set(fx, fy, 0); b[0].rotation.set(0, 0, ang); m.visible = fell < 2.4; return;
      }
      gone = false; fell = 0; const [way, from] = spoonFrom(sp, k < every / 2 ? n : n + 1); let x: number, y: number, a: number, lean = 0;
      if (out) { const u = k / SPOON.air, vx = (2 * sp.range * way) / SPOON.air, vy = (over * 4 * (1 - 2 * u)) / SPOON.air; x = e.x; y = e.y; a = Math.atan2(vy, vx) - Math.PI / 2; lean = 0.5; ax = 1; drip += dt; if (drip > 0.045) { drip = 0; const l = 0.75; air.drops.add(x + Math.sin(a) * l, y - Math.cos(a) * l, 0.15, vx * 0.25 + (Math.random() - 0.5), vy * 0.25, 0.03 + Math.random() * 0.03, Math.random() < 0.5 ? 0xffd070 : 0xfff2dc, 1.4, 0.55); } }
      else {
        // Under water it glides to where it will come up, and then rises: whoever looks down sees it before the ring.
        const go = ease((k - SPOON.air) / Math.max(0.1, every - SPOON.air - 1.0)), end = spoonFrom(sp, n)[1] + spoonFrom(sp, n)[0] * 2 * sp.range, up = live ? ease(1 - rest / 0.9) : 0; x = end + (from - end) * go; if (sp.range === 0) x = sp.x + Math.sin(t) * 0.2; y = sp.y - (live ? 1.45 : 2.2) + Math.sin(t * 2.2 + i) * 0.12 + up * 0.45; const dive = 1 - ease((k - SPOON.air) / 0.5); y += dive * 1.0; ax = 0;
        a = dive > 0 ? -way * -1 * 0 + (-Math.sign(spoonFrom(sp, n)[0]) * (Math.PI - 0.5)) * dive + (1 - dive) * -way * 0.5 : -way * (0.55 - up * 0.35); a += Math.sin(t * 3 + i) * 0.1;
        if (rest < SPOON.ring && e.roam) { if (!rung) { rung = true; for (let q = 0; q < 4; q++) air.rings.add(from, sp.y, 0.55 + q * 0.32, 0.62, 0xffd070, 1.3, q * 0.12); } if (Math.random() < dt * 26) air.drops.add(from + (Math.random() - 0.5) * 0.4, sp.y, 0.4, (Math.random() - 0.5) * 0.8, 1 + Math.random() * 1.4, 0.03, 0xfff0d0, 1.4, 0.4); } else rung = false;
      }
      if (out !== was) { if (Math.abs(e.y - sp.y) < 1.4 || out) splash(out ? from : x, sp.y, 11, 1); tailV += out ? 9 : -6; } was = out;
      m.visible = true; m.scale.setScalar(1.12); m.position.set(x, y, out ? 0 : -0.25); const d = Math.atan2(Math.sin(a - ang), Math.cos(a - ang)); ang += d * (1 - Math.exp(-(out ? 26 : 7) * dt)); roll = damp(roll, lean, 6, dt); b[0].rotation.set(0, 0, ang); b[0].position.set(Math.sin(ang) * 0.3, -Math.cos(ang) * 0.3, 0);
      // The hollow side is towards us, tipped a little upwards; the tail beats.
      b[1].rotation.set(0, -way * roll, 0); tailV += (-tail * 90 - tailV * 5) * dt; tail += tailV * dt; const beat = out ? Math.sin(t * 15) * 0.13 + tail * 0.14 : Math.sin(t * 5 + i) * 0.15; b[2].rotation.set(0, 0, beat); b[3].rotation.set(0, 0, beat * 1.5 - way * 0.05); b[4].rotation.set(0, 0, beat * 2.2);
      // The drop lags behind, runs up to the rim, and stays in after all.
      const g = out ? 0.1 : 0.03, gx = Math.sin(t * 9) * 0.035 + g * Math.sin(ang), gy = -g * Math.cos(ang) + Math.cos(t * 7) * 0.02; b[5].position.set(gx, 0.34 + gy, 0.02 + 0.03 * ax); b[5].rotation.set(0, 0, -ang * 0.92); const wob = 1 + Math.sin(t * 12) * 0.05; b[5].scale.set(wob, 2 - wob, 1);
    },
  };
};

/* ------------------------------------------------------------------ umbrella: it shuts, shoots up, opens, and lets itself sink */

const GORES: [a: number, b: number, hem: number][] = [[0xee3c26, 0xfff0d8, 0xb01c18], [0x2458e8, 0xfff0d8, 0x1a2c98], [0xf8a818, 0xfff0d8, 0xb85a10], [0x10a8a0, 0xfff0d8, 0x0a5a70], [0xf0559a, 0xfff0d8, 0x9a2468]];
const HUB = 0.6, RIBS = 8, R = 0.77;
export const U: Joint[] = [[-1, 0, 0, 0], ...Array.from({ length: RIBS }, (): Joint => [0, 0, HUB, 0]), [0, 0, 0.14, 0], [0, 0, 0, 0]];
const dome = (u: number): [number, number] => [(R * Math.sin(u * 1.36)) / Math.sin(1.36), HUB - 0.4 * (1 - Math.cos(u * 1.5))];
const brollyGeometry = (look: number) => sew(brollyPieces(...GORES[look]));
/** An umbrella: joint 0 its stick, 1 to 8 its ribs, 9 its eyes. The black ones (actors-cupboard-more.ts) are made of the same. */
export function brollyPieces(ca: number, cb: number, hem: number, eye = 0xffdc90) {
  const out: Piece[] = [], G = 6, V = 8, N = RIBS * G, at0 = (f: number, u: number, k = 1): V3 => { const a = (f / RIBS) * TAU, q = f - Math.floor(f), sag = Math.sin(q * Math.PI), [r, y] = dome(u), rr = r * (1 - 0.13 * sag * u * u) * k; return [Math.sin(a) * rr, y + (0.07 * sag * u * u) * k, Math.cos(a) * rr]; };
  const cloth = sheet((u, v) => at0(u * RIBS, 0.02 + v * 0.98), N, V); { const p = cloth.attributes.position, n = cloth.attributes.normal; for (let j = 0; j <= V; j++) { const a = j * (N + 1), b = a + N; n.setXYZ(b, n.getX(a), n.getY(a), n.getZ(a)); } for (let i = 0; i < p.count; i++) if (n.getY(i) < 0) n.setXYZ(i, -n.getX(i), -n.getY(i), -n.getZ(i)); }
  const seat = Array.from(cloth.index!.array, q => ((q % (N + 1)) / N) * RIBS); let c = 0;
  out.push([faces(cloth, (_x, _y, _z, k, o) => { const col = Math.floor((k % (N * 2)) / 2), row = Math.floor(k / (N * 2)); o.set(row === V - 1 ? hem : Math.floor(col / G) % 2 ? cb : ca); }, (_x, _y, _z, k) => (Math.floor(k / (N * 2)) === V - 1 ? 0.12 : 0.2)), () => { const f = seat[c++], i = Math.floor(f) % RIBS; return [1 + i, 1 + ((i + 1) % RIBS), f - Math.floor(f)]; }]);
  for (let i = 0; i < RIBS; i++) { const pts = [0.06, 0.4, 0.75, 1].map(u => { const [x, y, z] = at0(i, u, 0.985); return [x, y - 0.012, z] as V3; }), [x, y, z] = at0(i, 1.0); out.push([gp(taper(pts, () => 0.011, 7, 4), 0xc88a40, METAL * 0.6), 1 + i, true], [gp(new THREE.SphereGeometry(0.031, 8, 6).translate(x * 1.015, y - 0.01, z * 1.015), 0xffc860, 0.7), 1 + i]); const [mx, my, mz] = at0(i, 0.55, 0.97); out.push([gp(taper([[mx, my, mz], [0, HUB - 0.36, 0]], () => 0.008, 2, 3), 0xc88a40, METAL * 0.5), (_x, py) => [0, 1 + i, smooth(py, HUB - 0.36, my)], true]); }
  // A stick of dark wood, a brass tip, a handle bent like a question.
  out.push([gp(taper([[0, HUB + 0.24, 0], [0, 0.1, 0], [0, -0.42, 0]], () => 0.026, 4, 8), 0x7a3a2a, 0.06), 0], [gp(lathe([[0.001, HUB + 0.32], [0.018, HUB + 0.24], [0.03, HUB + 0.08], [0.062, HUB + 0.04], [0.085, HUB - 0.01], [0.001, HUB - 0.02]], 12), 0xffa224, METAL * 0.7), 0], [gp(taper([[0, -0.4, 0], [0, -0.56, 0], [0.03, -0.68, 0], [0.13, -0.73, 0], [0.22, -0.67, 0], [0.235, -0.57, 0]], u => 0.038 * (1 - 0.2 * u), 16, 9), 0xc8582a, 0.1), 0], [gp(at(new THREE.TorusGeometry(0.038, 0.014, 6, 12), 0, -0.41, 0, 1, 1, 1, Math.PI / 2), 0xffc850, 0.5), 0, true], [gp(new THREE.SphereGeometry(0.04, 8, 6).translate(0.235, -0.555, 0), 0xffa224, METAL * 0.7), 0, true]);
  // Under the cloth it is warm, and two lights look out.
  out.push([gp(new THREE.CylinderGeometry(0.052, 0.04, 0.1, 10).translate(0, HUB - 0.36, 0), 0xffa224, METAL * 0.7), 0, true]); for (const s of [1, -1]) out.push([light(s * 0.115, 0.1, 0.2, 0.05, eye, 2.5, 1.2), 9, true]);
  return out;
}
const axis = new THREE.Vector3();
export const makeBrolly: Make = (i, sp, air) => {
  const look = i % GORES.length, { m, b } = rig(once(`brolly${look}`, () => brollyGeometry(look)), glowMat({ min: 1, rim: 0.35 }, { roughness: 0.7, side: THREE.DoubleSide }), U, 1.7); let shake = 9, wasShut = false, dead = 0, was = true, sway = 0, last = 0, spinY = 0, bub = 0, sunk = 0, floor = -99;
  return {
    mesh: m,
    reset() { shake = 9; wasShut = false; dead = sunk = 0; was = true; },
    update(s, f, e) {
      const t = f.time + i * 1.3, dt = Math.min(f.dt, 0.04), k = brollyTime(sp, s.t, i), h = s.noon?.tide?.h, dry = h === undefined || e.y - sunk > h - 0.2; let shut = e.alive ? brollyShut(k) : 1;
      if (was && !e.alive) for (let q = 0; q < 8; q++) air.drops.add(e.x, e.y + 0.4, 0.3, (Math.random() - 0.5) * 5, 1 + Math.random() * 3, 0.04, 0xfff0d8, 1.4, 0.6);
      // Shut for good, it sinks to whatever is below and lies there.
      if (was && !e.alive) { sunk = 0; floor = -99; for (const o of level.solids) { const top = o.y + o.h; if (e.x > o.x && e.x < o.x + o.w && top < e.y + 0.3) floor = Math.max(floor, top); } } if (!e.alive) sunk = Math.min(sunk + (dry ? 2.8 : 1.1) * dt * dead, Math.max(0, e.y - floor - 0.22), 14); was = e.alive;
      // It has opened: it shakes itself dry, all round.
      if (wasShut && shut < 0.45) { shake = 0; for (let q = 0; q < 14; q++) { const a = (q / 14) * TAU; if (dry) air.drops.add(e.x + Math.cos(a) * 0.6, e.y + 0.35, Math.sin(a) * 0.5, Math.cos(a) * 4.4, 1.2 + Math.random() * 1.6, 0.035 + Math.random() * 0.025, 0xfff4e0, 1.3, 0.5); else air.drops.add(e.x + Math.cos(a) * 0.5, e.y + 0.3, Math.sin(a) * 0.5, Math.cos(a) * 1.5, 0.6, 0.03 + Math.random() * 0.03, 0xffe8e0, 1.1, 1, -2.4, 2); } } if (shut > 0.9) wasShut = true; else if (shut < 0.45) wasShut = false; shake += dt;
      const shiver = shake < 0.55 ? Math.sin(shake * 62) * (1 - shake / 0.55) : 0, v = (e.y - last) / Math.max(dt, 1e-3); last = e.y; sway = damp(sway, shut < 0.5 ? 1 : 0, 3, dt); dead = damp(dead, e.alive ? 0 : 1, 2.2, dt);
      if (!dry && shut > 0.6 && e.alive) { bub += dt; if (bub > 0.09) { bub = 0; air.drops.add(e.x + (Math.random() - 0.5) * 0.3, e.y - 0.6, 0.1, (Math.random() - 0.5) * 0.5, 0.2, 0.025 + Math.random() * 0.03, 0xffe8e0, 1, 0.9, -2.5, 1.5); } }
      spinY = shiver * 0.35 + Math.sin(t * 0.5) * 0.25; m.position.set(e.x + Math.sin(t * 1.4) * 0.07 * sway, e.y - sunk, 0); m.visible = sunk < 14; m.rotation.set(-0.24 * (1 - shut) * (1 - dead), spinY, Math.sin(t * 1.4 + 0.7) * 0.13 * sway + shiver * 0.1 + dead * 1.45); m.scale.set(1, 1 + clamp(v * 0.025, -0.05, 0.13), 1);
      // It is let go from the hub: every rib falls by itself, and springs a little when it opens.
      for (let q = 0; q < RIBS; q++) { const a = (q / RIBS) * TAU, over = shake < 0.8 ? Math.sin(shake * 17) * 0.13 * (1 - shake / 0.8) : 0, breath = (1 - shut) * Math.sin(t * 2.6 + 0.3 * q) * 0.035; b[1 + q].quaternion.setFromAxisAngle(axis.set(Math.cos(a), 0, -Math.sin(a)), shut * 0.93 - over + breath); }
      const peep = 1 - smooth(shut, 0.1, 0.6); b[9].position.set(clamp((f.hx - e.x) * 0.012, -0.05, 0.05), 0.14, 0); b[9].scale.set(1, e.alive ? Math.max(0.02, peep) * (Math.sin(t * 1.1) > 0.98 ? 0.1 : 1) : 0.05, 1);
    },
  };
};

/* ------------------------------------------------------------------ harbour lamp: it nods off on its rope and starts up when the quay is shaken */

const L: Joint[] = [[-1, 0, 0, 0], [0, 0, 0, 0], [1, 0, 0.3, 0], [1, 0, -0.06, 0.2]];
function lampGeometry(look: number) {
  const out: Piece[] = [], brass = 0xffa224, hood = [0xe23a24, 0x1c50c8, 0x108a80][look], glass = [0xffa030, 0xffb040, 0xffa838][look];
  // Below: a brass bowl. In the middle: warm glass behind bars. Two flames, one beside the other.
  out.push([gp(lathe([[0.001, -0.42], [0.05, -0.41], [0.07, -0.37], [0.16, -0.35], [0.25, -0.3], [0.27, -0.25], [0.24, -0.22], [0.001, -0.21]], 20), brass, METAL * 0.75), 1], [gp(lathe([[0.2, -0.23], [0.265, -0.13], [0.28, 0], [0.26, 0.13], [0.2, 0.22]], 20), (_x, y, _z, o) => { o.set(glass).lerp(new THREE.Color(0xff6a20), smooth(Math.abs(y), 0.02, 0.24) * 0.75); }, 0.8), 1]);
  for (let i = 0; i < 6; i++) { const a = ((i + 0.5) / 6) * TAU, s = Math.sin(a), c = Math.cos(a); out.push([gp(taper([[s * 0.22, -0.24, c * 0.22], [s * 0.292, -0.1, c * 0.292], [s * 0.3, 0.03, c * 0.3], [s * 0.225, 0.23, c * 0.225]], () => 0.015, 8, 5), brass, METAL * 0.75), 1]); } out.push([gp(at(new THREE.TorusGeometry(0.297, 0.015, 6, 26), 0, 0, 0, 1, 1, 1, Math.PI / 2), brass, METAL * 0.75), 1, true]);
  for (const s of [1, -1]) out.push([gp(lathe([[0.001, 0.12], [0.012, 0.07], [0.032, 0.02], [0.044, -0.025], [0.03, -0.06], [0.001, -0.07]], 10).scale(1, 1, 0.6).translate(s * 0.085, -0.02, 0.262), 0xfff0b8, 3), 3, true]);
  // The hood, which is its eyelid too: asleep it has slipped down over the glass.
  out.push([gp(lathe([[0.36, 0.17], [0.375, 0.2], [0.34, 0.235], [0.25, 0.31], [0.16, 0.37], [0.125, 0.43]], 22), hood, 0.14), 2], [gp(lathe([[0.12, 0.24], [0.12, 0.42], [0.165, 0.435], [0.165, 0.455], [0.12, 0.5], [0.05, 0.53], [0.001, 0.535]], 18), brass, METAL * 0.75), 1], [gp(at(new THREE.TorusGeometry(0.365, 0.02, 6, 26), 0, 0.185, 0, 1, 1, 1, Math.PI / 2), brass, METAL * 0.7), 2], [gp(at(new THREE.TorusGeometry(0.075, 0.018, 6, 16), 0, 0.59, 0), brass, METAL * 0.75), 1]);
  // The rope, three strands, as long as it has to be: its upper end belongs to the hook.
  for (let q = 0; q < 3; q++) { const pts: V3[] = []; for (let k = 0; k <= 40; k++) { const u = k / 40, a = u * 34 + (q / 3) * TAU; pts.push([Math.cos(a) * 0.021, 0.62 + u, Math.sin(a) * 0.021]); } out.push([gp(taper(pts, () => 0.022, 80, 4), q ? 0xf0d0a0 : 0xe0603a, 0.12), (_x, y) => [1, 4, clamp(y - 0.62, 0, 1)]]); } out.push([gp(at(new THREE.TorusGeometry(0.06, 0.02, 6, 14), 0, 1.62, 0), brass, METAL * 0.7), 4]);
  return sew(out);
}
export const makeLamp: Make = (i, sp, air) => {
  const look = i % 3, mat = glowMat({ min: 1, rim: 0.4 }, { roughness: 0.45, side: THREE.DoubleSide, envMapIntensity: 1.5 }), { m, b } = rig(once(`lamp${look}`, () => lampGeometry(look)), mat, [...L, [-1, 0, 1.62, 0]], 6); let awake = 0, jump = 0, jumpV = 0, dead = 0, was = true, on = false, tw = 0, a = 0, av = 0;
  return {
    mesh: m,
    reset() { awake = jump = jumpV = dead = 0; was = true; on = false; mat.glow.value = 1; },
    update(s, f, e) {
      const t = f.time + i * 1.9, dt = Math.min(f.dt, 0.04), up = lampAwake(sp, s), long = sp.cord ?? LAMP.cord;
      // Its hook goes with the quay it hangs on; if the rule knows nothing of that, it stays.
      let ox = sp.x, oy = sp.y; const q = sp.hangs; if (q !== undefined && s.noon?.x[q] !== undefined) { const nx = ox + s.noon.x[q], ny = oy + s.noon.y[q]; if (!e.alive || Math.abs(Math.hypot(e.x - nx, e.y - ny) - long) <= Math.abs(Math.hypot(e.x - ox, e.y - oy) - long)) { ox = nx; oy = ny; } }
      const now = Math.atan2(e.x - ox, oy - e.y);
      // Put out, it swings to rest by itself.
      if (e.alive) { av = clamp((now - a) / Math.max(dt, 1e-3), -4, 4); a = now; } else { av += (-14 * a - 1.1 * av) * dt; a += av * dt; } const x = e.alive ? e.x : ox + Math.sin(a) * long, y = e.alive ? e.y : oy - Math.cos(a) * long, dx = x - ox, dy = oy - y;
      // Asleep, it hangs there with its hood over its eyes and its head sinks, and sinks, and starts up again.
      if (up && !on && e.alive) { jumpV = 6; for (let q = 0; q < 6; q++) air.drops.add(e.x, e.y, 0.3, (Math.random() - 0.5) * 5, 1 + Math.random() * 3, 0.03, 0xffc860, 2, 0.5, 6); } on = up; awake = damp(awake, up && e.alive ? 1 : 0, up ? 16 : 1.2, dt); jumpV += (-jump * 180 - jumpV * 9) * dt; jump += jumpV * dt;
      if (was && !e.alive) for (let q = 0; q < 10; q++) air.drops.add(e.x, e.y + 0.2, 0.3, (Math.random() - 0.5) * 4, 1 + Math.random() * 3, 0.035, q % 2 ? 0xffb040 : 0xfff0c0, 1.8, 0.8, 4, 1.5); was = e.alive; dead = damp(dead, e.alive ? 0 : 1, 5, dt);
      const doze = (t * 0.32) % 1, nod = (1 - awake) * (e.alive ? smooth(doze, 0, 0.86) - smooth(doze, 0.86, 0.93) : 0.9), fl = 1 + 0.05 * Math.sin(t * 13) + 0.04 * Math.sin(t * 21.7);
      m.position.set(x, y, 0); tw = damp(tw, Math.sin(t * 0.8) * 0.3, 2, dt); m.rotation.set(0, 0, 0); b[0].rotation.set(0, 0, a * 0.8); b[1].rotation.set(nod * 0.24, tw, nod * 0.1 * Math.sin(i + 1)); b[1].position.set(0, jump * 0.35, 0);
      b[4].position.set(-dx, dy, 0); b[4].rotation.set(0, 0, a); mat.glow.value = (0.42 + 0.6 * awake) * (1 - dead * 0.85) * fl;
      const lid = (1 - awake) * (0.5 + 0.5 * nod) + dead; b[2].position.set(0, 0.3 - Math.min(1, lid) * 0.12 + jump * 0.7, lid * 0.03); b[2].rotation.set(lid * 0.2, 0, 0); const eye = Math.max(0.03, awake * (1 - dead) + (1 - awake) * (1 - dead) * (0.34 - 0.24 * nod)); b[3].scale.set(1.15 - 0.15 * eye, eye * fl * 1.1, 1);
    },
  };
};


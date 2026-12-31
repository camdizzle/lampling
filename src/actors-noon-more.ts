/** More of The Long Noon's folk: sunbeams that hop, mooncutters, paving stones with somebody under them, paper fish, dressmaker's dummies and cowries. And what stands about or drifts here: dust devils, sand that gives way, nights that got loose, quills that shoot, and the sun itself.
 * Their rules stand in sim-glint.ts, sim-airy.ts, sim-cold.ts, sim-dusk.ts and sim-roly.ts. The models look along +x, with their feet at y = 0. */
import * as THREE from 'three';
import { J, Lot, ball, createFolk, eyes, feet, walk, type Maker } from './actors-airy';
import { coldFixtures } from './actors-cold';
import { sheet, type Piece } from './actors-cupboard-kit';
import { clamp, damp, smooth } from './actors-kit';
import { halo, lathe, merge, noise } from './art';
import type { Actors, Frame } from './contracts';
import { level, type Spawn } from './level';
import { gp, taper } from './props-kit';
import { inkMat } from './props-noon';
import type { Mesher } from './scenery-kit';
import type { State } from './sim';
import { SCOWL, leaperAt } from './sim-dusk';
import { curlUp, inNight, moonAt } from './sim-glint';
import { rolyLean } from './sim-roly';

const TAU = Math.PI * 2, C = new THREE.Color(), INK = 0x1a1238, GOLD = 0xffb82e;
/** `gp` tells one number, `inkMat` reads two: how much it shines, and how much of its colour the noon leaves it, which is all. */
const inked = (g: THREE.BufferGeometry) => { const a = g.attributes.glow, k = new Float32Array(a.count * 2); for (let i = 0; i < a.count; i++) { k[i * 2] = a.getX(i); k[i * 2 + 1] = 1; } g.setAttribute('gk', new THREE.BufferAttribute(k, 2)); g.deleteAttribute('glow'); return g; };
const dyed = (m: Maker): Maker => () => { const q = m(); return { ...q, pieces: q.pieces.map(p => [inked(p[0]), p[1], p[2]] as Piece) }; };
const stoneTone = (x: number, y: number, z: number, o: THREE.Color) => { o.set(0x8f86b8).lerp(C.set(0xe6dcef), smooth(noise(x * 5 + 2, y * 5, z * 5) + y * 0.5, 0.25, 0.95)); if (y < 0.06) o.multiplyScalar(0.7); };
/** A paving stone as they lie about in the fields here. */
const slab = () => { const g = new THREE.BoxGeometry(1.06, 0.46, 0.96, 7, 4, 7).translate(0, 0.23, 0), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const k = 1 - 0.07 * noise(p.getX(i) * 3, p.getY(i) * 3, p.getZ(i) * 3); p.setXYZ(i, p.getX(i) * k, p.getY(i) * k, p.getZ(i) * k); } g.computeVertexNormals(); return gp(g, stoneTone, 0.08); };
const crescent = (r: number, d: number) => { const s = new THREE.Shape(); s.absarc(0, 0, r, 0.75, TAU - 0.75, false); s.absarc(r * 0.52, 0, r * 0.72, TAU - 1.25, 1.25, true); return new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2, curveSegments: 20 }).translate(0, 0, -d / 2); };

type Kind = 'beam' | 'cutter' | 'stone' | 'fish' | 'dummy' | 'cowrie';
const MAKE: Record<Kind, Maker> = {
  /** It fell off the sun and cannot find the way back. It is not in a good mood. */
  beam() {
    const out: Piece[] = [[gp(ball(0, 0, 0, 0.27, 0.27, 0.25, 24), (x, y, _z, o) => o.set(0xff8a1e).lerp(C.set(0xffe07a), smooth(y + x * 0.4, -0.2, 0.25)), 0.9), 1]];
    for (let k = 0; k < 11; k++) { const a = (k / 11) * TAU, long = k % 2 ? 0.2 : 0.3; out.push([gp(new THREE.ConeGeometry(0.075, long, 4).rotateY(0.78).translate(0, 0.27 + long / 2, 0).rotateZ(a), (_x, _y, _z, o) => o.set(k % 2 ? 0xff5a2a : GOLD), 1.1), 4]); }
    eyes(out, 1, 0.17, 0.05, 0.1, 0.085, 0.4, 0xff7a1e); for (const s of [1, -1]) out.push([gp(new THREE.BoxGeometry(0.04, 0.035, 0.16).rotateX(-s * 0.5).translate(0.235, 0.15, s * 0.1), 0x7a1f10), 1, true]); out.push([gp(taper([[0.225, -0.1, 0.07], [0.265, -0.075, 0], [0.225, -0.1, -0.07]], () => 0.017, 6, 4), 0x7a1f10), 1, true]);
    return { pieces: out, joints: [[-1, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [1, 0, 0, 0], [0, 0, 0, 0]], pose(b, _s, f, e, w, _step, i) {
      const air = e.y > level.spawns[i].y + 0.02, nap = e.dark ? 1 : 0, wind = !air && !nap ? smooth(e.clock ?? 0, 0.12, 0.4) : 0, t = f.time + i, sq = 1 - 0.2 * wind * w - 0.3 * nap; b[1].position.y = 0.38 * (1 - 0.16 * wind - 0.3 * nap); b[1].scale.set(1.2 + (1 - sq) * 0.6, 1.2 * sq, 1.2 + (1 - sq) * 0.6); b[1].rotation.z = air ? clamp(e.vy * 0.05, -0.5, 0.5) : 0.06 * Math.sin(t * 3);
      b[4].rotation.z = t * (air ? 9 : nap ? 0.15 : 1.6); b[4].scale.setScalar(nap ? 0.62 : 1 + 0.08 * Math.sin(t * 13)); } };
  },
  /** He cuts moons out of blue paper, because there has not been one for years. They come back; they are all he has. */
  cutter() {
    const out: Piece[] = [[gp(lathe([[0, 0.14], [0.33, 0.15], [0.31, 0.3], [0.22, 0.58], [0.15, 0.7], [0, 0.72]], 26), (x, y, z, o) => { const a = Math.atan2(z, x) * 2.6, u = ((a % 1) + 1) % 1 - 0.5, v = ((y * 6) % 1) - 0.5; o.set(y < 0.21 ? 0xf6ecd8 : 0x3a49c4); if (u * u + v * v < 0.035 && y > 0.24) o.set(0xffe9a0); }, 0.3), 1], [gp(ball(0.02, 0.86, 0, 0.21, 0.2, 0.2, 20), 0xf8dcc4, 0.2), 4], [gp(ball(0.22, 0.83, 0, 0.055, 0.05, 0.05, 9), 0xf2908a, 0.2), 4],
      [gp(taper([[-0.02, 0.96, 0], [-0.06, 1.2, 0], [-0.24, 1.36, 0], [-0.44, 1.26, 0], [-0.5, 1.08, 0]], u => 0.2 * Math.pow(1 - u, 0.8) + 0.02, 22, 14), (x, y, _z, o) => o.set(Math.floor((y - x) * 11 + 30) % 2 ? 0x2a337e : 0xf6ecd8), 0.35), 4], [gp(ball(-0.5, 1.04, 0, 0.075, 0.075, 0.075, 12), 0xffe27a, 1.2), 4], [gp(new THREE.TorusGeometry(0.2, 0.045, 7, 22).rotateX(1.57).translate(-0.01, 0.97, 0), 0xfffaf0, 0.4), 4]];
    for (const s of [1, -1]) out.push([gp(taper([[0, 0.62, s * 0.16], [0.08, 0.5, s * 0.3], [0.22, 0.46, s * 0.3]], () => 0.055, 8, 7), 0x3a49c4, 0.2), s > 0 ? 5 : 1], [gp(ball(0.24, 0.46, s * 0.3, 0.06, 0.06, 0.06, 9), 0xf8dcc4, 0.2), s > 0 ? 5 : 1]); feet(out, 0.2, 0, 0.13, 0xf6ecd8, 0x7a86f0); eyes(out, 4, 0.16, 0.91, 0.085, 0.07, 0.42, 0xe8b8a4);
    return { pieces: out, joints: J([0, 0.15], [0, 0.68]), pose(b, _s, f, e, w, step, i, sp) { const u = curlUp(e, sp) * w, thrown = e.shot ? 1 - smooth(e.shot[3], 0, 0.35) : 0, home = e.shot ? smooth(e.shot[3], 1.4, 1.8) : 0; walk(b, 0.2, step, w, 0.1, 0.07); b[5].rotation.z = u * 2.3 - thrown * 0.9 + home * 0.7; b[1].rotation.z = u * 0.2 - thrown * 0.24; b[1].position.y = 0.15 + 0.03 * Math.abs(Math.sin(step)) * w; b[4].rotation.z = 0.06 * Math.sin(f.time * 2.2 + i) + 0.12 * u; } };
  },
  /** Somebody small has crept under it to get out of the light. */
  stone() {
    const out: Piece[] = [[slab(), 1], [gp(ball(0.06, -0.04, 0, 0.36, 0.2, 0.34, 18), 0x2a2360, 0.1), 1]]; for (const s of [1, -1]) { out.push([gp(ball(0.38, -0.03, s * 0.13, 0.075, 0.09, 0.075, 12), 0xfff6e8, 0.8), 1], [gp(ball(0.435, -0.04, s * 0.13, 0.036, 0.05, 0.04, 8), INK), 1, true]); } feet(out, 0.12, 0, 0.18, 0x5a50a8, 0x7a86f0);
    return { pieces: out, joints: [[-1, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0.12, 0], [0, 0, 0.12, 0], [0, 0, 0, 0], [0, 0, 0, 0]], pose(b, s, f, e, w, _step, i) { const air = e.y > level.spawns[i].y + 0.02, near = Math.abs(s.x - e.x) < 7.5 && w > 0, up = air ? 1 : e.roam ? 0.75 : near ? 0.32 + 0.1 * Math.sin(f.time * 26) : 0; b[1].position.y = 0.3 * up; b[1].rotation.z = air ? 0.1 * Math.sin(f.time * 20) : 0; for (const [j, d] of [[2, 1], [3, -1]] as const) { b[j].position.set(0, 0.12 + (air ? 0.06 : 0), 0); b[j].rotation.z = air ? 0.5 * d : 0; b[j].scale.setScalar(up > 0.1 ? 1 : 0.01); } } };
  },
  /** Folded from the page of an almanac with all the high tides in it. */
  fish() {
    const fold = (pts: number[][], tris: number[][], tone: (k: number) => number) => tris.map(([a, b, c], k) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([...pts[a], ...pts[b], ...pts[c]]), 3)); g.computeVertexNormals(); return gp(g, tone(k), 0.55); });
    const P = [[0.52, 0.42, 0], [0.05, 0.74, 0], [0.05, 0.12, 0], [0.08, 0.42, 0.17], [0.08, 0.42, -0.17], [-0.34, 0.42, 0], [-0.74, 0.76, 0.05], [-0.74, 0.1, -0.05], [-0.56, 0.42, 0], [-0.16, 0.94, 0], [-0.24, 0.6, 0]];
    const out: Piece[] = [...fold(P, [[0, 1, 3], [0, 3, 2], [1, 5, 3], [2, 3, 5], [0, 4, 1], [0, 2, 4], [1, 4, 5], [2, 5, 4]], k => [0xfff6ea, 0xbcd0ff, 0x7f9cf4, 0x5c7ae8][k % 4]).map(g => [g, 1] as Piece), ...fold(P, [[5, 6, 8], [5, 8, 7], [1, 9, 10]], k => [0x4a63d8, 0x3448b0, 0xff8ab0][k]).map(g => [g, 4] as Piece)]; for (const s of [1, -1]) out.push([gp(ball(0.25, 0.5, s * 0.09, 0.05, 0.05, 0.03, 9), INK), 1], [gp(ball(0.27, 0.52, s * 0.115, 0.016, 0.016, 0.012, 6), 0xffffff, 1), 1, true]);
    return { pieces: out, joints: [[-1, 0, 0, 0], [0, 0, 0.42, 0], [0, 0, 0, 0], [0, 0, 0, 0], [1, -0.34, 0.42, 0], [0, 0, 0, 0]], reach: 1.4, pose(b, _s, f, e, w, _step, i, sp) { const at = e.alive ? leaperAt(e, sp) : null, t = f.time * 17 + i; b[0].scale.setScalar(at || !e.alive ? 1.25 : 0.001); b[1].rotation.z = at ? Math.atan2(Math.sin(at.angle), Math.abs(Math.cos(at.angle))) : 0; b[1].rotation.y = 0.16 * Math.sin(t) * w; b[4].rotation.y = 0.6 * Math.sin(t - 0.9); } };
  },
  /** All the nights were tried on it, and none was ever collected. Its foot is full of sand. */
  dummy() {
    const out: Piece[] = [[gp(ball(0, 0.2, 0, 0.32, 0.2, 0.32, 24), (_x, y, _z, o) => o.set(y > 0.17 && y < 0.24 ? 0xf0c860 : 0x7a4a6a), 0.15), 1], [gp(new THREE.CylinderGeometry(0.05, 0.06, 0.24, 10).translate(0, 0.44, 0), 0x7a4a6a), 1], [gp(lathe([[0, 0.5], [0.24, 0.52], [0.27, 0.62], [0.2, 0.76], [0.27, 0.94], [0.24, 1.04], [0.09, 1.1], [0.08, 1.16], [0, 1.16]], 26), (x, y, z, o) => { o.set(0xf4e2d0); if (Math.abs(z) < 0.018 || Math.abs(y - 0.76) < 0.014) o.set(0xd8506a); void x; }, 0.2), 1], [gp(lathe([[0, 1.14], [0.1, 1.16], [0.11, 1.22], [0.05, 1.3], [0, 1.34]], 16), 0x7a4a6a, 0.1), 1]];
    for (const s of [1, -1]) { out.push([gp(ball(0.23, 0.92, s * 0.1, 0.03, 0.055, 0.055, 14), INK), 1], [gp(ball(0.258, 0.935, s * 0.115, 0.012, 0.016, 0.016, 7), 0xffffff, 1), 1, true]); } for (let k = 0; k < 5; k++) out.push([gp(ball(0.13 + 0.03 * k, 1.03 - 0.045 * k, -0.17 + 0.01 * k, 0.024, 0.024, 0.024, 8), [0x4a63d8, 0xffc84a, 0xd8506a][k % 3], 0.6), 1, true]);
    out.push([gp(sheet((u, v) => { const a = (v - 0.5) * 2.6 + Math.PI, r = 0.27 + 0.1 * u; return [Math.cos(a) * r, 1.0 - u * 0.62, Math.sin(a) * r]; }, 8, 10), (x, y, z, o) => { o.set(0x232c7e); if (noise(x * 19, y * 19, z * 19) > 0.74) o.set(0xfff2b8); }, 0.5), 4]);
    return { pieces: out, joints: [[-1, 0, 0, 0], [0, 0, 0.2, 0], [0, 0, 0, 0], [0, 0, 0, 0], [1, 0, 1, 0], [0, 0, 0, 0]], pose: tips(0.2) };
  },
  /** He has the shell on all day, for want of a tide to take it off in. */
  cowrie() {
    const shell = new THREE.SphereGeometry(1, 32, 22).scale(0.5, 0.36, 0.4), p = shell.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); if (y < 0) p.setY(i, y * 0.55); } shell.translate(-0.02, 0.36, 0); shell.computeVertexNormals();
    const out: Piece[] = [[gp(shell, (x, y, z, o) => { o.set(0xc85a72).lerp(C.set(0xffc4a4), smooth(noise(x * 4 + 1, y * 4, z * 4) + y * 0.7, 0.4, 1)); const a = ((x * 5 + 9) % 1) - 0.5, b = ((Math.atan2(z, y - 0.3) * 2.2 + 9) % 1) - 0.5; if (a * a + b * b < 0.05 && y > 0.3) o.set(0xfff4e0); if (y < 0.25) o.set(0xfff0e0); }, 0.35), 1], [gp(ball(0.42, 0.27, 0, 0.17, 0.14, 0.18, 16), 0x8f7ae0, 0.2), 1]]; for (let k = 0; k < 6; k++) out.push([gp(ball(-0.3 + k * 0.12, 0.17, 0.36 * Math.sqrt(1 - ((k - 2.5) / 3.6) ** 2), 0.04, 0.05, 0.04, 8), 0xfff0e0, 0.3), 1, true]);
    eyes(out, 1, 0.5, 0.36, 0.09, 0.075, 0.42, 0x8f7ae0); feet(out, 0.16, 0.1, 0.17, 0x8f7ae0, 0x5a48b0); return { pieces: out, joints: [[-1, 0, 0, 0], [0, 0, 0.12, 0], [0, 0, 0.16, 0], [0, 0, 0.16, 0], [0, 0, 0, 0], [0, 0, 0, 0]], pose(b, s, f, e, w, step, i, sp) { const [over, rocks] = rolyLean(e); walk(b, 0.16, step, w * (1 - over), 0.1, 0.07); for (const j of [2, 3]) b[j].scale.setScalar(over > 0.5 ? 0.01 : 1); b[1].position.y = 0.12 + 0.3 * over; b[1].rotation.set(over * Math.PI + 0.22 * rocks * Math.sin(f.time * 18), 0, 0.05 * Math.sin(step) * w * (1 - over)); void s; void i; void sp; } };
  },
};
/** Over it goes, about its heavy foot, and rocks before it comes up again. */
function tips(y: number): ReturnType<Maker>['pose'] { return (b, _s, f, e, w, step, i) => { const [over, rocks] = rolyLean(e); b[1].position.y = y; b[1].rotation.set(0.17 * Math.sin(step * 1.1) * w * (1 - over), 0, -1.45 * over + 0.28 * rocks * Math.sin(f.time * 17) + 0.05 * Math.sin(step) * w * (1 - over)); b[4].rotation.z = 0.08 * Math.sin(f.time * 2.4 + i) - 0.35 * over; }; }
const AS = (sp: Spawn): Kind | undefined => { switch (sp.kind) { case 'ray': return 'beam'; case 'curler': return 'cutter'; case 'hopper': return 'stone'; case 'leaper': return 'fish'; case 'roly': return level.id === 'reef' ? 'cowrie' : 'dummy'; } };

/** A sunflower seed with a face, as cross as whoever sent it; and the quill it comes out of, stuck into the bird's side. */
const seed = (m: Mesher) => { m.add(new THREE.SphereGeometry(0.42, 24, 18).scale(1.05, 0.74, 0.8), (x, y, z, o) => o.set(Math.sin(Math.atan2(z, y) * 6) > 0.2 ? 0x2c2446 : 0xfff2d8).lerp(C.set(0xffb82e), smooth(-x, 0.2, 0.45))); for (const s of [-1, 1]) { m.add(new THREE.SphereGeometry(0.1, 10, 8).translate(0.02 + s * 0.13, 0.06, 0.3), 0xfffaf0); m.add(new THREE.SphereGeometry(0.052, 8, 6).translate(0.03 + s * 0.12, 0.05, 0.39), INK); m.add(new THREE.BoxGeometry(0.2, 0.05, 0.07).rotateZ(s * 0.42).translate(0.02 + s * 0.13, 0.17, 0.33), 0x7a1f10); } };
const quill = (m: Mesher) => {
  m.add(lathe([[0.24, -0.95], [0.27, -0.6], [0.3, 0.1], [0.36, 0.5], [0.4, 0.56], [0.33, 0.58], [0.24, 0.5]], 22).rotateZ(-1.57), (x, _y, _z, o) => o.set(0xf4e6cc).lerp(C.set(0x4a63d8), smooth(-x, 0.35, 0.9))); m.add(new THREE.CircleGeometry(0.31, 20).rotateY(1.57).translate(0.5, 0, 0), 0x1c1440);
  for (const s of [1, -1]) m.add(sheet((u, v) => { const w = 0.5 * Math.sin(Math.PI * Math.min(1, 0.2 + v * 0.75)); return [0.25 - v * 1.35, s * (0.24 + u * w), -0.06 - 0.1 * u]; }, 5, 12), (x, y, _z, o) => o.set(Math.floor((x * 1.4 + Math.abs(y)) * 13 + 90) % 3 ? 0x5a74ea : 0xffd070)); m.add(new THREE.TorusGeometry(0.37, 0.055, 8, 24).rotateY(1.57).translate(0.52, 0, 0), 0xffb82e);
};
/** Dead stones between which the one with somebody under it does not stand out. */
const PLAIN: Record<string, [number, number][]> = { stare: [[77.2, 5.5], [82.2, 5.5], [101.4, 5.5], [105.2, 5.5]], stones: [[41.9, 6.5], [48, 6.5], [60, 6.5]] };

function noonFixtures(group: THREE.Group) {
  const others = coldFixtures(group, { shot: seed, box: quill, ghost: [0x141a58, 0x5a6cf0] }), lots: Lot[] = [], mat = inkMat({ rim: 0x9fb4ff, edge: 0.4 }, { side: THREE.DoubleSide }), num = (k: string) => level.spawns.filter(p => p.kind === k).length, lot = (g: THREE.BufferGeometry, n: number, m: THREE.Material = mat, cast = true) => { const l = new Lot(g, m, n, group, cast); lots.push(l); return l; }, soft = (c: number, o: number, add = false) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false, side: THREE.DoubleSide, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending });
  const moons = num('curler'), moon = moons ? lot(inked(gp(crescent(0.36, 0.09), (x, y, _z, o) => o.set(0x4a63d8).lerp(C.set(0xfff2b8), smooth(-x + 0.1 * Math.sin(y * 9), -0.2, 0.25)), 1)), moons * 2) : null, winds = num('twister'), RINGS = 9;
  const funnel = winds ? { ring: lot(new THREE.TorusGeometry(1, 0.13, 6, 30, 5.2).rotateX(1.57), winds * RINGS, new THREE.MeshStandardMaterial({ color: 0xf0b878, roughness: 0.9, transparent: true, opacity: 0.82, side: THREE.DoubleSide, emissive: 0xc06a3a, emissiveIntensity: 0.25 }), false), veil: lot(new THREE.TorusGeometry(1, 0.2, 5, 26, 4).rotateX(1.57), winds * RINGS, soft(0xffe4bc, 0.42), false), leaf: lot(inked(gp(new THREE.OctahedronGeometry(0.09).scale(1.5, 0.35, 1), 0x4a63d8, 0.7)), winds * 8) } : null;
  const plain = PLAIN[level.id] && lot(inked(slab()), PLAIN[level.id].length), banks = level.solids.flatMap((o, i) => (o.kind === 'soot' ? [i] : [])), grains = banks.length ? lot(inked(gp(new THREE.OctahedronGeometry(0.05), 0xfff0cc, 0.8)), banks.length * 40, mat, false) : null, sands = banks.map(i => sand(group, i)), sun = level.scowl ? glower(group) : null; let gust: number[] = [];
  return (s: State, f: Frame) => {
    if (level.gates) { const d = f.day; group.scale.y = Math.abs(d) < 0.02 ? 0.02 : d; } others(s, f); sun?.(s, f); sands.forEach(q => q(s, f));
    plain && PLAIN[level.id].forEach(([x, y], k) => { if (Math.abs(x - f.hx) < 28) plain.put(x, y, 0, 0.92 + 0.06 * (k % 3), 0, k * 1.3 % 0.4 - 0.2, 0); });
    level.spawns.forEach((sp, i) => {
      const e = s.enemies[i]; if (Math.abs(e.x - f.hx) > 28) return;
      if (moon && sp.kind === 'curler') { const m = moonAt(e); if (m) moon.put(m.x, m.y, 0, 1, 0, 0, -f.time * 15 * e.shot![2]); else if (e.alive) { const u = curlUp(e, sp), d = e.vx < 0 ? -1 : 1; moon.put(e.x + d * (0.3 - 0.45 * u), e.y + 0.52 + 0.75 * u, 0.26, 0.62 + 0.38 * u, 0, 0, d < 0 ? 0 : Math.PI); } }
      if (funnel && sp.kind === 'twister') {
        const k = (gust[i] = damp(gust[i] ?? 1, e.dark ? 0.16 : 1, 5, f.dt)), t = f.time * 11 + i, fly = e.roam > 0.7 ? 1.18 : 1; for (let n = 0; n < RINGS; n++) { const u = n / (RINGS - 1), r = (0.16 + 0.95 * Math.pow(u, 1.25)) * fly * (0.45 + 0.55 * k), y = sp.y + 0.12 + u * 3.1 * k, x = e.x + 0.24 * Math.sin(f.time * 4.2 - u * 3.4 + i) * u - e.vx * 0.22 * u; funnel.ring.put(x, y, 0, [r, 0.8 + 0.5 * u, r * 0.8], 0.12 * Math.sin(t * 0.3 + n), -t * (1.15 - 0.45 * u) + n * 0.9, 0.09 * Math.sin(f.time * 5 + n)); funnel.veil.put(x, y + 0.13, 0, [r * 1.13, 0.9, r * 0.9], 0, -t * 0.8 + n * 1.7, 0); }
        for (let n = 0; n < 8; n++) { const a = t * 0.7 + n * 2.4, u = ((f.time * 0.35 + n / 8) % 1), r = (0.4 + 1.05 * u) * k; funnel.leaf.put(e.x + Math.cos(a) * r, sp.y + 0.2 + u * 3.3 * k, Math.sin(a) * r * 0.8, k, a, a * 1.3, a * 0.6); }
      }
    });
    // Grains run down towards the middle of a bank for as long as he stands in it.
    if (grains) banks.forEach((i, q) => { const o = level.solids[i]; if (Math.abs(o.x + o.w / 2 - f.hx) > 30) return; const deep = s.noon ? -s.noon.y[i] : 0; for (let k = 0; k < 40; k++) { const u = (f.time * (0.16 + 0.5 * smooth(deep, 0, 0.4)) + k * 0.618) % 1, a = k * 2.4, r = (1 - u) * (0.5 + 0.5 * ((k * 0.37) % 1)); grains.put(o.x + o.w / 2 + Math.cos(a) * r * o.w * 0.46, o.y + o.h + 0.03 + 0.05 * Math.sin(u * 9 + k), Math.sin(a) * r * 1.2 + 0.2, 0.7 + 0.5 * Math.sin(u * Math.PI)); } void q; });
    for (const l of lots) l.done();
  };
}
/** Sand as fine as flour, with the hours run out of it: it has a ring in it like an hourglass from above, and sags where he stands. */
function sand(group: THREE.Group, i: number) {
  const o = level.solids[i], top = o.y + o.h, W = 44, g = new THREE.BoxGeometry(o.w, 9, 3.4, W, 18, 10).translate(0, -4.5, -0.2), mesh = new THREE.Mesh(inked(gp(g, (x, y, z, c) => { const r = Math.hypot(x / o.w * 2, z / 2.6); c.set(0xf6cf96).lerp(C.set(0xd8875e), smooth(0.5 + 0.5 * Math.sin(r * 17 + 1.5 * noise(x * 2, y * 2, z * 2)), 0.55, 0.95) * 0.75); if (y < -0.12) c.lerp(C.set(0xb0608a), smooth(-y, 0.1, 7) * 0.8); }, 0.12)), inkMat({ rim: 0xffd8a0, edge: 0.2 })), p = mesh.geometry.attributes.position, rest = (p.array as Float32Array).slice(); mesh.position.set(o.x + o.w / 2, top, 0); mesh.receiveShadow = true; group.add(mesh); let sag = 0, at = 0;
  return (s: State, f: Frame) => { mesh.visible = Math.abs(mesh.position.x - f.hx) < 32; if (!mesh.visible) return; const deep = s.noon ? Math.min(o.h, -s.noon.y[i]) : 0; sag = damp(sag, deep, 12, f.dt); if (s.ride === i) at = s.x - mesh.position.x; if (sag < 0.004 && !mesh.userData.dent) return; mesh.userData.dent = sag >= 0.004;
    for (let k = 0; k < p.count; k++) { const x = rest[k * 3], y = rest[k * 3 + 1]; if (y < -1.6) continue; const d = (x - at) / 0.95; p.setY(k, y - sag * Math.exp(-d * d) * smooth(y, -1.6, 0)); } p.needsUpdate = true; mesh.geometry.computeVertexNormals(); };
}
/** The sun of the long noon, come down to see who is taking a night for a walk. It has not blinked for years. */
function glower(group: THREE.Group) {
  const r = SCOWL.r * 1.35, g = new THREE.Group(), head = new THREE.Group(), rays = new THREE.Group(), glow = halo(0xffb040, r * 7, 0.55); glow.position.z = -0.8; g.add(glow, head, rays); group.add(g);
  const skin = inkMat({ rim: 0xfff0b0, edge: 0.3 }), part = (geo: THREE.BufferGeometry, into: THREE.Object3D) => { const m = new THREE.Mesh(inked(geo), skin); into.add(m); return m; };
  part(gp(new THREE.SphereGeometry(r, 36, 26).scale(1, 1, 0.7), (x, y, _z, c) => c.set(0xff7a22).lerp(C.set(0xffdc62), smooth(y - 0.3 * Math.abs(x), -r * 0.8, r * 0.7)), 0.95), head);
  part(merge(Array.from({ length: 14 }, (_, k) => { const a = (k / 14) * TAU, l = k % 2 ? 0.42 : 0.68; return gp(taper([[0, r * 0.93, 0], [0.09, r + l * 0.55, 0], [-0.03, r + l, 0]], u => 0.17 * (1 - u) + 0.01, 8, 7).rotateZ(a), k % 2 ? 0xff4f2a : GOLD, 1); })), rays);
  const balls: THREE.Mesh[] = [], lids: THREE.Mesh[] = []; for (const d of [-1, 1]) { const at = new THREE.Vector3(d * r * 0.36, r * 0.16, r * 0.58); part(gp(new THREE.SphereGeometry(r * 0.25, 20, 14).scale(1, 1.05, 0.6), 0xfffaf0, 0.6), head).position.copy(at); const b = part(gp(new THREE.SphereGeometry(r * 0.115, 14, 10).scale(1, 1, 0.5), INK), head); b.position.copy(at).z += r * 0.13; balls.push(b); const lid = part(gp(new THREE.SphereGeometry(r * 0.28, 20, 8, 0, TAU, 0, Math.PI / 2).scale(1, 1.05, 0.72), 0xf0641e, 0.4), head); lid.position.copy(at); lids.push(lid); part(gp(taper([[-d * r * 0.2, -r * 0.06, 0], [0, r * 0.03, 0.03], [d * r * 0.24, r * 0.12, 0]], () => r * 0.05, 8, 6), 0x8a2410), head).position.set(at.x, at.y + r * 0.32, at.z + r * 0.12); part(gp(ball(d * r * 0.62, -r * 0.2, r * 0.46, r * 0.14, r * 0.09, r * 0.05, 12), 0xff4a4a, 0.5), head); }
  const mouth = part(gp(taper([[-r * 0.26, -r * 0.42, r * 0.6], [0, -r * 0.33, r * 0.67], [r * 0.26, -r * 0.42, r * 0.6]], () => r * 0.045, 14, 6), 0x8a2410), head); let lost = 0, hot = 0;
  return (s: State, f: Frame) => { const q = s.noon!.scowl!, up = q.mode !== 'sleep' && !(q.mode === 'gone' && q.t > SCOWL.leave); g.visible = up; if (!up) return; const aim = q.mode === 'aim', dive = q.mode === 'dive', t = f.time; lost = damp(lost, q.mode === 'hang' && inNight(s, s.x, s.y + 0.5) ? 1 : 0, 6, f.dt); hot = damp(hot, aim || dive ? 1 : 0, 9, f.dt);
    g.position.set(q.x + (aim ? 0.07 * Math.sin(t * 66) : 0), q.y + (dive ? 0 : 0.12 * Math.sin(t * 1.7)), 0.3); rays.rotation.z = -t * (0.35 + 2.6 * hot); rays.scale.setScalar(1 + 0.16 * hot + 0.03 * Math.sin(t * 5)); head.rotation.set(0, clamp((f.hx - q.x) * 0.07, -0.5, 0.5) * (1 - lost) + 0.45 * lost * Math.sin(t * 1.9), dive ? 0.16 * Math.sin(t * 18) : 0.05 * Math.sin(t * 1.1));
    // It looks at him; or, if he is in the night, everywhere else.
    const a = Math.atan2(f.hy + 0.5 - q.y, f.hx - q.x), dx = Math.cos(a) * (1 - lost) + lost * Math.sin(t * 2.6), dy = Math.sin(a) * (1 - lost) + lost * 0.35 * Math.sin(t * 1.3); balls.forEach((b, k) => { b.position.x = (k ? 1 : -1) * r * 0.36 + dx * r * 0.1; b.position.y = r * 0.16 + dy * r * 0.1; b.scale.setScalar(1 - 0.35 * hot + 0.2 * lost); }); lids.forEach(o => { o.rotation.x = -0.15 + 0.5 * hot - 0.35 * lost; }); mouth.scale.y = 1; mouth.rotation.z = 0.1 * lost * Math.sin(t * 2); (glow.material as THREE.SpriteMaterial).opacity = 0.42 + 0.35 * hot; };
}
const KINDS = ['ray', 'curler', 'twister', 'hopper', 'leaper', 'roly', 'shy', 'press', 'gun'];
/** Null where a place has none of all this. */
export const createNoonMore = (): Actors | null => (level.scowl || level.spawns.some(p => KINDS.includes(p.kind)) || level.solids.some(o => o.kind === 'soot') ? createFolk('noonmore', Object.fromEntries(Object.entries(MAKE).map(([k, m]) => [k, dyed(m)])) as Record<Kind, Maker>, AS, { front: [], flies: ['fish', 'beam'] }, noonFixtures, inkMat({ rim: 0x9fb4ff, edge: 0.45 }, { side: THREE.DoubleSide, roughness: 0.6 })) : null);

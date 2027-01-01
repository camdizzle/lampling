/** More of World 1's folk, beside the snuffers and moths: the clerks of the returns desk in The Old Sorting House, whose letters come home to them, and the bung guns at the rail of The Dusk Hauler.
 * Their rules stand in sim-glint.ts and sim-airy.ts. The models look along +x, with their feet at y = 0. */
import * as THREE from 'three';
import { J, Lot, ball, createFixtures, createFolk, eyes, feet, walk, type Maker } from './actors-airy';
import type { Piece } from './actors-cupboard-kit';
import { smooth } from './actors-kit';
import { lathe } from './art';
import type { Actors, Frame } from './contracts';
import { level, type Spawn } from './level';
import { glowMat, gp, taper } from './props-kit';
import type { Mesher } from './scenery-kit';
import type { State } from './sim';
import { curlUp, moonAt } from './sim-glint';

const C = new THREE.Color(), PAPER = 0xfff0d2, NAVY = 0x35477e, WAX = 0xd0343e, BRASS = 0xe2a548, SKIN = 0xf2c4a4;

/** A triangle of folded paper, seen from both sides. */
const fold = (a: number[], b: number[], c: number[], tone: number, glow = 0.35) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([...a, ...b, ...c]), 3)); g.computeVertexNormals(); return gp(g, tone, glow); };
/** A letter folded into a dart, nose along +x, with a wax seal; nearly as long as he is wide. */
const dart = (): THREE.BufferGeometry[] => {
  const N = [0.5, 0, 0], K = [-0.42, 0, 0], D = [-0.4, -0.24, 0], out: THREE.BufferGeometry[] = [];
  for (const s of [1, -1]) out.push(fold(N, [-0.42, 0.14, s * 0.4], K, s > 0 ? PAPER : 0xf3d9b0), fold(N, K, D, s > 0 ? 0xe8bfa8 : 0xd9a890), fold([0.1, 0.05, s * 0.11], [-0.42, 0.155, s * 0.41], [-0.42, 0.13, s * 0.29], WAX, 0.6));
  out.push(gp(ball(-0.12, -0.08, 0, 0.085, 0.085, 0.05, 12), WAX, 0.7)); return out;
};

type Kind = 'clerk';
const MAKE: Record<Kind, Maker> = {
  /** Whatever could not be delivered goes back. He has been sending the same letters off for forty years, and they all come home. */
  clerk() {
    const out: Piece[] = [[gp(lathe([[0, 0.16], [0.27, 0.17], [0.32, 0.3], [0.3, 0.5], [0.2, 0.68], [0, 0.71]], 26), (x, y, z, o) => { o.set(NAVY); if (x > 0.2 && Math.abs(z) < 0.03) o.set(0x26345e); if (y < 0.215) o.set(BRASS); }, 0.14), 1], [gp(ball(0.03, 0.87, 0, 0.23, 0.22, 0.22, 20), SKIN, 0.16), 4], [gp(ball(0.26, 0.83, 0, 0.07, 0.06, 0.065, 10), 0xe88a78, 0.16), 4]];
    for (const y of [0.32, 0.44, 0.56]) out.push([gp(ball(0.31 - (y - 0.32) * 0.35, y, 0, 0.026, 0.026, 0.026, 8), BRASS, 0.5), 1, true]);
    // A postman's cap with a horn for a badge, a moustache, and small round glasses.
    out.push([gp(lathe([[0, 1.2], [0.27, 1.19], [0.3, 1.13], [0.24, 1.04], [0.23, 0.98], [0, 0.98]], 24), (_x, y, _z, o) => o.set(y < 1.045 ? WAX : 0x2c3c70), 0.16), 4], [gp(ball(0.2, 1.0, 0, 0.19, 0.03, 0.2, 16), 0x1c2440, 0.1), 4], [gp(ball(0.245, 1.08, 0, 0.035, 0.05, 0.05, 10), BRASS, 0.7), 4, true]);
    for (const s of [1, -1]) out.push([gp(taper([[0.25, 0.775, 0], [0.24, 0.76, s * 0.09], [0.17, 0.79, s * 0.19]], u => 0.045 * (1 - u * 0.75), 8, 7), 0xfff4e6, 0.3), 4], [gp(new THREE.TorusGeometry(0.075, 0.012, 6, 18).rotateY(1.57).translate(0.265, 0.91, s * 0.09), BRASS, 0.4), 4, true]);
    // The satchel, stuffed, on its strap.
    out.push([gp(new THREE.BoxGeometry(0.3, 0.27, 0.13).translate(-0.05, 0.34, 0.36), (_x, y, _z, o) => o.set(y > 0.39 ? 0x8a4a2c : 0xb0683c), 0.12), 1], [gp(new THREE.TorusGeometry(0.33, 0.022, 5, 24).scale(1, 1, 1).rotateX(0.95).translate(0, 0.52, 0.02), 0x8a4a2c, 0.1), 1]); for (let k = 0; k < 4; k++) out.push([gp(new THREE.BoxGeometry(0.2, 0.16, 0.012).rotateZ(-0.2 + k * 0.14).translate(-0.12 + k * 0.05, 0.5, 0.32 + k * 0.026), [PAPER, 0xbcd8de, 0xf0b9ae, PAPER][k], 0.3), 1, true]);
    for (const s of [1, -1]) out.push([gp(taper([[0, 0.61, s * 0.18], [0.1, 0.5, s * 0.33], [0.24, 0.48, s * 0.32]], () => 0.06, 8, 7), NAVY, 0.14), s > 0 ? 5 : 1], [gp(ball(0.27, 0.48, s * 0.32, 0.065, 0.065, 0.065, 9), SKIN, 0.16), s > 0 ? 5 : 1]);
    feet(out, 0.2, 0, 0.13, NAVY, 0x3a2430); eyes(out, 4, 0.18, 0.91, 0.09, 0.058, 0.42, 0xe0aa8c);
    return { pieces: out, joints: J([0, 0.15], [0, 0.68]), pose(b, _s, f, e, w, step, i, sp) { const u = curlUp(e, sp) * w, thrown = e.shot ? 1 - smooth(e.shot[3], 0, 0.35) : 0, home = e.shot ? smooth(e.shot[3], 1.4, 1.8) : 0; walk(b, 0.2, step, w, 0.1, 0.07); b[5].rotation.z = u * 2.3 - thrown * 0.9 + home * 0.7; b[1].rotation.z = u * 0.22 - thrown * 0.26; b[1].position.y = 0.15 + 0.03 * Math.abs(Math.sin(step)) * w; b[4].rotation.z = 0.05 * Math.sin(f.time * 2.2 + i) + 0.14 * u; } };
  },
};

/** What a bung gun fires: the wooden bung of a tallow cask, as cross about it as anybody would be. */
const bung = (m: Mesher) => {
  m.add(lathe([[0, -0.4], [0.27, -0.4], [0.31, -0.36], [0.4, 0.3], [0.37, 0.36], [0, 0.38]], 24).rotateZ(1.57), (x, y, z, o) => { o.set(0xb87842).lerp(C.set(0xf0c284), 0.5 + 0.5 * Math.sin(Math.atan2(z, y) * 7 + x * 3)); if (Math.abs(x + 0.2) < 0.045 || Math.abs(x - 0.24) < 0.04) o.set(0x54506e); });
  for (const s of [-1, 1]) { m.add(new THREE.SphereGeometry(0.1, 10, 8).translate(0.02 + s * 0.14, 0.06, 0.33), 0xfffaf0); m.add(new THREE.SphereGeometry(0.05, 8, 6).translate(0.03 + s * 0.13, 0.05, 0.42), 0x1c1230); m.add(new THREE.BoxGeometry(0.2, 0.05, 0.07).rotateZ(s * 0.42).translate(0.02 + s * 0.14, 0.18, 0.37), 0x5a2a20); }
};
/** The gun: a short fat brass barrel on a ship's carriage. Its mouth is at the origin's height, 1.1 above the deck, and it stands a little behind the way along the deck. */
const barrel = (m: Mesher) => {
  const Z = -0.75, brass = (x: number, _y: number, _z: number, o: THREE.Color) => o.set(0x8a5a2a).lerp(C.set(0xffd080), 0.5 + 0.5 * Math.sin(x * 9)), oak = (x: number, y: number, z: number, o: THREE.Color) => o.set(0x5e3430).lerp(C.set(0xa8643c), 0.5 + 0.5 * Math.sin(y * 17 + x * 5 + z * 3));
  m.add(lathe([[0, -1.02], [0.12, -1.0], [0.13, -0.9], [0.36, -0.82], [0.46, -0.6], [0.44, 0.1], [0.47, 0.4], [0.58, 0.56], [0.58, 0.64], [0.44, 0.66], [0.4, 0.3]], 26).rotateZ(-1.57).translate(0, 0, Z), brass); m.add(new THREE.CircleGeometry(0.42, 22).rotateY(1.57).translate(0.42, 0, Z), 0x140c1c);
  for (const x of [-0.55, 0.02]) m.add(new THREE.TorusGeometry(0.46, 0.05, 7, 24).rotateY(1.57).translate(x, 0, Z), 0x54506e);
  for (const s of [-1, 1]) { m.add(new THREE.BoxGeometry(1.25, 0.42, 0.13, 6, 3, 1).translate(-0.2, -0.5, Z + s * 0.46), oak); m.add(new THREE.BoxGeometry(0.62, 0.3, 0.13, 3, 2, 1).translate(0.02, -0.2, Z + s * 0.46), oak); for (const x of [-0.62, 0.24]) { m.add(new THREE.CylinderGeometry(0.25, 0.25, 0.14, 18).rotateX(1.57).translate(x, -0.85, Z + s * 0.58), oak); m.add(new THREE.SphereGeometry(0.075, 8, 6).translate(x, -0.85, Z + s * 0.67), 0xffd890); } }
  // Two sleepy lids over two brass studs: she has seen everything.
  for (const s of [-1, 1]) { m.add(new THREE.SphereGeometry(0.12, 12, 9).translate(0.1 + s * 0.16, 0.16, Z + 0.42), 0xfff3dc); m.add(new THREE.SphereGeometry(0.055, 8, 6).translate(0.14 + s * 0.16, 0.14, Z + 0.52), 0x1c1230); m.add(new THREE.BoxGeometry(0.27, 0.07, 0.12).rotateZ(-s * 0.22).translate(0.1 + s * 0.16, 0.27, Z + 0.46), 0x54301c); }
};

function fixtures(group: THREE.Group) {
  const others = createFixtures(group, bung, { box: barrel }), n = level.spawns.filter(p => p.kind === 'curler').length; if (!n) return others;
  const mat = glowMat({ life: false }, { roughness: 0.6, side: THREE.DoubleSide }), sheets = dart(), one = new THREE.BufferGeometry(); for (const k of Object.keys(sheets[0].attributes)) { const all = sheets.map(g => (g.index ? g.toNonIndexed() : g).attributes[k]), size = all[0].itemSize, a = new Float32Array(all.reduce((c, q) => c + q.count * size, 0)); let at = 0; for (const q of all) { a.set(q.array as Float32Array, at); at += q.count * size; } one.setAttribute(k, new THREE.BufferAttribute(a, size)); }
  const letters = new Lot(one, mat, n, group), was: ([number, number] | undefined)[] = [], lean: number[] = [];
  return (s: State, f: Frame) => {
    others(s, f); level.spawns.forEach((sp, i) => {
      const e = s.enemies[i]; if (sp.kind !== 'curler' || Math.abs(e.x - f.hx) > 28) return; const m = moonAt(e);
      if (m) { const [px, py] = was[i] ?? [m.x - e.shot![2], m.y]; if (Math.hypot(m.x - px, m.y - py) > 0.002) lean[i] = Math.atan2(m.y - py, m.x - px); was[i] = [m.x, m.y]; letters.put(m.x, m.y, 0, 1.15, 0.35 + 0.25 * Math.sin(f.time * 7), 0, lean[i] ?? 0); return; }
      was[i] = undefined; if (!e.alive) return; const u = curlUp(e, sp), d = e.vx < 0 ? -1 : 1; letters.put(e.x + d * (0.36 - 0.5 * u), e.y + 0.52 + 0.75 * u, 0.3, 0.6 + 0.4 * u, 0.3, d < 0 ? Math.PI : 0, 0.5 * u);
    }); letters.done();
  };
}
const AS = (sp: Spawn): Kind | undefined => (sp.kind === 'curler' ? 'clerk' : undefined), KINDS = ['curler', 'gun'];
/** Null where a place has none of them. */
export const createDuskMore = (): Actors | null => (level.spawns.some(p => KINDS.includes(p.kind)) ? createFolk('duskmore', MAKE, AS, { front: [], flies: [] }, fixtures) : null);

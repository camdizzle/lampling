/** For looking at one body or one rule of World 3 by itself (nana.ts): a night, a sea and a light as in the places, and boxes for everything else, a box for every platform where it is just now. */
import * as THREE from 'three';
import type { Extras, Look, Scenery } from '../src/contracts';
import { merge, noise, rng } from '../src/art';
import { level, type Solid, type SolidKind } from '../src/level';
import { facet, glowMat, gp, mesh } from '../src/props-kit';
import { SEAS, nightAir, seaOf, seaTop, skyOf, type SeaLook } from '../src/sea';
import { isGone, isNoonKind, noonAt } from '../src/sim';
import { nightLook } from '../src/worlds/night-look';
import { C as TOWN, LIGHT as TOWN_LIGHT } from '../src/worlds/town-look';
import { C as FERRY, LIGHT as FERRY_LIGHT } from '../src/worlds/ferry-look';
import { C as GORGE, LIGHT as GORGE_LIGHT } from '../src/worlds/gorge-look';
import { C as BEDS, LIGHT as BEDS_LIGHT } from '../src/worlds/beds-look';
import { C as STAIRS, LIGHT as STAIRS_LIGHT } from '../src/worlds/stairs-look';
import { C as DOORS, LIGHT as DOORS_LIGHT } from '../src/worlds/doors-look';
import { C as LETTERS, LIGHT as LETTERS_LIGHT } from '../src/worlds/letters-look';
import { C as UPSTAIRS, LIGHT as UPSTAIRS_LIGHT } from '../src/worlds/upstairs-look';
import { C as PEARS, LIGHT as PEARS_LIGHT } from '../src/worlds/pears-look';
import { C as MARKET, LIGHT as MARKET_LIGHT } from '../src/worlds/market-look';
import { C as CLOAKS, LIGHT as CLOAKS_LIGHT } from '../src/worlds/cloaks-look';
import { C as FATHOM, LIGHT as FATHOM_LIGHT } from '../src/worlds/fathom-look';

interface Place { /** the walk he runs on, its face, and what hangs in the air */ top: number; side: number; leaf: number; /** what stands behind, near to far */ walls: number[]; roofs: number[]; /** its windows, and how many are lit (0.6) */ window: number; lit?: number; /** how brightly (1.6) */ shine?: number; /** what shines on it all */ light: Partial<Look>; /** how tall the boxes behind are (1) */ tall?: number }
const PLACES: Record<keyof typeof SEAS, Place> = {
  town: { top: TOWN.street, side: 0x8a4a62, leaf: TOWN.roofs[1], walls: TOWN.walls, roofs: TOWN.roofs, window: TOWN.lamp, light: TOWN_LIGHT },
  ferry: { top: FERRY.grass[0], side: FERRY.soil, leaf: FERRY.crowns[0], walls: [0x1f7a4a, 0x2a8f56, 0x176a44], roofs: FERRY.crowns, window: FERRY.window, lit: 0.12, tall: 0.5, light: FERRY_LIGHT },
  gorge: { top: GORGE.rock[2], side: GORGE.rock[1], leaf: 0xf0a060, walls: GORGE.rock, roofs: GORGE.roofs, window: GORGE.window, lit: 0.35, tall: 1.6, light: GORGE_LIGHT },
  beds: { top: BEDS.linen, side: 0x3a9a88, leaf: BEDS.brass, walls: [BEDS.linen, BEDS.shade, 0xf8f0d8], roofs: BEDS.quilts, window: BEDS.lamp, lit: 0.2, tall: 0.6, light: BEDS_LIGHT },
  stairs: { top: STAIRS.stoneLight, side: STAIRS.stone[0], leaf: STAIRS.panes[0], walls: STAIRS.stone, roofs: STAIRS.panes, window: STAIRS.lamp, lit: 0.3, light: STAIRS_LIGHT },
  doors: { top: DOORS.cream, side: DOORS.tile, leaf: DOORS.door, walls: [DOORS.tile, 0x18aca0, DOORS.cream], roofs: [DOORS.frame, DOORS.door, DOORS.tileDark], window: DOORS.honey, tall: 1.4, light: DOORS_LIGHT },
  letters: { top: LETTERS.rockLight, side: LETTERS.rock, leaf: LETTERS.paper[0], walls: [LETTERS.rock, LETTERS.rockDark, LETTERS.rockLight], roofs: LETTERS.paper, window: LETTERS.light[0], lit: 0.08, tall: 0.8, light: LETTERS_LIGHT },
  upstairs: { top: UPSTAIRS.slateLight, side: UPSTAIRS.slate, leaf: UPSTAIRS.pillow, walls: [UPSTAIRS.slate, UPSTAIRS.slateLight, 0x342a5a], roofs: UPSTAIRS.heather, window: UPSTAIRS.hut, lit: 0.12, tall: 0.6, light: UPSTAIRS_LIGHT },
  pears: { top: PEARS.moss, side: PEARS.barkLight, leaf: PEARS.nettle, walls: [PEARS.bark, PEARS.barkLight, 0x300c2a], roofs: [PEARS.bark, PEARS.moss, PEARS.barkLight], window: PEARS.glass[1], shine: 0.5, lit: 0.15, tall: 1.5, light: PEARS_LIGHT },
  market: { top: MARKET.wood, side: 0x5a2434, leaf: MARKET.cream, walls: MARKET.shop, roofs: MARKET.umbrellas, window: MARKET.lamp, light: MARKET_LIGHT },
  cloaks: { top: 0x4a2a44, side: CLOAKS.floor, leaf: CLOAKS.coats[0], walls: [0x1c1622, 0x241a2a, 0x181420], roofs: CLOAKS.coats, window: CLOAKS.his, lit: 0, tall: 1.8, light: CLOAKS_LIGHT },
  fathom: { top: FATHOM.quayTop, side: FATHOM.quay, leaf: FATHOM.stripe, walls: FATHOM.walls, roofs: FATHOM.roofs, window: FATHOM.lamp, lit: 0.5, light: FATHOM_LIGHT },
  sunrise: { top: 0xf0d8a8, side: 0x7a6a6a, leaf: 0xff8a30, walls: [0xf6dcb4, 0xf2c0a0], roofs: [0xe8452e, 0xf2a81d], window: 0xffd070, light: nightLook(0xffd890, 0xffb050, 0xa8e0f0, SEAS.sunrise.shallow, { keyPower: [2.6, 2.6], hemiPower: [1.1, 1.1] }) },
};
export const placeOf = (id: string): Place => (PLACES as Record<string, Place>)[id] ?? PLACES.town;

/** A roof: its ridge runs along x, its foot is at the origin. */
export function gable(w: number, h: number, d: number) { const x = w / 2, z = d / 2, a = [-x, 0, z], b = [x, 0, z], c = [x, 0, -z], e = [-x, 0, -z], p = [-x * 0.86, h, 0], q = [x * 0.86, h, 0], g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([a, b, q, a, q, p, c, e, p, c, p, q, b, c, q, e, a, p, e, c, b, e, b, a].flat(), 3)); g.computeVertexNormals(); return g; }

export function boxScenery(id = level.id, more: Partial<Look> = {}): Scenery {
  const P = placeOf(id), sea: SeaLook = seaOf(id), group = new THREE.Group(), air = nightAir(sea), r = rng(41), pick = (a: number[]) => a[Math.floor(r() * a.length)], x0 = -40, x1 = level.goal.x + 60;
  group.add(skyOf(sea));
  // The land comes and goes: here a hill crowded with houses, there open water as far as the eye reaches.
  const crowd = (x: number, z: number) => THREE.MathUtils.smoothstep(noise(x * 0.045 + 3, z * 0.02 + 7), 0.36, 0.72), tall = P.tall ?? 1, rows: [z: number, w: number, h: number, up: number][] = [[-9, 4.2, 4.6, 0], [-15, 4.4, 6, 2.5], [-22, 4.8, 6.5, 6], [-31, 5.4, 7, 10], [-44, 6.5, 8, 15]];
  rows.forEach(([z, w, h, up], n) => {
    const parts: THREE.BufferGeometry[] = [], far = n * 10;
    for (let x = x0 - far; x < x1 + far;) {
      const k = crowd(x, z), ww = w * (0.65 + r() * 0.7), d = 3 + n * 0.8, low = -26, top = (h * (0.45 + r() * 0.75) + up * k) * tall - (1 - k) * (n > 1 ? 14 : 2), roof = pick(P.roofs), slope = ww * (0.3 + r() * 0.18); if (r() < 0.1 + (1 - k) * 0.6) { x += ww * 0.9; continue; }
      parts.push(gp(facet(new THREE.BoxGeometry(ww, top - low, d).translate(x + ww / 2, (top + low) / 2, z - d / 2)), pick(P.walls))); parts.push(gp(gable(ww + 0.6, slope, d + 0.6).translate(x + ww / 2, top, z - d / 2), roof));
      const step = 1.7 + n * 0.35, s = 0.6 + n * 0.08; for (let q = -9 + step / 2; q < top - 1.2; q += step * 1.15) for (let c = 0.95; c < ww - 0.7; c += step) { const on = r() < (P.lit ?? 0.6); parts.push(gp(facet(new THREE.PlaneGeometry(s, s * 1.55).translate(x + c, q, z + 0.03)), on ? P.window : 0x18283a, on ? (P.shine ?? 1.6) + n * 0.2 : 0)); }
      x += ww + 0.4 + r() * w * 0.3;
    }
    if (parts.length) group.add(mesh(merge(parts), glowMat({ min: 1, rim: 0.1 }, { roughness: 0.9 }), n < 2, n < 3));
  });
  // Far hills in the haze, and glass floats on the water, which rise and fall with it.
  const hills: THREE.BufferGeometry[] = []; for (let x = x0 - 160; x < x1 + 160; x += 26 + r() * 40) { const w = 16 + r() * 26, h = 8 + r() * 14; hills.push(gp(facet(new THREE.SphereGeometry(1, 14, 8).scale(w, h, 12).translate(x, -3, -150 - r() * 50)), pick(P.roofs))); }
  group.add(mesh(merge(hills), glowMat({ min: 1, rim: 0 }, { roughness: 1 }), false, false));
  const N = 90, balls = new THREE.InstancedMesh(gp(new THREE.SphereGeometry(1, 18, 12), 0xffffff, 0.42), glowMat({ life: false }, { roughness: 0.25 }), N), at = Array.from({ length: N }, () => [x0 + r() * (x1 - x0), -7 - 60 * r() ** 1.5, 0.35 + r() * 0.9, r() * 6] as const), M = new THREE.Matrix4(), tint = new THREE.Color(); balls.frustumCulled = false; for (let i = 0; i < N; i++) balls.setColorAt(i, tint.set([sea.shallow, sea.pearl[0], sea.pearl[1], 0x8ad8ff, 0xffe08a, 0xc8a8ff][i % 6])); if (level.tide) group.add(balls);
  return { group, horizon: air.color, sea, look: { ...P.light, ...more }, update(f) { air.update(f.dawn); for (let i = 0; i < N; i++) { const [x, z, q, a] = at[i]; M.makeScale(q, q, q).setPosition(x, seaTop(x, z) - 0.1 + 0.08 * Math.sin(f.time * 0.9 + a), z); balls.setMatrixAt(i, M); } balls.instanceMatrix.needsUpdate = true; }, setQuality() {} };
}
/** An empty room: a wall behind the floor, for a house that is not furnished yet. */
export function boxRoom(wall: number): Scenery {
  const group = new THREE.Group(), v = level.view!; group.add(mesh(merge([gp(new THREE.BoxGeometry(v.x1 - v.x0 + 30, 20, 0.5).translate((v.x0 + v.x1) / 2, 6, -4.5), wall)]), glowMat({ min: 1 }))); return { group, horizon: new THREE.Color(wall).multiplyScalar(0.4), update() {}, setQuality() {} };
}
const GLOW: Partial<Record<SolidKind, number>> = { float: 0.1, adrift: 0.12, letter: 0.18, tow: 0.08 };
/** `mine`: which platforms to draw. Thorns are boxes in a sharp colour, and what glass can push aside is thinner. */
export function boxExtras(id = level.id, mine: (o: Solid) => boolean = () => true): Extras {
  const group = new THREE.Group(), P = placeOf(id), mat = glowMat({ min: 1, rim: 0.2 }, { roughness: 0.85 }), still: THREE.BufferGeometry[] = [];
  const box = (w: number, h: number, d: number, c: number, glow = 0) => gp(facet(new THREE.BoxGeometry(w, h, d)), (_x, y, _z, o) => o.set(y > h / 2 - 0.01 ? c : c).multiplyScalar(y > h / 2 - 0.01 ? 1 : 0.8), glow);
  const all = level.solids.map((o, i) => {
    if (!mine(o)) return null; const ground = o.kind === 'ground' && !o.wake, deep = o.kind === 'sill' ? 1.8 : o.kind === 'adrift' || o.kind === 'tow' ? 3 : 2;
    // Ground: a face, and on top of it a paved edge that sticks out a little.
    if (ground) { still.push(box(o.w, o.h - 0.3, 7, P.side).translate(o.x + o.w / 2, o.y + (o.h - 0.3) / 2, -1.55)); const n = Math.max(1, Math.round(o.w / 1.6)); for (let k = 0; k < n; k++) still.push(box(o.w / n - 0.05, 0.32, 7.1, new THREE.Color(P.top).multiplyScalar(k & 1 ? 0.9 : 1).getHex()).translate(o.x + ((k + 0.5) * o.w) / n, o.y + o.h - 0.16, -1.5)); return null; }
    const m = mesh(box(o.w, o.h, deep, o.kind === 'sill' ? (o.leads === 'cupboard' ? 0x241a2a : 0xe84a30) : P.leaf, GLOW[o.kind] ?? 0), mat); m.position.set(o.x + o.w / 2, o.y + o.h / 2, o.kind === 'sill' ? 0 : -0.1); group.add(m); return { o, i, m, x: m.position.x, y: m.position.y };
  });
  for (const t of level.thorns) still.push(box(t.w, t.h, t.soft ? 0.5 : 1.4, id === 'pears' ? 0xc8ff3a : 0xd8f060, 0.25).translate(t.x + t.w / 2, t.y + t.h / 2, 0));
  if (still.length) group.add(mesh(merge(still), mat));
  return { group, onEvent() {}, reset() {}, update(s) { for (const a of all) if (a) { a.m.visible = !isGone(s, a.i); if (s.noon && isNoonKind(a.o)) { const [x, y] = noonAt(s, a.i); a.m.position.set(a.x + x, a.y + y, a.m.position.z); } } } };
}

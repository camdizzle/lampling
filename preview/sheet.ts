/** The sheet of twelve: one still for each place of World 3, in plain shapes but in its real light, with its real sea and through the game's own camera. Open preview/sheet.html#manual-<id>; pictures are taken by tools/sheet.cjs. What was decided is in docs/world3/sheet.md, the colours in src/worlds/<id>-look.ts. */
import * as THREE from 'three';
import { levels, nightPlaces, type LevelData, type Pt } from '../src/level';
import { worlds } from '../src/worlds';
import type { Frame, Look } from '../src/contracts';
import { nightAir, skyOf, type SeaLook } from '../src/sea';
import { Kit } from './sheet/kit';

export interface Still { /** where he stands, and the room round him */ level: Partial<LevelData> & { start: Pt }; sea: SeaLook; light: Partial<Look>; /** false: no sky at all */ sky?: false; build(k: Kit, group: THREE.Group): void | ((f: Frame, camera: THREE.PerspectiveCamera) => void) }
const places = import.meta.glob<{ still: Still }>('./sheet/*-still.ts'), id = location.hash.split('-')[1] ?? 'town'; nightPlaces(true);
const { still } = await places[`./sheet/${id}-still.ts`](), l = levels.find(q => q.id === id)!;
Object.assign(l, { solids: [], blooms: [], posts: [], motes: [], relics: [], thorns: [], waters: [], winds: [], spawns: [], signs: [], tide: undefined, calm: undefined, floor: -90, goal: { x: 9000, y: 0 }, fade: undefined, frames: undefined, ...still.level });
worlds[id] = { scenery() {
  const group = new THREE.Group(), k = new Kit(), air = nightAir(still.sea); if (still.sky !== false) group.add(skyOf(still.sea)); const each = still.build(k, group); group.add(k.build()); console.log(id, 'triangles', k.p.length / 9);
  return { group, horizon: air.color, sea: still.sea, look: still.light, update(f, camera) { each?.(f, camera); }, setQuality() {} };
} };
await import('../src/main');

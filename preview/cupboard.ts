/** What moves in World 3, in the light and at the water of the places where it lives: preview/cupboard.html?scene=<name>#manual-<level>. The scenery is the sheet of twelve's (preview/sheet), the small folk are the game's own (src/actors-cupboard.ts) and move by the game's own rules. Pictures: node preview/cupboard.shoot.cjs */
import * as THREE from 'three';
import { levels, nightPlaces, type LevelData, type Spawn } from '../src/level';
import { worlds } from '../src/worlds';
import { nightAir, skyOf } from '../src/sea';
import { createFloats } from '../src/floats';
import { createSleepers } from '../src/sleepers';
import { Kit } from './sheet/kit';
import type { Still } from './sheet';

interface Scene { at: string; spawns: Spawn[]; level?: Partial<LevelData> }
const V = (x0: number, x1: number, y0: number, y1: number) => ({ view: { x0, x1, y0, y1 } });
const SCENES: Record<string, Scene> = {
  // One of each, close by.
  cup: { at: 'market', spawns: [{ kind: 'cup', x: 1, y: 0, range: 0.8 }, { kind: 'cup', x: 3.4, y: 0, range: 0.7 }], level: V(-0.6, 4.4, -0.4, 1.8) },
  brolly: { at: 'market', spawns: [{ kind: 'brolly', x: 0.4, y: 2.3, range: 0.6, phase: 0.62 }, { kind: 'brolly', x: 3.1, y: 2.2, range: 0.9, phase: 0.16 }], level: V(-0.8, 4.2, 1, 4) },
  bolster: { at: 'beds', spawns: [{ kind: 'bolster', x: 1.4, y: 1, range: 0.9 }], level: { start: { x: -1.6, y: 2 }, ...V(-0.6, 3, 0.8, 2.8) } },
  spoon: { at: 'beds', spawns: [{ kind: 'spoon', x: 8.6, y: 0, range: 1.7 }], level: V(6, 11.2, -0.4, 3.6) },
  strait: { at: 'ferry', spawns: [{ kind: 'spoon', x: 4.2, y: 0, range: 1.7 }], level: V(1.6, 6.8, -0.5, 3.4) },
  lamp: { at: 'fathom', spawns: [{ kind: 'swing', x: -6.9, y: 4.6, range: 0, cord: 2.5, swing: 0.45 }, { kind: 'swing', x: -4, y: 4.6, range: 0, cord: 2.6, hangs: 1 }], level: { start: { x: -8.4, y: 0.4 }, ...V(-8, -3, 0.9, 3.7) } },
  sleeve: { at: 'cloaks', spawns: [{ kind: 'sleeve', x: 2.6, y: 0, range: 5 }, { kind: 'sleeve', x: -5.4, y: 7, range: 6, down: true }], level: { ...V(-3.2, 4.4, -0.3, 4), tide: { start: 30 } } },
  sleepers: { at: 'beds', spawns: [], level: { start: { x: 0, y: 6 }, solids: [{ kind: 'leaf', x: -2, y: 5.7, w: 4, h: 0.3 }], ...V(-4.4, 4.4, -0.7, 4.4) } },
  // The door by the small sleeve, and one that has shaken hands: DO=... in the shooter.
  child: { at: 'cloaks', spawns: [{ kind: 'sleeve', x: 2.2, y: 0, range: 2.4 }], level: { ...V(-3.2, 4.4, -0.3, 4), tide: { start: 30 } } },
  // As they are met, through the game's own camera.
  market: { at: 'market', spawns: [[1.6, 1.5], [4.4, 1], [7, 1.2], [10, 1], [-6.2, 1.4], [-8.8, 1]].map(([x, range]): Spawn => ({ kind: 'cup', x, y: 0, range })) },
  beds: { at: 'beds', spawns: [{ kind: 'bolster', x: -1, y: 1, range: 1.6 }, { kind: 'spoon', x: 6.4, y: 0, range: 2, phase: 0 }, { kind: 'spoon', x: 11, y: 0, range: 2, phase: 0 }] },
  town: { at: 'town', spawns: [{ kind: 'brolly', x: 3, y: 2.4, range: 1.2, phase: 0.55 }, { kind: 'brolly', x: 7.4, y: -2.6, range: 1.4, phase: 0.2 }, { kind: 'brolly', x: -6, y: -2, range: 1.4, phase: 0.75 }] },
  cloaks: { at: 'cloaks', spawns: [{ kind: 'sleeve', x: 5.4, y: 0, range: 6.2 }, { kind: 'sleeve', x: -8.4, y: 0, range: 5.4 }, { kind: 'sleeve', x: 1.6, y: 10.6, range: 6.5, down: true }, { kind: 'sleeve', x: -5, y: 10.8, range: 5, down: true }, { kind: 'sleeve', x: 10.5, y: 0, range: 5 }], level: { tide: { start: 30 } } },
};
const name = new URLSearchParams(location.search).get('scene') ?? 'market', scene = SCENES[name], places = import.meta.glob<{ still: Still }>('./sheet/*-still.ts'); nightPlaces(true);
const { still } = await places[`./sheet/${scene.at}-still.ts`](), l = levels.find(q => q.id === scene.at)!;
Object.assign(l, { solids: [], blooms: [], posts: [], motes: [], relics: [], thorns: [], waters: [], winds: [], signs: [], tide: undefined, calm: undefined, floor: -90, goal: { x: 9000, y: 0 }, fade: undefined, frames: undefined, ...still.level, ...scene.level, spawns: scene.spawns });
if (scene.level?.view) l.frames = undefined; if (name === 'lamp') l.solids = [...l.solids, { kind: 'tow', x: 60, y: -1, w: 8, h: 1 }];
/** Morning, for the sleepers' picture: `game` can reach it as `window.lit`. */
const lit = { v: 0 }; Object.assign(window, { lit });
/** The stand-ins of the sheet (cups, reaching coats) are left out where the real ones walk. */
class Stage extends Kit {
  private open: [depth: number, at: number][] = []; private deep = 0;
  push(x: number, y: number, z: number, ry = 0, s = 1) { this.deep++; if ((scene.at === 'market' && y === 0 || scene.at === 'cloaks') && z > -1 && s > 1.04 && s < 1.21) this.open.push([this.deep, this.p.length]); return super.push(x, y, z, ry, s); }
  pop() { const o = this.open.at(-1); if (o && o[0] === this.deep) { this.open.pop(); this.p.length = this.n.length = this.c.length = o[1]; this.k.length = (o[1] / 3) * 4; } this.deep--; return super.pop(); }
}
worlds[scene.at] = { scenery() {
  const group = new THREE.Group(), k = new Stage(), air = nightAir(still.sea); if (still.sky !== false) group.add(skyOf(still.sea)); const each = still.build(k, group); if (name !== 'sleepers') group.add(k.build());
  const beds = createSleepers(), balls = createFloats(); if (name === 'sleepers') { group.add(beds.group, balls.group); for (let i = 0; i < 9; i++) beds.put({ who: i + 1, x: -3.3 + (i % 3) * 3.1, y: 0.1 + Math.floor(i / 3) * 1.5, z: -Math.floor(i / 3) * 1.6, face: i % 2 ? 1 : -1, light: i % 3 === 1 ? () => (performance.now() > 0 ? lit.v : 0) : undefined }); for (let i = 0; i < 8; i++) balls.put({ x: -4 + i * 1.15, z: 1.2 + (i % 2) * 0.3, r: 0.22 + (i % 3) * 0.08 }); }
  return { group, horizon: air.color, sea: still.sea, look: still.light, update(f, camera) { each?.(f, camera); beds.update(f); balls.update(f); }, setQuality() {} };
} };
await import('../src/main');

/** Mr. Wend's room alone, in the real game: open preview/wend.html#manual-doors, or play it with #doors. Pictures: node preview/wend.shoot.cjs. The level's own data is replaced by the room of tests/wend-player.ts. */
import { levels, nightPlaces } from '../src/level';
import { worlds } from '../src/worlds';
import * as THREE from 'three';
import { nightAir, skyOf } from '../src/sea';
import { LIGHT, SEA } from '../src/worlds/doors-look';
import { wendView } from '../src/sim-wend';
import { ROOM } from '../tests/wend-player';

nightPlaces(true); const l = levels.find(q => q.id === 'doors')!, boxes = location.search.includes('boxes'); Object.assign(l, { ...ROOM, id: 'doors', tide: { start: -0.3 } });
if (!boxes) worlds.doors = { scenery() { const group = new THREE.Group(), air = nightAir(SEA); if (location.search.includes('sky')) group.add(skyOf(SEA)); return { group, horizon: air.color, sea: SEA, look: LIGHT, update() {}, setQuality() {} }; } };
await import('../src/main');
/** Somebody who knows how it goes, for a film of a whole meeting (preview/wend.film.cjs). */
Object.assign(window, { person: async (window: 'phone' | 'lying' | 'laptop', seed: number) => { const { meet } = await import('../tests/wend-player'); return meet({ late: 0.35, window, seed }).inputs; } });
/** `?middle`: in his room the picture looks towards the middle of it and not ahead of Lampling, as the report of this part asks of stage.ts. Without it an upright phone at the right mats shows more of the workshop next door than of him. */
if (location.search.includes('middle')) { const wait = setInterval(() => { const g = (window as never as { game?: { s: { x: number; face: number; vx: number }; stage: never } }).game; if (!g) return; clearInterval(wait); const R = g.stage as { update: (...a: unknown[]) => void; snap: (...a: unknown[]) => void; dist: number; camera: { aspect: number; fov: number } }; let lead = 0; const up = R.update.bind(R), snap = R.snap.bind(R);
  const aim = () => { const s = g.s, half = Math.min(42, R.dist) * Math.tan((16 * Math.PI) / 180) * R.camera.aspect, k = 0.55 * half; const v = wendView(s as never); return v === null ? s.face * 2.1 + s.vx * 0.12 : Math.max(-k, Math.min(k, v - s.x)); };
  Object.defineProperty(R, 'lead', { get: () => lead, set() {} }); R.snap = (...a) => { snap(...a); lead = aim(); }; R.update = (...a) => { lead += (aim() - lead) * (1 - Math.exp(-1.8 * (a[3] as number))); up(...a); }; }, 20); }
/** One end of him at each of two doors at once, as the board wants him: `peek(out of the front 0..1, out of the back 0..1, scale)` puts him into the picture, his doors 214 + 6 and 214 + 13, floor 0. */
Object.assign(window, { peek: async (front: number, back: number, size = 1) => {
  const { createWendBody, twoDoors } = await import('../src/wend-body'), { drenchAll } = await import('../src/sea'), g = (window as never as { game: { stage: { scene: THREE.Scene } } }).game, b = createWendBody(); b.group.scale.setScalar(size); b.group.position.set(214, 0.02, 1);
  b.show({ long: 12, at: twoDoors({ x: 6 / size, y: 0, z: 0, turn: 0.5 }, { x: 13 / size, y: 0, z: 0, turn: -0.5 }, [front, back]), sway: 0, look: [0.6, 0], lids: 0.15, rear: 0.3, yaw: 0.2, tail: 0.6, brows: 0.6 }); drenchAll(b.group); g.stage.scene.add(b.group); return b.triangles; } });

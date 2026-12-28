/** Nana Fathom alone, in the real game: open preview/nana.html#manual-fathom, or play it with #fathom. Pictures: node preview/nana.shoot.cjs. The level's own data is replaced by the room of tests/shell-player.ts, its land by open sea and one bare quay. `?boxes`: before anything was drawn. */
import { levels, nightPlaces } from '../src/level';
import { worlds } from '../src/worlds';
import * as THREE from 'three';
import { seeDrafts } from '../src/boards/webs';
import { drenchAll, nightAir, skyOf } from '../src/sea';
import { LIGHT, SEA } from '../src/worlds/fathom-look';
import { boxExtras, boxScenery } from './boxes';
import { ROOM, X } from '../tests/shell-player';

const boxes = location.search.includes('boxes');
seeDrafts(true); nightPlaces(true); const l = levels.find(q => q.id === 'fathom')!; Object.assign(l, { ...ROOM, id: 'fathom' });
worlds.fathom = { scenery() { if (boxes) return boxScenery('fathom'); const group = new THREE.Group(), air = nightAir(SEA); group.add(skyOf(SEA)); return { group, horizon: air.color, sea: SEA, look: LIGHT, update(f: { dawn: number }) { air.update(f.dawn); }, setQuality() {} }; }, extras: () => boxExtras('fathom', o => boxes || o.x < X - 10) } as never;
await import('../src/main');
type Game = { stage: { scene: THREE.Scene }; s: Record<string, never> & { noon: { shell: object; tide: object } }; advance(dt: number, i: object): void; draw(dt: number, paint?: boolean): void };
const game = () => (window as never as { game: Game }).game;
Object.assign(window, {
  /** Only her, at a size and a place: `body(near, x, z, scale)`. `pose(...)` then moves her for as long as asked. */
  body: async (near: boolean, x: number, y: number, z: number, size = 1) => {
    const { createNana } = await import('../src/nana'), n = createNana(true, near); n.group.position.set(x, y, z); n.group.scale.setScalar(size); drenchAll(n.group); game().stage.scene.add(n.group); let tri = 0; n.group.traverse(o => { const q = (o as THREE.Mesh).geometry; if (q) tri += (q.index ? q.index.count : q.attributes.position.count) / 3; }); Object.assign(window, { nana: n }); return Math.round(tri); },
  pose: (p: object, sec = 1) => { const n = (window as never as { nana: { update(p: object): void } }).nana; for (let t = 0; t < sec; t += 1 / 30) n.update({ time: 10 + t, dt: 1 / 30, ...p }); }, V: (x: number, y: number, z: number) => new THREE.Vector3(x, y, z),
  /** So many seconds go by, and nobody touches anything. */
  go: (sec: number) => { for (let i = 0; i < sec * 60; i++) { game().advance(1 / 60 + 1e-9, { x: 0, jump: false, dash: false }); game().draw(1 / 60, false); } return (game().s.noon.shell as { done: number }).done; },
  /** Puts him at a place of her shell (from its left side), the sea at a height, and what the rule remembers; then so many seconds go by with him holding still, or with `keep` set again in every step. */
  put: (x: number, y: number, sea: number, shell: object = {}, sec = 2, keep: object = {}, hero: object = {}) => {
    const g = game(), s = g.s; const set = () => { Object.assign(s, { x: X + x, y, vx: 0, vy: 0, ...hero }); Object.assign(s.noon.shell, keep); }; Object.assign(s, { x: X + x, y, vx: 0, vy: 0, grounded: true, hp: 3 }); Object.assign(s.noon.tide, { h: sea, to: sea, v: 0, by: sea > 15 ? 2 : sea > 9 ? 1 : sea > 4 ? 0 : -1 }); Object.assign(s.noon.shell, { lit: 0, t: 0, due: [], w: [], look: 0, done: 0, ...shell }); (g.stage as never as { snap(x: number, y: number): void }).snap(X + x, y);
    for (let i = 0; i < sec * 60; i++) { set(); g.advance(1 / 60 + 1e-9, { x: 0, jump: false, dash: false }); g.draw(1 / 60, false); } set(); },
});
/** The bell of the place is not rung here (props.ts hides it, as the report of this part asks). */
setInterval(() => game()?.stage.scene.traverse(o => { if (o.type === 'Group' && Math.abs(o.position.x - l.goal.x) < 0.01 && Math.abs(o.position.y - l.goal.y) < 0.01 && Math.abs(o.position.z + 0.75) < 0.01) o.visible = false; }), 50);

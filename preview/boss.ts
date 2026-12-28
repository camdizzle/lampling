/** Mother Hush in a stand-in chamber, driven by the real simulation. window.pv: run(inputs, cam), cam: game | wide | close | face. Without ?still it plays an idle hero live. */
import * as THREE from 'three';
import { createActors } from '../src/actors';
import { U } from '../src/art';
import { createBoss } from '../src/boss';
import { Fx } from '../src/fx';
import { level, levels, useLevel } from '../src/level';
import { createProps } from '../src/props';
import { create, step, DT } from '../src/sim';
import { Stage } from '../src/stage';

levels.push({ id: 'hush', name: 'Hush', line: '', dashFromStart: true, start: { x: 0, y: 0 }, floor: -7, solids: [{ kind: 'ground', x: -14, y: -5, w: 42, h: 5 }], blooms: [{ x: 7, y: 0 }], posts: [], motes: [], relics: [], drums: [], thorns: [], dash: null, goal: { x: 14, y: 0 }, boss: { x0: 3, x1: 25, y: 0, lamps: [{ x: 5, y: 0 }, { x: 14, y: 0 }, { x: 23, y: 0 }] }, spawns: [], signs: [], waters: [], bubbles: [], winds: [] });
useLevel(levels.length - 1); void level;
const stage = new Stage(document.getElementById('view') as HTMLCanvasElement), fx = new Fx(), props = createProps(), actors = createActors(), t0 = performance.now(), boss = createBoss(), built = performance.now() - t0; let s = create();
stage.resize(); stage.setQuality(2); stage.scene.background = new THREE.Color(0x141230); stage.setLook({ fog: [24, 90], hemiPower: [0.9, 1.4] }); stage.scene.add(fx.points, props.group, actors.group, boss.group);
{ // Dark indigo and brass bell chamber.
  const brass = new THREE.MeshStandardMaterial({ color: 0x8a5f2c, metalness: 0.8, roughness: 0.45 }), dark = new THREE.MeshStandardMaterial({ color: 0x27244a, roughness: 0.9 }), floor = new THREE.Mesh(new THREE.BoxGeometry(60, 1, 9), new THREE.MeshStandardMaterial({ color: 0x4a3a52, metalness: 0.3, roughness: 0.6 })); floor.position.set(8, -0.5, -1); floor.receiveShadow = true;
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(80, 40), dark); wall.position.set(10, 10, -9); wall.receiveShadow = true; stage.scene.add(floor, wall);
  for (let i = 0; i < 4; i++) { const g = new THREE.Mesh(new THREE.TorusGeometry(2.2 + (i % 2) * 1.4, 0.35, 10, 40), brass); g.position.set(i * 8.5 - 1, 5 + (i % 3) * 2, -7); stage.scene.add(g); const p = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.5, 24, 12), brass); p.position.set(i * 8.5 + 3, 6, -6); stage.scene.add(p); }
}
const horizon = new THREE.Color(0x2a2550), look = new THREE.Vector3(14, 3, 0); let time = 0, dawn = 0, back = 19.5;
const draw = (dt: number, cam: string, shown: boolean) => {
  time += dt; U.uTime.value = time; if (s.won) dawn = Math.min(1, dawn + dt / 4.5); U.uDawn.value = dawn; const f = { dt, time, hx: s.x, hy: s.y, dawn, day: 1 }; props.update(s, f); actors.update(s, f); boss.update(s, f); fx.update(s, f); if (!shown) { stage.update(s, s.x, s.y, dt, time, dawn, 0.5, horizon, 0); return; }
  stage.update(s, s.x, s.y, dt, time, dawn, 0.5, horizon, 0); const b = s.boss!, c = stage.camera; const fight = b.mode !== 'sleep' && b.mode !== 'calm';
  if (cam === 'wide') { look.set(s.x + (fight ? (14 - s.x) * 0.6 : 0), 4.3, 0); back = 27; c.position.set(look.x, look.y + 2, back); c.lookAt(look); }
  if (cam === 'close') { c.position.set(b.x, b.y + 2.4, 13); c.lookAt(b.x, b.y + 1.7, 0); }
  if (cam === 'face') { c.position.set(b.x, b.y + 2.3, 6.4); c.lookAt(b.x, b.y + 1.75, 0); }
  stage.render();
};
const tick = (a: number) => { step(s, { x: (a % 3) - 1, jump: a % 6 >= 3, dash: a >= 6 }); for (const e of s.events) { props.onEvent(e); actors.onEvent(e); boss.onEvent(e); fx.onEvent(e); } };
const reset = () => { s = create(); dawn = 0; props.reset(); actors.reset(); boss.reset(); fx.clear(); stage.snap(s.x, s.y); }; reset();
const pv = {
  built, stage, get s() { return s; }, reset,
  run(acts: number[], cam = 'wide') { acts.forEach((a, i) => { tick(a); if (i % 4 === 3) draw(1 / 30, cam, false); }); draw(1 / 60, cam, true); const b = s.boss!, i = stage.renderer.info; return { mode: b.mode, t: +b.t.toFixed(2), hp: b.hp, x: +b.x.toFixed(1), y: +b.y.toFixed(1), hx: +s.x.toFixed(1), calls: i.render.calls, tris: i.render.triangles }; },
  /** average milliseconds of our own update */ cost(n: number) { const f = { dt: 1 / 60, time, hx: s.x, hy: s.y, dawn, day: 1 }, t = performance.now(); for (let i = 0; i < n; i++) { f.time += 1 / 60; boss.update(s, f); } return (performance.now() - t) / n; },
  count() { let calls = 0, tris = 0; boss.group.traverseVisible(o => { if (o instanceof THREE.Mesh || o instanceof THREE.Sprite) { calls++; const g = (o as THREE.Mesh).geometry; if (o instanceof THREE.Mesh) tris += ((g.index ?? g.attributes.position).count / 3) * (o instanceof THREE.InstancedMesh ? o.count : 1); } }); return { calls, tris }; },
};
Object.assign(window, { pv });
if (!location.search.includes('still')) { let last = performance.now(), acc = 0; const keys = new Set<string>(); addEventListener('keydown', e => keys.add(e.code)); addEventListener('keyup', e => keys.delete(e.code)); const loop = (n: number) => { requestAnimationFrame(loop); const dt = Math.min(0.05, (n - last) / 1000); last = n; acc += dt; while (acc >= DT) { acc -= DT; tick(1 + (keys.has('ArrowRight') ? 1 : 0) - (keys.has('ArrowLeft') ? 1 : 0) + (keys.has('Space') ? 3 : 0) + (keys.has('ShiftLeft') ? 6 : 0)); } draw(dt, 'wide', true); }; requestAnimationFrame(loop); }

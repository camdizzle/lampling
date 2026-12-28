/** Old Vigil on a stand-in bank, driven by the real simulation and a simple player who tends the flowers. window.pv.run(seconds, cam); cam: game | head | bird. Without ?still, play it: arrows, space, shift; E starts the closing scene. */
import * as THREE from 'three';
import { createActors } from '../src/actors';
import { U, enliven, noise, paint } from '../src/art';
import { Fx } from '../src/fx';
import { level, levels, useLevel } from '../src/level';
import { nightAt, updatePools } from '../src/night';
import { createProps } from '../src/props';
import { create, step, sunDown, DT } from '../src/sim';
import { Stage } from '../src/stage';
import { createVigil, duskLight } from '../src/vigil';
import { NOON, noonSky, HORIZON } from '../src/worlds/noon-kit';

const pts = (a: number[][]) => a.map(([x, y]) => ({ x, y }));
levels.push({ id: 'vigilbox', name: 'Vigil', line: '', world: 2, fade: 9, dashFromStart: true, start: { x: 147, y: 34 }, floor: 20, solids: [{ kind: 'ground', x: 140, y: 26, w: 34, h: 8 }], blooms: pts([[153, 34], [161, 34], [169, 34]]), posts: [], motes: [], relics: [], drums: [], thorns: [], dash: null, goal: { x: 161, y: 34 }, boss: { x0: 150, x1: 172, y: 34, lamps: [], who: 'vigil', flowers: [0, 1, 2] }, spawns: [], signs: [], waters: [], bubbles: [], winds: [] });
useLevel(levels.length - 1);
const stage = new Stage(document.getElementById('view') as HTMLCanvasElement), fx = new Fx(), props = createProps(), actors = createActors(), t0 = performance.now(), boss = createVigil(), built = performance.now() - t0; let s = create();
U.uNoon.value = 1; HORIZON.value.set(0xf6dfc0); stage.resize(); stage.setQuality(2); stage.setLook(NOON); stage.scene.add(noonSky(), fx.points, props.group, actors.group, boss.group);
{ const g = new THREE.BoxGeometry(34, 8, 9, 100, 10, 26); g.translate(157, 30, -2); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); if (y > 33.99) p.setY(i, y + (z < -1 ? 0.35 * Math.min(1, (-1 - z) / 3) * noise(x * 0.4, z * 0.4) : 0)); else p.setZ(i, z + noise(x * 0.5, y * 0.8, 3) - 0.5); } g.computeVertexNormals();
  const m = new THREE.Mesh(paint(g, (x, y, _z, c) => c.set(y > 33.9 ? 0xf0dcc0 : 0xc9a888).multiplyScalar(0.9 + 0.1 * noise(x, y))), enliven(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 }), { rim: 0.1 })); m.receiveShadow = m.castShadow = true; stage.scene.add(m); }
const pools = level.blooms.map(b => ({ x: b.x, y: b.y + 1, r: 0 })); let time = 0, dawn = 0, life = 0, closing = false, closed = 0, tend = true; const A = new THREE.Vector3();
const draw = (dt: number, cam: string, shown: boolean) => {
  time += dt; U.uTime.value = time; if (s.won) dawn = Math.min(1, dawn + dt / 4.5); U.uDawn.value = dawn * dawn * (3 - 2 * dawn); U.uHero.value.set(s.x, s.y, 0); updatePools(pools, s, s.x, s.y, stage.camera.position.x, dt, U.uDawn.value); life += (nightAt(s.x, s.y + 0.6) - life) * (1 - Math.exp(-2 * dt));
  const f = { dt, time, hx: s.x, hy: s.y, dawn: U.uDawn.value, day: 1 }; stage.update(s, s.x, s.y, dt, time, f.dawn, life, HORIZON.value, 0); duskLight(stage.scene, f.dawn);
  if (closing) { closed += dt; if (boss.ending!.update(dt, time, stage.camera)) closing = false; }
  props.update(s, f); actors.update(s, f); boss.update(s, f); fx.update(s, f); fx.resize(stage.pxScale); if (!shown) return; const c = stage.camera;
  if (cam === 'head') { const h = boss.group.children[3].children.find(o => o.children.length > 6)!; h.getWorldPosition(A); c.position.set(A.x - 0.5, A.y + 0.3, A.z + 13); c.lookAt(A); }
  if (cam === 'bird') { c.position.set(163, 42, 52); c.lookAt(165, 41, -10); }
  stage.render();
};
const tick = (x: number, jump = false, dash = false) => { step(s, { x, jump, dash }); for (const e of s.events) { props.onEvent(e); actors.onEvent(e); boss.onEvent(e); fx.onEvent(e); if (e.type === 'boss-hit') stage.kick(0.9); } };
/** Runs to whichever flower is out, stays off the shadow, and sits with him when he yawns. */
const player = () => {
  const v = s.vigil!; let to = 161; if (v.mode === 'sleep') to = 156; else if (v.mode === 'yawn') to = tend ? 161 + (v.t < 1.5 ? 2.6 : 1.2) : 152; else if (v.mode === 'calm') to = v.t > 5 ? 161 : 162.4;
  else { let best = 99; for (const i of [0, 1, 2]) if (s.glow[i] < 1.5) { const d = Math.abs(level.blooms[i].x - s.x); if (d < best) { best = d; to = level.blooms[i].x; } } if (v.mode === 'tilt' && Math.abs(s.x - v.px) < 1.6) to = s.x + (s.x < 161 ? 4 : -4); }
  return Math.abs(to - s.x) < 0.25 ? 0 : Math.sign(to - s.x);
};
const reset = () => { s = create(); dawn = life = time = 0; closing = false; closed = 0; tend = true; for (const p of pools) p.r = 0; props.reset(); actors.reset(); boss.reset(); fx.clear(); stage.snap(s.x, s.y); }; reset();
const pv = {
  built, stage, boss, reset, get s() { return s; }, tend(on: boolean) { tend = on; },
  run(sec: number, cam = 'game') { const n = Math.round(sec * 120); for (let i = 0; i < n; i++) { tick(player()); if (i % 4 === 3) draw(1 / 30, cam, false); } draw(1 / 120, cam, true); return pv.info(); },
  /** plays on until the test passes, at most `max` seconds */ until(test: string, cam = 'game', max = 60) { const ok = new Function('s', 'v', 'k', `return ${test}`), st = s.t; let i = 0; while (!ok(s, s.vigil, sunDown(s.vigil!)) && s.t - st < max) { tick(player()); if (i++ % 4 === 3) draw(1 / 30, cam, false); } draw(1 / 120, cam, true); return pv.info(); },
  shot(cam: string) { draw(0.0001, cam, true); return pv.info(); }, close(flames: boolean[]) { closing = true; closed = 0; boss.ending!.start(flames); }, get closed() { return closed; },
  info() { const v = s.vigil!, i = stage.renderer.info; return { t: +s.t.toFixed(2), mode: v.mode, mt: +v.t.toFixed(2), hp: v.hp, dusk: +v.dusk.toFixed(1), sun: +sunDown(v).toFixed(2), gaze: +v.gaze.toFixed(1), target: v.target, x: +s.x.toFixed(1), flames: s.hp, won: s.won, closed: +closed.toFixed(1), calls: i.render.calls }; },
  cost(n: number) { const f = { dt: 1 / 60, time, hx: s.x, hy: s.y, dawn, day: 1 }, t = performance.now(); for (let i = 0; i < n; i++) { f.time += 1 / 60; boss.update(s, f); } return (performance.now() - t) / n; },
  count() { let calls = 0, tris = 0; boss.group.traverseVisible(o => { const m = o as THREE.Mesh; if (!m.geometry) return; calls++; if ((o as THREE.Points).isPoints) return; tris += ((m.geometry.index ?? m.geometry.attributes.position).count / 3) * ((o as THREE.InstancedMesh).isInstancedMesh ? (o as THREE.InstancedMesh).count : 1); }); return { calls, tris }; },
};
Object.assign(window, { pv });
if (!location.search.includes('still')) { let last = performance.now(), acc = 0; const keys = new Set<string>(); addEventListener('keydown', e => { keys.add(e.code); if (e.code === 'KeyE') pv.close(Array.from({ length: 21 }, (_, i) => i % 4 !== 2)); if (e.code === 'KeyR') reset(); }); addEventListener('keyup', e => keys.delete(e.code)); const loop = (n: number) => { requestAnimationFrame(loop); const dt = Math.min(0.05, (n - last) / 1000); last = n; acc += dt; while (acc >= DT) { acc -= DT; tick((keys.has('ArrowRight') ? 1 : 0) - (keys.has('ArrowLeft') ? 1 : 0), keys.has('Space'), keys.has('ShiftLeft')); } draw(dt, 'game', true); }; requestAnimationFrame(loop); }

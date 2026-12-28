import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { PAL, U, enliven, paintLife, std } from '../src/art';
import { level } from '../src/level';
import { create, type GameEvent } from '../src/sim';
import { createProps } from '../src/props';

const r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); r.setSize(innerWidth, innerHeight); r.toneMapping = THREE.ACESFilmicToneMapping; r.shadowMap.enabled = true; document.body.append(r.domElement);
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(32, innerWidth / innerHeight, 0.1, 200);
const cv = document.createElement('canvas'); cv.width = 4; cv.height = 256; const x = cv.getContext('2d')!, g = x.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, '#1d2a52'); g.addColorStop(0.5, '#4a3b70'); g.addColorStop(0.75, '#a85a70'); g.addColorStop(1, '#3a2c58'); x.fillStyle = g; x.fillRect(0, 0, 4, 256); const bg = new THREE.CanvasTexture(cv); bg.colorSpace = THREE.SRGBColorSpace; scene.background = bg;
scene.environment = new THREE.PMREMGenerator(r).fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.25;
const key = new THREE.DirectionalLight(0xffe2c0, 1.7); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); const sc = key.shadow.camera; sc.left = sc.bottom = -14; sc.right = sc.top = 14; key.shadow.bias = -0.0005; key.shadow.normalBias = 0.03; scene.add(key, key.target);
const back = new THREE.DirectionalLight(0xff8a60, 1.6); back.position.set(6, 5, -10); scene.add(back, new THREE.HemisphereLight(0x8fa4e8, 0x4a2f50, 0.55));
const gm = enliven(std(0x6f9a78));
for (const o of level.solids) if (o.kind === 'ground') { const m = new THREE.Mesh(new THREE.BoxGeometry(o.w, o.h, 4), gm); m.position.set(o.x + o.w / 2, o.y + o.h / 2, -0.4); m.receiveShadow = true; scene.add(m); }
const hero = new THREE.Mesh(new THREE.CapsuleGeometry(0.35, 0.35, 6, 14).translate(0, 0.525, 0), std(0xc9b78f)); hero.castShadow = true; scene.add(hero);
const props = createProps(); scene.add(props.group); let s = create(), time = 3;
const comp = new EffectComposer(r); comp.addPass(new RenderPass(scene, cam)); comp.addPass(new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), 0.55, 0.6, 0.85)); comp.addPass(new OutputPass());
const advance = (sec: number) => { for (let k = 0; k < Math.round(sec * 60); k++) { time += 1 / 60; props.update(s, { dt: 1 / 60, time, hx: hero.position.x, hy: hero.position.y, dawn: 0, day: 1 }); } };
/** Set state, run for `sec`, and draw one frame. */
(window as any).shot = (o: { x: number; y: number; d: number; hx?: number; hy?: number; life?: boolean; set?: any; ev?: GameEvent; sec?: number; reset?: boolean; up?: number; side?: number }) => {
  if (o.reset) { props.reset(); s = create(); }
  hero.position.set(o.hx ?? o.x - 1.4, o.hy ?? o.y - 1.2, 0); s.x = hero.position.x; s.y = hero.position.y; for (const k in o.set ?? {}) { const v = o.set[k]; if (v && typeof v === 'object') for (const i in v) (s as any)[k][i] = v[i]; else (s as any)[k] = v; }
  if (o.ev) props.onEvent(o.ev); advance(o.sec ?? 0.5); U.uTime.value = time;
  paintLife(o.life ? [{ x: o.x, y: o.y, r: 30 }] : []);
  cam.position.set(o.x + (o.side ?? 0), o.y + (o.up ?? o.d * 0.1), o.d); cam.lookAt(o.x, o.y, -0.3); key.position.set(o.x - 7, o.y + 12, 11); key.target.position.set(o.x, o.y, 0); back.target.position.set(o.x, o.y, 0); scene.add(back.target); back.position.set(o.x + 6, o.y + 5, -10);
  r.info.autoReset = false; r.info.reset(); comp.render(); return { calls: r.info.render.calls, tris: r.info.render.triangles };
};
const n = (o: THREE.Object3D) => { let t = 0; o.traverse(m => { const q = m as THREE.InstancedMesh; if (q.geometry && !(m as any).isSprite) t += ((q.geometry.index ?? q.geometry.attributes.position).count / 3) * (q.isInstancedMesh ? q.count : 1); }); return t; };
(window as any).total = n(props.group); (window as any).ready = true;
/** Checks: visible tops against collision tops, reset, and the cost of an update. */
(window as any).check = () => {
  props.reset(); s = create(); advance(0.1); scene.updateMatrixWorld(true); const ray = new THREE.Raycaster(); ray.camera = cam; const down = new THREE.Vector3(0, -1, 0), out: string[] = []; let worst = 0;
  level.solids.forEach((o, i) => { if (o.kind === 'ground' || o.kind === 'bramble') return; const top = o.y + o.h, off = o.kind === 'ferry' ? (() => { const k = 0.5 - 0.5 * Math.cos((2 * Math.PI * s.t) / o.period!); return [o.mx! * k, o.my! * k]; })() : [0, 0];
    for (let k = 0; k <= 20; k++) for (const z of [-0.2, 0.013, 0.2]) { ray.set(new THREE.Vector3(o.x + off[0] + 0.03 + ((o.w - 0.06) * k) / 20, top + off[1] + 0.3, z), down); ray.far = 0.8; const h = ray.intersectObject(props.group, true).filter(q => (q.object as THREE.Mesh).isMesh && !(q.object as THREE.InstancedMesh).isInstancedMesh)[0]; const e = h ? h.point.y - top - off[1] : -9; if (Math.abs(e) > 0.02) out.push(`${i} ${o.kind} k${k} z${z} ${e.toFixed(3)}`); else worst = Math.max(worst, Math.abs(e)); } });
  const t0 = performance.now(); advance(10); const idle = (performance.now() - t0) / 600; s.blooms.fill(true); s.post = 8; s.won = true; s.hasDash = true; s.motes.fill(true); const t1 = performance.now(); advance(3); const busy = (performance.now() - t1) / 180;
  let lights = 0, nan = 0; props.group.traverse(o => { if ((o as THREE.PointLight).isPointLight) lights++; const a = (o as THREE.Mesh).geometry?.attributes.position?.array; if (a) for (let n = 0; n < a.length; n++) if (!Number.isFinite(a[n])) nan++; });
  props.reset(); s = create(); return { worst, miss: out.length, out: out.slice(0, 40), idle, busy, lights, nan };
};

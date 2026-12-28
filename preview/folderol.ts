/** All her poses side by side, by day and by night. `pv.draw(night, seconds)`. */
import * as THREE from 'three';
import { createFolderol, folderolPose, type FolderolPose } from '../src/folderol';
import { U } from '../src/art';

const r = new THREE.WebGLRenderer({ canvas: document.getElementById('view') as HTMLCanvasElement, antialias: true, preserveDrawingBuffer: true }), night = { value: 0 }, scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(20, innerWidth / innerHeight, 0.1, 100);
r.setSize(innerWidth, innerHeight, false); r.toneMapping = THREE.ACESFilmicToneMapping; r.shadowMap.enabled = true; U.uNoon.value = 1;
const key = new THREE.DirectionalLight(0xfff0d6, 3.4), hemi = new THREE.HemisphereLight(0x6f95ff, 0xf2d9b8, 1.25), back = new THREE.DirectionalLight(0xffe2b8, 0.9); key.position.set(-3, 5, 6); back.position.set(4, 4, -6); scene.add(key, hemi, back);
const poses: Partial<FolderolPose>[] = [{ turn: 0.15 }, { turn: 0.9, tidy: 1 }, { turn: -0.8, walk: 1, step: 0.35 }, { turn: 0.8, sit: 1, cling: 1, lean: -0.1 }, { turn: 0.4, sit: 1, cling: 1, fright: 0.7, lean: 0.2 }, { turn: 0.3, fright: 1 }, { turn: -0.8, carry: 1, walk: 1, step: 1.1 }, { turn: 0.3, hang: 1, up: 0.8 }, { turn: 0.4, ease: 1, peg: 1, up: 0.45 }, { away: 1, ease: 1, up: 0.7, turn: 0.2 }, { asleep: 1, turn: 0.3 }, { asleep: 1, turn: -0.6 }];
const all = poses.map((q, i) => { const f = createFolderol(night), p = { ...folderolPose(), ...q }; f.group.position.set((i % 6 - 2.5) * 1.15, i < 6 ? 1.35 : 0, 0); scene.add(f.group); return { f, p }; }); cam.position.set(0, 1.6, 9.4); cam.lookAt(0, 1.12, 0);
const pv = { draw(n = 0, t = 1.2) { night.value = n; U.uTime.value = t; scene.background = new THREE.Color(n ? 0x141a4a : 0xe6e0d8); key.intensity = n ? 0.9 : 3.4; key.color.set(n ? 0x9fb4ff : 0xfff0d6); for (const { f, p } of all) { const { group } = f, at = group.position.clone(); f.pose(t, p); group.position.copy(at); } r.render(scene, cam); return r.info.render.triangles; } }; (window as unknown as { pv: typeof pv }).pv = pv; pv.draw();

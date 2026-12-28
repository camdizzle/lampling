/** The Bare Reef: a sea bed after the sea went away. Blank and bony by day; in a pool of night it remembers what it was. */
import * as THREE from 'three';
import type { Scenery } from '../contracts';
import { level } from '../level';
import { stock } from './reef-coral';
import { distance, dress, foreground } from './reef-dress';
import { antler, endShell, greatShell, middle, skeleton } from './reef-giants';
import { Reef, reefMat } from './reef-kit';
import { BEYOND, block, fossils, plain, stalks, styleOf } from './reef-land';
import { drift, ghost, sky, wanderers } from './reef-night';
import { HORIZON, NOON } from './noon-kit';

export function createScenery(): Scenery {
  const group = new THREE.Group(), horizon = HORIZON.value; group.name = 'reef'; horizon.set(0xf6e2c8);
  const S = stock(0.6), W = stock(0.42), /** pressed into rock, so half of each is out of sight */ F = stock(0.3), near = new Reef(10), far = new Reef(36), mid = new Reef(24), pale = new Reef(24), mat = reefMat({ keep: 0.13 }), hazy = reefMat({ edge: 0.55, glow: 1.4, sway: false, far: true });
  for (const o of level.solids) if (o.kind === 'ground') block(o, styleOf(o), near.at(o.x + o.w / 2));
  fossils(near, S, W, F); stalks(near, S); skeleton(near, W); greatShell(near); antler(near, pale); endShell(near); for (const o of BEYOND) block(o, styleOf(o), near.at(o.x + o.w / 2)); dress(near, S, W); foreground(near, S); distance(far, W); middle(mid, W);
  near.build(mat, group); far.build(hazy, group, false); mid.build(reefMat({ keep: 0.16, edge: 0.72, glow: 1.25, haze: 0.12 }), group, false); pale.build(reefMat({ keep: 0.04, edge: 0.4, haze: 0.42 }), group, false); plain(hazy, group);
  const fish = wanderers(), whale = ghost(), specks = drift(); group.add(sky(), whale.mesh, fish.mesh, specks.mesh);
  return { group, horizon, look: { ...NOON, away: 1.18, fog: [32, 125] }, update(f, camera) { whale.update(f.time, camera); fish.update(f.time, camera); specks.update(camera); }, setQuality(q) { specks.mesh.visible = q > 0; } };
}

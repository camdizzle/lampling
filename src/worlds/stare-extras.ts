/** What moves in The Staring Field: the faces that bend down to him, and the small life among them. */
import * as THREE from 'three';
import type { Extras } from '../contracts';
import { Faces } from './stare-faces';
import { Life } from './stare-life';

export function createExtras(): Extras {
  const group = new THREE.Group(), faces = new Faces(), life = new Life(); group.name = 'stare extras'; group.add(faces.group, life.group);
  return { group, update(s, f) { faces.update(s, f); life.update(s, f); }, onEvent(e) { faces.onEvent(e); life.onEvent(e); }, reset() { faces.reset(); life.reset(); } };
}

/** What the three bonus houses share. */
import * as THREE from 'three';
import type { Extras } from '../contracts';

/** Extras that draw what the rules of the house say. */
export const extras = (group: THREE.Group, update: Extras['update'], o: Partial<Extras> = {}): Extras => ({ group, update, onEvent() {}, reset() {}, ...o });

/** Hero, snuffers and dustmoths behind one small interface. */
import * as THREE from 'three';
import type { Actors } from './contracts';
import { createHero } from './actors-hero';
import { createCreatures } from './actors-creatures';
import { createNightfolk } from './actors-cupboard';
import { createNoonfolk, createReflection } from './actors-noon';
import { createTallfolk } from './actors-tall';
import { level, isNight, isNoon, isTall } from './level';

export function createActors(): Actors {
  const group = new THREE.Group(), hero = createHero(), folk = isNoon() ? createNoonfolk() : isNight() ? createNightfolk() : isTall() ? createTallfolk() : createCreatures(), all: Omit<Actors, 'group'>[] = [hero, folk]; group.name = 'actors'; group.add(hero.group, folk.group);
  // Mirror levels show the hero twice.
  if (level.gates) { const twin = createReflection(); group.add(twin.group); all.push(twin); }
  return {
    group,
    update(s, f) { for (const a of all) a.update(s, f); },
    onEvent(e) { for (const a of all) a.onEvent(e); },
    reset() { for (const a of all) a.reset(); },
  };
}

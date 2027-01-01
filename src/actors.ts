/** Hero, snuffers and dustmoths behind one small interface. */
import * as THREE from 'three';
import type { Actors } from './contracts';
import { createHero } from './actors-hero';
import { createCreatures } from './actors-creatures';
import { createNightfolk } from './actors-cupboard';
import { createNoonfolk, createReflection } from './actors-noon';
import { createNoonMore } from './actors-noon-more';
import { createDuskMore } from './actors-one-more';
import { createVisitors } from './actors-visitors';
import { createAiryfolk } from './actors-airy';
import { createColdfolk } from './actors-cold';
import { createPipedfolk } from './actors-piped';
import { createDuskfolk } from './actors-dusk';
import { createTallfolk } from './actors-tall';
import { level, isNight, isAiry, isCold, isNoon, isDusk, isPiped, isTall } from './level';
import { journey } from './sim-organ';

/** How far back that is. */
const BEHIND = -3.1;
export function createActors(): Actors {
  const group = new THREE.Group(), hero = createHero(), folk = isNoon() ? createNoonfolk() : isNight() ? createNightfolk() : isTall() ? createTallfolk() : isDusk() ? createDuskfolk() : isPiped() ? createPipedfolk() : isCold() ? createColdfolk() : isAiry() ? createAiryfolk() : createCreatures(), all: Omit<Actors, 'group'>[] = [hero, folk]; group.name = 'actors'; group.add(hero.group, folk.group);
  const more = isNoon() ? createNoonMore() : !level.world ? createDuskMore() : level.world! > 4 ? createVisitors() : null; if (more) { group.add(more.group); all.push(more); }
  // Mirror levels show the hero twice.
  if (level.gates) { const twin = createReflection(); group.add(twin.group); all.push(twin); }
  let low = 0, deep = 0;
  return {
    group,
    update(s, f) {
      for (const a of all) a.update(s, f);
      // He makes himself small; and behind the scenery he walks further back than anybody (sim-secret.ts).
      low += ((s.duck || s.slide && s.grounded ? 1 : 0) - low) * Math.min(1, f.dt * 16); deep += ((s.secret?.back ? 1 : 0) - deep) * Math.min(1, f.dt * 9); const k = 1 - 0.38 * low; hero.group.visible = journey(s)?.phase !== 'along'; hero.group.scale.set(1 + 0.16 * low, k, 1 + 0.16 * low); hero.group.position.set(-0.16 * low * f.hx, f.hy * (1 - k), BEHIND * deep);
    },
    onEvent(e) { for (const a of all) a.onEvent(e); },
    reset() { low = deep = 0; for (const a of all) a.reset(); },
  };
}

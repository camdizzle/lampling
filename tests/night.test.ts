import { describe, expect, it } from 'vitest';
import { ground, room } from './night-lab';
import { airyPlaces, coldPlaces, duskPlaces, NIGHT_IDS, WORLDS, isNight, level, levels, nightPlaces, pipedPlaces, tallPlaces, useLevel } from '../src/level';
import { BOOK } from '../src/audio-noon';
import { LANDS } from '../src/boards';
import { THREE } from '../src/boards/three/web';
import { WEBS } from '../src/boards/webs';
import { SEAS } from '../src/sea';
import { HOUSES } from '../src/houses';
import { houseRoom } from '../src/levels/houses';
import { FIRST, lullaby } from '../src/audio-lullaby';
import { worlds } from '../src/worlds';

const HIDDEN = levels.filter(l => (l.world ?? 1) < 4).length, SWITCHED = !!WEBS[2]; duskPlaces(false); pipedPlaces(false); coldPlaces(false); airyPlaces(false); tallPlaces(false); nightPlaces(true);

describe('World 3 is entered everywhere', () => {
  it('and only shows once its board is on', () => { nightPlaces(false); expect(levels.some(l => l.world === 3)).toBe(false); expect(levels.length).toBe(17); nightPlaces(true); expect(HIDDEN).toBe(SWITCHED ? 29 : 17); expect(WORLDS[2]).toEqual([17, 28]); });
  it('in the order of its board', () => { expect(THREE.played.map(k => THREE.node(k).level)).toEqual(NIGHT_IDS); expect(levels.slice(17).map(l => l.id)).toEqual(NIGHT_IDS); });
  it.each(NIGHT_IDS)('%s: a world to draw, a piece to play, a sea, and one name in all places', id => {
    const l = levels.find(q => q.id === id)!, n = THREE.nodes.find(q => q.level === id)!; expect(worlds[id]).toBeDefined(); expect(BOOK[id]).toBeDefined(); expect(SEAS).toHaveProperty(id); expect(n.name).toBe(l.name); expect(l.line.length).toBeGreaterThan(4); expect(!!l.tide || l.calm === true).toBe(true); useLevel(levels.indexOf(l)); expect(isNight()).toBe(true);
  });
  it('its board, its three encounters and its two houses have music and rooms', () => { for (const id of ['wend', 'buttonby', 'shell', 'sail', 'cup', LANDS[2].music]) expect(BOOK[id], id).toBeDefined(); for (const k of ['sail', 'cup'] as const) { expect(HOUSES[k]).toBeDefined(); expect(houseRoom(k)).not.toBeNull(); expect(worlds[k]).toBeDefined(); } });
  it('the lullaby is one tune, whole or without its first note', () => { const a = lullaby(true, 0), b = lullaby(false, 0); expect(JSON.stringify(a)).not.toBe(JSON.stringify(b)); expect(JSON.stringify(a)).toContain(String(FIRST)); });
});
describe('whoever asks for no tide has none', () => { it('a room without a sea keeps its breath clock and has no sea', () => { const s = room({ solids: [ground(-10, 10, 0)] }); expect(s.noon?.tide).toBeUndefined(); expect(level.tide).toBeUndefined(); }); });

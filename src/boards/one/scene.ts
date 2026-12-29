/** World 1's board: two banks in the clouds, the ship that tows the dusk over them, and Tallow Keep. */
import * as THREE from 'three';
import type { BoardDef, BoardScene, Framing } from '../../board/def';
import { outline } from '../../board/frame';
import { EMBLEMS } from './emblems';
import { Finale } from './finale';
import { HOOKS, Ropes, SHIP, buildBridge, buildKeep, buildShip, mooring } from './keep';
import { B, BRIDGE, FOOT, Kit, SLOT, SPACE, V, X, Z, base, boardMat, clamp, land, lerp, lit, smoothstep, st } from './kit';
import { ASPECT, CUT, buildLand } from './land';
import { buildHouses, buildPlaces, cloth, downs, wheel } from './places';
import { DAWN_AT, END, FURL, LEAPS, LET, LETS, LIGHT, STAIR, UNFOLD } from './times';

/** When a lamp is lit, in seconds: the bridge turns, the road over it is laid, a spark reaches the Keep's door, or runs up the tow rope to the ship, which has to let go. */
const TURN = [1.4, 3.0], AFTER = 3.5, DOOR = 1.55, SNAP = 1.15;

function framing(): Framing {
  const whole = outline(SPACE, { c: 7, r: 3.55, half: [7.75, 5.1], drop: r => (r > 7 ? 1.25 : 0) }), west = whole.filter(q => q[0] < X(7.7)), east = whole.filter(q => q[0] > X(6.4));
  const ship = (dx: number): [number, number, number] => [SHIP.x + dx, SHIP.y + 2.15, SHIP.z], keep: [number, number, number] = [X(FOOT.K[0]), base(FOOT.K[1]) + 2.5, Z(FOOT.K[1])], tree: [number, number, number] = [X(3), base(-0.85) + 2.35, Z(-0.85)];
  return { whole: [...whole, ship(-0.05), keep, tree], pages: [[...west, ship(-0.05), tree, [X(7.7), 0.2, Z(4)], [X(-0.5), base(8), Z(8)]], [...east, ship(0.6), keep, [X(6.5), 0.2, Z(4)]]], pageAt: x => (x > 0.2 ? 1 : 0) };
}

export const BOARD_ONE: BoardDef = {
  ground: SPACE, kit: Kit, horizon: 0xb8543f, emblems: EMBLEMS, lampColour: { '5': [0.42, 1.0, 0.82] },
  look: { key: [0xffe0c4, 0xffe6c0], keyPower: [2.35, 2.6], back: [0xff8a5c, 0xffc890], backPower: [1.0, 1.2], sky: [0xa4b0ff, 0xd8dcff], ground: [0x8a5068, 0xd09080], hemiPower: [1.35, 1.5], fog: [200, 600], bloom: 0.42, exposure: 1.06, bloomAt: 1.5, corners: 0.74 },
  air: [{ at: '4', kind: 'leaf', n: 26, w: 2.6, h: 1.8, up: 1.9 }, { at: '3', kind: 'letter', n: 16, w: 2.8, h: 2.2, up: 1.9 }],
  build({ group, L, t, low, leaf, glass, solid, put, calm }): BoardScene {
    const S = B.uS.value, bag = { t, leaf, glass, L }; buildLand(low, leaf, low, group); buildPlaces(bag); buildHouses(bag); buildKeep(bag); mooring(t);
    const ship = new THREE.Group(), hull = new Kit(), set = new Kit(), rolled = new Kit(), glows: number[][] = []; const rig = buildShip(hull, set, rolled, (...h) => glows.push(h)); put(hull, solid, ship, 'ship'); const sails = put(set, solid, ship, 'sails'), tied = put(rolled, solid, ship, 'tied'); ship.position.set(SHIP.x, SHIP.y, SHIP.z); group.add(ship); for (const [x, y, z, s, c, p] of glows) L.halo(V(SHIP.x + x, SHIP.y + y, SHIP.z + z), s, c, p, SLOT.one);
    const hills = new THREE.Group(); { const k = new Kit(true); downs(k); put(k, boardMat({ map: cloth() }), hills, 'downs'); const [c, r] = FOOT['2']; hills.position.set(X(c), land(c, r) - 0.02, Z(r)); group.add(hills); }
    const big = new THREE.Group(); { const k = new Kit(); wheel(k); put(k, solid, big, 'wheel'); big.position.set(X(6.93), base(1.6) + 0.16, Z(1.55)); big.rotation.order = 'YXZ'; big.rotation.y = 0.5; group.add(big); }
    const bridge = new THREE.Group(); { const k = new Kit(); buildBridge(k, t); put(k, solid, bridge, 'bridge'); bridge.position.set(X(BRIDGE.c), base(6) + 0.02, Z(6)); group.add(bridge); }
    const finale = new Finale(ship, sails, tied, rig, L, (k, name) => put(k, solid, group, name)), ropes = new Ropes(); group.add(finale.captain, ropes.mesh);

    /** How far the bridge has turned, how far it should, and how long it waits; the ship's shudder when a rope lets go; and how slack each rope is. */
    let span = 0, spanGoal = 0, spanWait = 0, shake = 0, shakeWait = 0; const slack = ropes.order.map(() => 1), slackWait = ropes.order.map(() => 0), free = (id: string, done: Set<string>) => done.has(id) || done.has('K');
    return {
      frame: framing(), wayOut: () => S[SLOT.stair] === 1, window(w, h) { ASPECT.value = w / h; CUT.value = clamp(w / h, 0.85, 1.15); },
      goals(p, set, onward) {
        const all = p.done.has('K'); spanGoal = p.done.has('N') || p.gates?.has('bridge') ? 1 : 0;
        set(SLOT.door, p.done.has('5') ? 1 : 0); set(SLOT.door + 1, p.done.has('6') ? 1 : 0); set(SLOT.bridge, spanGoal); set(SLOT.tallow, all ? 1 : 0); set(SLOT.stair, onward ? 1 : 0); set(SLOT.keep, all ? 1.8 : 1.55);
      },
      rest(p) { span = spanGoal; spanWait = shake = shakeWait = 0; ropes.order.forEach((id, i) => { slackWait[i] = 0; slack[i] = free(id, p.done) ? 1 : 0; }); },
      finish(n) {
        const { id, last } = n, turns = n.opened.includes('bridge'), rope = ropes.order.indexOf(id), tight = ropes.order.map((_, k) => k).filter(k => slack[k] < 1);
        n.wait(SLOT.bridge, TURN[1]); n.wait(SLOT.door, DOOR); n.wait(SLOT.door + 1, DOOR); n.wait(SLOT.tallow, LIGHT); n.wait(SLOT.day, DAWN_AT); n.wait(SLOT.stair, STAIR);
        /* a rope that is still tight: after the ship has gone home there is none */ const pulls = tight.includes(rope), door = id === '5' || id === '6'; shakeWait = 0;
        if (pulls) { const at = door ? 0.35 : SNAP; n.cue(door ? 0 : at, 'rope'); slackWait[rope] = at; shakeWait = door ? 0 : at; if (!door) n.spark(HOOKS[rope].clone().applyMatrix4(ship.matrixWorld), at); } spanWait = turns ? TURN[0] : 0;
        if (turns) { n.gate('bridge', AFTER); for (let k = 0; k < 6; k++) n.cue(TURN[0] + ((k + 0.6) * (TURN[1] - TURN[0])) / 6, 'clack', k); n.cue(TURN[1], 'lock'); n.tell('lock'); }
        if (door) { n.spark(V(X(FOOT.K[0]) + 0.05, base(FOOT.K[1]) + 0.55, Z(FOOT.K[1]) + 0.75), DOOR); n.hold(DOOR + 1); n.cue(DOOR, 'door', n.p.done.has('5') && n.p.done.has('6') ? 1 : 0); }
        if (last) { n.light(LIGHT); FURL.forEach((at, k) => n.cue(at, 'sails', k)); tight.forEach((k, i) => { n.cue(LET + i * LETS, 'rope', i); slackWait[k] = LET + i * LETS; }); LEAPS.forEach(([, at]) => n.cue(at, 'arrive')); n.cue(DAWN_AT, 'dawn'); n.tell('dawn'); for (let k = 0; k < 6; k++) n.cue(STAIR + (UNFOLD * (k + 0.5)) / 6, 'square', k); n.ends(END); }
        if (pulls || (last && tight.length)) shake = 1;
      },
      update({ dt, time, p, light, finale: since }) {
        // the bridge: once from along the stream to across it
        if (spanWait > 0) spanWait -= dt; else if (span < spanGoal) span = Math.min(1, span + dt / (TURN[1] - TURN[0])); { const n = 6, k = span * n, e = Math.floor(k), q = k - e, click = (e + smoothstep(q, 0.25, 0.8)) / n; bridge.rotation.y = (1 - (span >= 1 ? 1 : click)) * 1.46; big.rotation.z = calm ? 0 : S[lit('N')] * time * 0.35 + click * 2.4; }
        if (shakeWait > 0) shakeWait -= dt; else shake = Math.max(0, shake - dt * 0.7); const jolt = shakeWait > 0 ? 0 : shake; ship.rotation.z = calm ? 0.02 : 0.026 * Math.sin(time * 1.26) + jolt * 0.05 * Math.sin(time * 9); ship.position.y = SHIP.y + (calm ? 0 : 0.045 * Math.sin(time * 0.9)) - 0.05 * light; ship.rotation.y = 0.10; ship.updateMatrixWorld(); finale.update(since, time, calm);
        ropes.order.forEach((id, i) => { if (slackWait[i] > 0) slackWait[i] -= dt; else slack[i] = Math.min(free(id, p.done) ? 1 : 0, slack[i] + dt / 1.1); ropes.u.uFrom.value[i].copy(HOOKS[i]).applyMatrix4(ship.matrixWorld); const k = slack[i]; ropes.u.uPull.value[i].set(k * k * (3 - 2 * k), Math.min(1, S[st(id)])); });
        hills.scale.set(1 + (calm ? 0 : 0.008 * Math.sin(time * 1.571)), 1 + (calm ? 0 : 0.055 * Math.sin(time * 1.571)), 1); hills.scale.multiplyScalar(lerp(0.94, 1, clamp(S[st('2')], 0, 1)));
      },
      lamps({ light }, set) {
        const [kc, kr] = FOOT.K, [ac, ar] = FOOT.A; set('K', X(kc), land(kc, kr) + 1.0, Z(kr) + 0.95, S[SLOT.tallow] * (1.1 - 0.4 * light));
        set(0, X(ac), 1.0, Z(ar) + 0.7, 0.7 * S[lit('A')] * (1 - 0.5 * light)); set(1, SHIP.x - 1.9, SHIP.y + 0.5, SHIP.z + 0.3, 0.6 * (1 - light));
      },
    };
  },
};

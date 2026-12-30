/** Sound for the game. Silent, never throwing, wherever Web Audio is missing or refuses to run. */
import type { Audio } from './contracts';
import type { GameEvent, State } from './sim';
import { level, type Solid } from './level';
import { wheel } from './night';
import { Engine, type Effect } from './audio-engine';
import { CLOSING } from './audio-boards';
import { HOUSES_TWO } from './audio-house';
import { BOOK, LANDS_TWO } from './audio-noon';
import { LANDS_THREE, OWN_STATE, seaIs } from './audio-three';
import { LANDS_FIVE } from './audio-five';
import { LANDS_SEVEN } from './audio-seven';
import { LANDS_EIGHT } from './audio-eight';
import { LANDS_SIX } from './audio-six';
import { LANDS_FOUR } from './audio-four';
import type { BoardSound } from './board/def';
import type { Kit } from './audio-noon-fx';
import { fallEar } from './audio-fall';
import { sortingEar } from './audio-sorting';

const AHEAD = 0.5, TICK = 80, RUSH = 24;

/** Hears what a level gives no event for. Called each frame; `sound` plays one of the level's own, `hold` one that lasts until the next call. */
export type Ear = (s: State, t: number, x: number, y: number, to: { sound(kind: Effect, n: number, x?: number): void; hold(make: ((k: Kit, t: number) => (t: number) => void) | null): void; /** the score gets it as `Mood.cue` */ cue(n: number): void }) => void;
export const EARS: Record<string, () => Ear> = { sorting: sortingEar, fall: fallEar, ...Object.fromEntries(Object.entries({ ...LANDS_TWO, ...LANDS_THREE, ...LANDS_FOUR, ...LANDS_FIVE, ...LANDS_SIX, ...LANDS_SEVEN, ...LANDS_EIGHT, ...HOUSES_TWO }).flatMap(([id, l]) => (l.ear ? [[id, l.ear]] : []))) };

/** What only some places need. */
export interface LandAudio {
  /** The Snoring Downs: the level's clock (`State.t`, as drawn) and the hero's place, each frame. Does nothing in a level without hills. */ setHills(t: number, x: number): void;
  /** The Old Sorting House and The Falling Wood: the level itself, its clock and the hero's place, as drawn, each frame. Does nothing anywhere else. */ hear(s: State, t: number, x: number, y: number): void;
  /** The Dusk Hauler: the level as it is and its clock (`State.t`, as drawn), each frame. Does nothing in any other level. */ setShip(s: State, t: number, x: number): void;
  /** The closing scene, `t` seconds in, each frame; -1 when it is over or skipped. Only those in `CLOSING` have music of their own. */ setScene(t: number): void;
  /** The board: the ids of all lit stops, and the one where he stands. The map's tune gains a part for each. */ setPlaces(lit: readonly string[], spot: string): void;
  /** One of the board's small sounds; `n`: which one of a row, from 0. */ board(kind: BoardSound, n: number): void;
}
/** Landing on a washing line is not like landing on grass. */
const onLine = (e: GameEvent) => e.type === 'land' && level.solids.some(o => o.kind === 'hill') && level.solids.some(o => o.kind === 'leaf' && o.y + o.h > 5 && Math.abs(o.y + o.h - e.y) < 0.1 && e.x > o.x - 0.4 && e.x < o.x + o.w + 0.4);

/** On the ship an effect wants to know which sail, or the how-manieth time he is lit. */
const counted = (e: GameEvent) => (e.type === 'hoist' ? level.solids[e.i ?? -1]?.lamp : e.type === 'boss-hit' && level.boss?.who === 'tallow' ? e.i : e.n);
/** Nor is a leaf that sinks: anything he lands on up there that does not stand still. */
const leafUnder = (e: GameEvent): Effect | null => (e.type !== 'land' || level.solids.some(o => o.kind !== 'drift' && Math.abs(o.y + o.h - e.y) < 0.06 && e.x > o.x - 0.4 && e.x < o.x + o.w + 0.4) ? null : e.x > 154.6 ? 'great' : 'raft');
/** What an event sounds like here, and its `n`. */
export function soundOf(e: GameEvent): [Effect, number | undefined] {
  if (level.id === 'fall') { const k = leafUnder(e); if (k) return [k, (e.y - 19) / 12]; }
  return [onLine(e) ? 'pegs' : e.type === 'stir' && level.spawns[e.i ?? -1]?.kind === 'stamper' ? 'cock' : e.type, counted(e)];
}

export function createAudio(): Audio & LandAudio {
  let ctx: AudioContext | null = null, engine: Engine | null = null, muted = false, paused = false, progress = 0, dawn = 0, hidden = false, sleep = 0, piece = 'orchard', hurry = 0, quick = 0, lit: readonly string[] = [], spot = '', ear: Ear | null = null, earOf = '';
  const quietly = (f: () => void) => { try { f(); } catch { /* sound is never worth breaking the game for */ } };
  const resume = () => { if (ctx && ctx.state !== 'running' && ctx.state !== 'closed') ctx.resume()?.catch(() => {}); };
  const tick = () => quietly(() => {
    if (!ctx || !engine || ctx.state !== 'running') return;
    engine.schedule(ctx.currentTime + AHEAD); engine.bank.budget = hurry > 0 ? 9 : 4; const more = engine.idle();
    // Just after a start or a change of piece, sounds are made in quick small helpings instead of slow ones.
    if (hurry > 0) { hurry = more ? hurry - 1 : 0; soon(); }
  });
  const soon = () => { if (hurry > 0 && !quick) quick = window.setTimeout(() => { quick = 0; tick(); }, RUSH); };
  const rush = () => { hurry = 40; soon(); };
  // A hidden tab has throttled timers, so fade and freeze the clock; the music resumes on the same beat.
  const onVisibility = () => quietly(() => {
    if (!ctx) return;
    clearTimeout(sleep); hidden = document.hidden; // noted even before the mixer is built
    if (hidden) { engine?.fade(0, ctx.currentTime, 0.02); sleep = window.setTimeout(() => { if (hidden) ctx?.suspend()?.catch(() => {}); }, 120); }
    else { resume(); engine?.fade(muted ? 0 : 1, ctx.currentTime, 0.15); tick(); }
  });

  // Opening the device already fills a frame, so the mixer is built in the next one.
  const build = () => {
    if (!ctx) return;
    try {
      const e = new Engine(ctx, ctx.destination, piece, true);
      e.setPlaces(lit, spot); e.setMood(progress, dawn); e.setPaused(paused); e.fade(muted || hidden ? 0 : 1, ctx.currentTime, 0.3);
      engine = e; rush(); window.setInterval(tick, TICK);
    } catch { ctx.close()?.catch(() => {}); engine = null; ctx = null; }
  };

  return {
    start() {
      if (ctx) { if (!hidden) resume(); return; }
      let made: AudioContext | null = null;
      try {
        const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!Ctor) return;
        made = new Ctor({ latencyHint: 'interactive' });
        ctx = made; resume(); window.setTimeout(build, 0);
        document.addEventListener('visibilitychange', onVisibility);
        // Phones can interrupt audio for a call: any later touch or key brings it back.
        // A finger going down is not yet a gesture that may start sound; lifting it is.
        for (const e of ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown']) window.addEventListener(e, () => { if (!hidden) resume(); }, { passive: true, capture: true });
        // A freeze still under way when the tab comes back lands after `resume` has seen 'running'; the end of a call can land here too.
        made.addEventListener('statechange', () => { if (!hidden) resume(); });
      } catch { engine = null; ctx = null; quietly(() => made?.close()?.catch(() => {})); }
    },
    onEvent(e: GameEvent) {
      if (ctx && engine) quietly(() => engine!.tell(e.type, undefined, e.i));
      if (ctx && engine && !muted && ctx.state === 'running') quietly(() => { const [kind, n] = soundOf(e); engine!.effect(kind, ctx!.currentTime + 0.005, e.i ?? 0, level.world, n, e.x); });
    },
    setHills(t, x) {
      if (!ctx || !engine) return; let hill: Solid | null = null, gap = 99;
      for (const o of level.solids) if (o.kind === 'hill') { const d = Math.max(o.x - x, x - o.x - o.w, 0); if (d < gap) { gap = d; hill = o; } }
      if (hill) quietly(() => engine!.setLand(t, x, hill, gap));
    },
    hear(s, t, x, y) {
      if (s.noon?.tide) seaIs(s.noon.tide.h); const make = EARS[level.id]; if (!make) { if (ear) { ear = null; earOf = ''; quietly(() => { engine?.hold(null); engine?.setCue(0); }); } return; } if (!ctx || !engine) return;
      if (earOf !== level.id || !ear) { ear = make(); earOf = level.id; } const on = !muted && ctx.state === 'running', at = ctx.currentTime + 0.005;
      quietly(() => { engine!.setSpot(t, x, y); ear!(s, t, x, y, { sound: (kind, n, from) => { if (on) engine!.effect(kind, at, 0, level.world, n, from); }, hold: make => engine!.hold(on ? make : null, at), /* an encounter that keeps its own state would take the place's number for an order */ cue: n => { if (!OWN_STATE.has(piece)) engine!.setCue(n); } }); });
    },
    setShip(s, t, x) { if (engine && level.id === 'hauler') quietly(() => engine!.setShip(t, x, [0, 1, 2].filter(i => s.blooms[i]).length, 3 - (s.tallow?.hp ?? 3))); },
    // From here on the map's tune is the one that is asked for: it follows the scene by itself.
    setScene(t) { const scene = CLOSING[level.id]; if (!scene) return; if (t >= 0) piece = BOOK[scene].then!; if (ctx && engine) quietly(() => { engine!.setScene(t, undefined, scene); if (!t) rush(); }); },
    setPlaces(l, s) { lit = l; spot = s; quietly(() => engine?.setPlaces(l, s)); },
    board(kind, n) { if (ctx && engine && !muted && ctx.state === 'running') quietly(() => engine!.board(kind, n, ctx!.currentTime + 0.005)); },
    setPiece(id) { if (id === 'tumbling') id = 'grass'; if (id === piece) return; piece = id; ear = null; if (ctx && engine) quietly(() => { engine!.hold(null); engine!.setCue(0); }); if (ctx && engine) quietly(() => { engine!.setPiece(id); rush(); }); },
    setMood(p, d) {
      progress = p; dawn = d; quietly(() => {
        engine?.setMood(p, d); const roll = level.roll; let leg = 0; if (roll) while (leg < roll.speed.length - 1 && wheel.x > roll.stops[leg + 1] - 0.5) leg++;
        engine?.setWheel(wheel.x, roll ? wheel.r : 0, leg);
      });
    },
    setPaused(p) { if (p === paused) return; paused = p; quietly(() => engine?.setPaused(p)); },
    get muted() { return muted; },
    set muted(m) { if (m === muted) return; muted = m; quietly(() => { if (!hidden) engine?.fade(m ? 0 : 1); }); },
  };
}

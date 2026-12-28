/** The lamplighter's hooks: three of them are hidden in the game, and with one he can hang himself up on the line where all the worlds hang (levels/house-row.ts). Where a hook is, a level says itself (`LevelData.hook`). Pure rules, nothing drawn. */
import { level, type HookData } from './level';
import { DT, type Emit } from './sim-base';
import type { State } from './sim';

/** `taken`: he has it, now or from an earlier visit. `still`: how long he has stood still on the hill that listens (`HookData.hush`), in seconds. */
export interface HookState { taken: boolean; still: number }
export const newHook = (): HookState | null => (level.hook ? { taken: false, still: 0 } : null);
/** How far away his middle may be when he takes it. */
export const HOOK = { x: 0.8, y: 1 };
/** The false wall in front of a hiding place, and whether he is behind it. */
export const behind = (h: HookData, x: number, y: number) => !!h.cover && x > h.cover.x && x < h.cover.x + h.cover.w && y > h.cover.y - 0.2 && y < h.cover.y + h.cover.h - 0.4;
/** 0..1: how ready the sleeper is to blow him up. The first moments do not show, for everybody stands still now and then. */
export const hushed = (h: HookState) => { const { hush } = level.hook!; return hush ? Math.max(0, Math.min(1, (h.still - hush.shows) / (hush.secs - hush.shows))) : 0; };

/** One step, after he has moved. `quiet`: he touches no key. `sighs`: the hill he stands on begins to breathe out in this step. */
export function stepHook(s: State, h: HookState, quiet: boolean, sighs: boolean, emit: Emit) {
  const d = level.hook!, { hush } = d;
  if (!h.taken && Math.abs(s.x - d.x) < HOOK.x && Math.abs(s.y + 0.525 - d.y) < HOOK.y) { h.taken = true; emit('hook', d.x, d.y); }
  if (!hush) return;
  h.still = quiet && s.grounded && s.hill === hush.hill && Math.abs(s.vx) < 0.1 && Math.abs(s.x - level.solids[hush.hill].x - level.solids[hush.hill].w / 2) < hush.near ? h.still + DT : 0;
  if (h.still < hush.secs || !sighs) return;
  h.still = 0; Object.assign(s, { vy: hush.up, grounded: false, ride: -1, hill: -1, coyote: 0, jumping: false, canDash: true }); emit('snore', s.x, s.y);
}

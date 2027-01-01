/** What the shades, the wicks and the clock sound like. The same in every world, in the key of whatever is playing. */
import { midi, penta } from './audio-score';
import type { Kit } from './audio-noon-fx';

const run = (k: Kit, t: number, notes: readonly string[], step: number, level: number, glass = 0.4) => notes.forEach((n, i) => { k.note('kalimba', midi(n), t + i * step, level); k.note('glass', midi(n) + 12, t + i * step + 0.01, level * glass); });
/** Plays it and returns true, or returns false: then it is none of these. */
export function kitEffect(k: Kit, type: string, t: number, n = 0): boolean {
  switch (type) {
    case 'shade-on': k.hush(0.6, 0.8, t); k.whoosh(500, 2600, 1400, t, 0.4, 0.2, 0.6); run(k, t, ['D5', 'F#5', 'A5', 'D6', 'F#6'], 0.055, 0.4); for (const m of [50, 57, 66]) k.tone(m, m, t + 0.2, 0.12, 0.9, 0.08, 'triangle', 1300); return true;
    case 'shade-off': k.whoosh(1800, 300, 500, t, 0.4, 0.3, 0.7); run(k, t, ['A5', 'E5', 'C5', 'G4'], 0.07, 0.36, 0.2); k.drum(45, t, 0.4, 1, 0.4); return true;
    case 'spark': k.whoosh(900, 2800, 1700, t, 0.13, 0.2, 0.9); k.tone(74, 62, t, 0.004, 0.12, 0.12, 'triangle', 2200); return true;
    case 'hammer': k.whoosh(300, 900, 500, t, 0.22, 0.26, 0.8); k.note('block', midi('A4'), t, 0.24, 0.5); return true;
    case 'spark-pop': if (n) { k.note('block', midi('D5'), t, 0.3, 0.5); k.drum(45, t, 0.18, 1.6, 0.2); } else k.whoosh(2600, 700, 1200, t, 0.14, 0.16, 0.7); return true;
    case 'spin': k.whoosh(420, 1900, 700, t, 0.3, 0.32, 0.8); return true;
    case 'stone-on': k.drum(38, t, 0.5, 0.8, 0.5); k.note('block', midi('D4'), t, 0.36); k.note('block', midi('A3'), t + 0.05, 0.3); return true;
    case 'stone-off': k.note('block', midi('A4'), t, 0.3); k.whoosh(400, 1700, 900, t, 0.25, 0.2, 0.6); return true;
    case 'rang': k.note('bell', midi('A4'), t, 0.34, 1); k.note('block', midi('E5'), t, 0.3, 0.5); return true;
    case 'fly': k.whoosh(300, 1800, 900, t, 0.7, 0.34, 0.6); run(k, t, ['D5', 'A5', 'B5', 'E6'], 0.07, 0.28); return true;
    case 'flap': k.whoosh(260, 700, 380, t, 0.16, 0.26, 0.7); return true;
    case 'fly-end': k.whoosh(1300, 300, 500, t, 0.5, 0.2, 0.6); return true;
    case 'wick-up': k.hush(0.45, 1.3, t); run(k, t, ['A4', 'D5', 'F#5', 'A5', 'D6', 'A5', 'D6'], 0.085, 0.44, 0.5); return true;
    case 'wick-out': k.hush(0.4, 1.4, t); run(k, t, ['D5', 'B4', 'A4', 'F#4', 'D4'], 0.15, 0.34, 0.15); return true;
    case 'dark': k.hush(0.2, 3, t); [66, 62, 57, 54, 50].forEach((m, i) => { k.note('bowl', m, t + i * 0.28, 0.4, 1.6); k.tone(m - 12, m - 13, t + i * 0.28, 0.05, 0.8, 0.12, 'triangle', 800); }); return true;
    case 'hurry': k.hush(0.35, 1.2, t); for (let i = 0; i < 6; i++) { k.note('block', penta(4 + (i % 2) * 2), t + i * 0.11, 0.44); k.note('glass', penta(9 + (i % 2) * 2), t + i * 0.11, 0.16); } return true;
    case 'time-up': k.note('bell', midi('D4'), t, 0.5, 1.4); k.whoosh(900, 200, 300, t, 0.7, 0.3, 0.6); return true;
    case 'blaze-off': k.whoosh(1700, 500, 700, t, 0.5, 0.2, 0.6); return true;
    // Tumblelamps (sim-roll.ts): paper, wood and one small bell inside.
    case 'tumble-lit': k.whoosh(400, 2400, 1100, t, 0.28, 0.3, 0.7); run(k, t, ['A4', 'E5', 'A5'], 0.045, 0.42); k.drum(50, t, 0.3, 1.2, 0.2); return true;
    case 'tumble-bump': k.note('block', midi('E4'), t, 0.4, 0.7); k.drum(47, t, 0.3, 1.3, 0.2); return true;
    case 'tumble-hop': k.note('kalimba', midi('A4'), t, 0.4); k.note('kalimba', midi('E5'), t + 0.05, 0.34); k.tone(52, 64, t, 0.004, 0.2, 0.2, 'triangle', 1400); return true;
    case 'tumble-bowl': k.note('block', midi('A4'), t, 0.4, 0.6); k.note('block', midi('F#4'), t + 0.07, 0.34, 0.6); k.note('block', midi('D4'), t + 0.14, 0.3, 0.6); k.drum(45, t, 0.4, 1, 0.3); return true;
    case 'tumble-out': k.whoosh(1500, 400, 600, t, 0.35, 0.14, 0.6); k.note('kalimba', midi('A4'), t, 0.16); k.note('kalimba', midi('E4'), t + 0.12, 0.14); return true;
    case 'tumble-back': run(k, t, ['E5', 'A5'], 0.08, 0.18, 0.3); return true;
    case 'slide': k.whoosh(500, 1500, 800, t, 0.45, 0.2, 0.5); return true;
    // What is hidden in a level (sim-trove.ts): tin, paper, a music box and a rope.
    case 'box': k.note('block', midi('D5'), t, 0.36, 0.5); k.note('bell', midi('A5'), t + 0.01, 0.16, 0.5); k.tone(60, 72, t, 0.003, 0.09, 0.16, 'triangle', 1800); return true;
    case 'box-found': k.note('bell', midi('D6'), t, 0.26, 0.8); run(k, t + 0.04, ['A5', 'D6'], 0.06, 0.3); return true;
    case 'box-dull': k.note('block', midi('D4'), t, 0.3, 0.5); k.drum(43, t, 0.2, 1.4, 0.15); return true;
    case 'box-burst': k.whoosh(1800, 500, 900, t, 0.16, 0.34, 0.5); k.note('block', midi('G4'), t, 0.34, 0.4); k.note('block', midi('C5'), t + 0.03, 0.28, 0.4); k.drum(48, t, 0.26, 1.5, 0.3); return true;
    case 'glint': k.note('kalimba', midi('A5'), t, 0.34); k.note('glass', midi('E6'), t + 0.05, 0.24); return true;
    case 'prize-out': run(k, t, ['D4', 'F#4', 'A4', 'D5', 'F#5'], 0.05, 0.3, 0.3); return true;
    case 'blaze-on': k.hush(0.5, 1, t); k.whoosh(400, 3200, 1600, t, 0.6, 0.3, 0.6); run(k, t, ['A4', 'C#5', 'E5', 'A5', 'C#6', 'E6'], 0.06, 0.42, 0.6); return true;
    case 'turnkey': k.hush(0.4, 1, t); for (let i = 0; i < 5; i++) k.note('block', midi('D5') + i, t + i * 0.045, 0.3, 0.3); run(k, t + 0.24, ['A5', 'F#5', 'D5', 'F#5', 'A5', 'D6'], 0.075, 0.3, 0.7); return true;
    case 'turnkey-tick': k.note('block', midi('A5'), t, 0.3, 0.3); return true;
    case 'turnkey-end': run(k, t, ['D5', 'A4', 'F#4'], 0.1, 0.28, 0.4); return true;
    case 'cord': k.whoosh(1600, 300, 700, t, 0.45, 0.28, 0.6); run(k, t + 0.1, ['D6', 'B5', 'A5', 'F#5', 'D5'], 0.07, 0.3, 0.5); return true;
    case 'climb': k.whoosh(500, 900, 700, t, 0.12, 0.16, 0.8); k.note('kalimba', midi('D5'), t, 0.2); return true;
    case 'room-in': k.hush(0.5, 1.2, t); run(k, t, ['D5', 'E5', 'A5', 'B5', 'E6'], 0.09, 0.34, 0.6); return true;
    case 'room-out': run(k, t, ['E6', 'B5', 'A5', 'E5'], 0.08, 0.28, 0.4); return true;
    case 'tuck-wings': k.whoosh(900, 2600, 1500, t, 0.2, 0.28, 0.6); k.note('kalimba', midi('D5'), t, 0.4); k.note('kalimba', midi('F#5'), t + 0.05, 0.3); return true;
    case 'tuck-roll': k.note('kalimba', midi('D5'), t, 0.42); k.note('block', midi('A4'), t + 0.03, 0.34, 0.5); k.whoosh(1200, 400, 700, t, 0.14, 0.22, 0.6); return true;
    case 'tuck-stir': for (let i = 0; i < 3; i++) k.note('block', midi('E5'), t + i * 0.07, 0.18, 0.3); return true;
    case 'tuck-wake': run(k, t, ['A4', 'D5'], 0.06, 0.24, 0.2); return true;
    case 'pick': k.whoosh(300, 800, 500, t, 0.12, 0.2, 0.8); k.note('kalimba', midi('D5'), t, 0.26); return true;
    case 'throw': k.whoosh(500, 1900, 1000, t, 0.24, 0.32, 0.6); return true;
    case 'skid': k.whoosh(1500, 800, 1100, t, 0.28, 0.26, 0.9); return true;
    case 'full-run': k.whoosh(700, 1900, 1300, t, 0.3, 0.16, 0.6); k.note('glass', midi('A5'), t, 0.14); return true;
    case 'card': k.hush(0.5, 1, t); run(k, t, ['A4', 'E5', 'A5'], 0.07, 0.4, 0.5); return true;
    case 'cards': k.hush(0.35, 1.8, t); run(k, t, ['A4', 'D5', 'F#5', 'A5', 'D6', 'F#6', 'A6'], 0.09, 0.44, 0.6); return true;
    case 'flip': k.whoosh(900, 1900, 1400, t, 0.08, 0.2, 0.7); k.note('block', midi('A4'), t, 0.2, 0.3); return true;
    case 'pair': run(k, t, ['D5', 'A5', 'D6'], 0.07, 0.38, 0.6); return true;
    case 'miss': run(k, t, ['F4', 'D4'], 0.12, 0.34, 0.15); return true;
    case 'prize': k.hush(0.4, 1.8, t); run(k, t, ['A4', 'D5', 'E5', 'A5', 'B5', 'E6'], 0.09, 0.42, 0.45); for (const m of [50, 57, 66]) k.tone(m, m, t + 0.5, 0.2, 1.6, 0.08, 'triangle', 1200); return true;
  }
  return false;
}

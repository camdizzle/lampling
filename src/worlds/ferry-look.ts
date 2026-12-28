/** The Late Ferry: midnight, a sea of apricot and tangerine round emerald hills. The only place that is mostly green land. docs/world3/sheet.md */
import type { SeaLook } from '../sea';
import { nightLook } from './night-look';

export const SEA: SeaLook = { line: 0xfff4d4, star: 0xf0ffd0, shallow: 0xff9848, mid: 0xee5c30, deep: 0x64183a, pearl: [0xffcc60, 0xff7a60], haze: 0xffb648, milk: 0.6, top: 0x01160c, low: 0x0c6a36, band: 0xb0d03a, fog: 0x2c8a48 };
/** From the front, from behind, from above; from beneath it is the sea. */
export const LIGHT = nightLook(0xc0ffc8, 0xffb060, 0x4a9a5a, SEA.shallow);
export const C = { grass: [0x3fc068, 0x2a9a50, 0x7ad860], soil: 0x7a2c48, crowns: [0xf0d040, 0xf08a30, 0x58c878], hull: 0x123a4a, decks: 0xfff0d0, trim: 0xe8402e, funnel: 0xe8402e, window: 0xffd060, rope: 0xf0d8a0 };

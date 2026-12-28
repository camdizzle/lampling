/** The Rattling Market: cobalt, tomato and honey in stripes, no horizon. The only crowded place, and the only one with a pattern. docs/world3/sheet.md */
import type { SeaLook } from '../sea';
import { nightLook } from './night-look';

export const SEA: SeaLook = { line: 0xfff0c0, star: 0xe0f0ff, shallow: 0xffc000, mid: 0xeca000, deep: 0x7a3c18, milk: 0.65, pearl: [0xffa030, 0xffe070], haze: 0xffb040, top: 0x030830, low: 0x1a38b8, band: 0x5a68e0, fog: 0x2c48b0 };
/** From the front, from behind, from above; from beneath it is the sea. */
export const LIGHT = nightLook(0xe8f0ff, 0xffb050, 0x4a78f0, SEA.shallow, { keyPower: [1.15, 2.4], hemiPower: [0.55, 1.1] });
export const C = { street: 0x2450c8, streetLight: 0x4a7af0, tomato: 0xee3c26, cream: 0xfff4dc, cobalt: 0x1c3cb0, china: 0xf8fbff, chinaBlue: 0x2a50d0, wood: 0x8a3a28, shop: [0x1c3cb0, 0x2a5ae0, 0x162c80], lamp: 0xffb840, umbrellas: [0xee3c26, 0xfff4dc, 0xf8b020, 0x3ac0c0, 0xf06a9a, 0x2a5ae0] };

/** The Deep End: upright. Two walls of cold jade, a slit of night between them, and a sea of fuchsia that goes down and down. docs/world3/sheet.md */
import type { SeaLook } from '../sea';
import { nightLook } from './night-look';

export const SEA: SeaLook = { line: 0xfff0f4, star: 0xe0fff0, shallow: 0xff8cc8, mid: 0xd01878, deep: 0x340854, pearl: [0xffc8b0, 0xa8ecd4], haze: 0xff8ab4, top: 0x011414, low: 0x0c6458, band: 0x2ea088, fog: 0x1a7668, dark: 0.12 };
/** From the front, from behind, from above; from beneath it is the sea. */
export const LIGHT = nightLook(0xb0ffe8, 0x70f0c8, 0x3a9a88, SEA.shallow);
export const C = { rock: [0x06a482, 0x047a62, 0x1cc49c], rockDark: 0x0a3c36, walls: [0xe6f4b0, 0x98e8c4, 0xffc49a], roofs: [0x0c4a4a, 0xee4030, 0x14605a], window: 0xffc048, funnel: 0xee3424, hull: 0x143048, fall: 0xe8fff8, moss: 0x7af0a0 };

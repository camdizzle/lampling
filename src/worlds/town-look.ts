/** The Town That Slept Through: midnight, rose under bottle green. The only place with a sky of green and lime and a sea of coral. docs/world3/sheet.md */
import type { SeaLook } from '../sea';
import { nightLook } from './night-look';

export const SEA: SeaLook = { line: 0xfff0dc, star: 0xe8ffd8, shallow: 0xff9c8c, mid: 0xd04452, deep: 0x4a1238, pearl: [0xffb878, 0xc8e89a], haze: 0xffa07a, top: 0x01100f, low: 0x0c5a4a, band: 0x6a9a3a, fog: 0x1a6a54, thick: 0.025, skin: 0.24 };
/** From the front, from behind, from above; from beneath it is the sea. */
export const LIGHT = nightLook(0xa8ffd8, 0xffa88a, 0x3f8a78, SEA.shallow);
export const C = { roofs: [0xe8452e, 0xf2a81d, 0x138a78, 0x2450c0, 0xb8204a, 0x8ac43a], farRoofs: [0x0f6a66, 0x174a8a, 0x1f8a6a, 0x123a6a, 0x5a1f5a, 0xd8482a], walls: [0xf6dcb4, 0xf2c0a0, 0xd8e4b8, 0xf0d070, 0xa8d8c8], inside: [0xf0a860, 0xe87a5a, 0x6ab8a0, 0xf0d078], street: 0xc87a8a, hill: 0x2f8a4a, wood: 0x8a4a3a, lamp: 0xffa63a, darkGlass: 0x18283a };

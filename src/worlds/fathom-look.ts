/** Nana Fathom: the morning is just there. A blazing apricot horizon, a sea of peach that turns to violet blue, and her stripes. The only sky with a sunrise in it. docs/world3/sheet.md */
import type { SeaLook } from '../sea';
import { nightLook } from './night-look';

export const SEA: SeaLook = { line: 0xfff4d8, star: 0xffe8b8, shallow: 0xff8a5c, mid: 0x5a58d8, deep: 0x0a2c80, milk: 0.66, pearl: [0xffb848, 0x6a98ff], haze: 0xff8a3c, top: 0x0c4a80, low: 0x58b0b8, band: 0xffd070, fog: 0xf0b080, stars: 0.25 };
/** From the front, from behind, from above; from beneath it is the sea. */
export const LIGHT = nightLook(0xffe8d0, 0xffb060, 0x88b8d8, SEA.shallow, { keyPower: [1.25, 2.4], hemiPower: [0.7, 1.1], backPower: [1.5, 1.8] });
export const C = { shell: 0x1c4cae, shellDeep: 0x12307a, stripe: 0xff7a24, tower: 0xfff0dc, skin: 0xffb890, roofs: [0xee4a2e, 0xf8b030, 0x1c4cae, 0xc02a5a], walls: [0xfff0d0, 0xffd8b0, 0xd8ecf0], quay: 0x8a78a8, quayTop: 0xf0d0b0, rope: 0xfff0c0, lamp: 0xffc048 };

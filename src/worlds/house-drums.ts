/** C, The Drum House: the inside of a great wooden drum. The hum goes from blossom to blossom as a light, and with every phrase he plays more of the room joins in.
 * It only draws what the rules say (`DrumState` in sim-house.ts) and keeps its own soft copies of it. */
import * as THREE from 'three';
import { HOUSE_TUNE } from '../audio-map';
import { damp } from '../actors-kit';
import type { Extras, Scenery } from '../contracts';
import { DRUM_AT } from '../levels/houses';
import { DRUMS, PHRASES, nextDrum, showNext } from '../sim-house';
import { extras } from './house-kit';
import { C, Heap, PART, TAU, TONES, clamp01, drumDepth, drumMat, ease, hush, lights, parts, still } from './house-drums-kit';
import { Glow, Petals, WARM } from './house-drums-light';
import { DOOR_AT, HEART, onWall, outlook, room, sky } from './house-drums-room';
import { BAND, DANCERS, LAMPS, NOTE_X, NOTE_Z, REST, RING, TAPS, band, blossoms, calls, cosy, dancers, heightOf, lamps, poleY, taps, tune } from './house-drums-toys';

/** What the drawing remembers between two pictures. */
const now = { /** how much of the room plays along, 0 to 3 */ joy: 0, day: 0 };
export function createScenery(): Scenery {
  still(); const group = new THREE.Group(), h = new Heap(), back = sky(); room(h); cosy(h); group.add(h.mesh(drumMat({ side: THREE.DoubleSide })), back.mesh); group.name = 'drums';
  return { group, horizon: C(0x3a2850), setQuality() {}, update(f) { back.u.uDay.value = ease(now.day); back.u.uTime.value = f.time; },
    look: { key: [0xffd2a4, 0xffe2b4], keyPower: [0.62, 1.5], back: [0x7f86d8, 0xffb070], backPower: [0.55, 0.8], sky: [0x8f86cc, 0xffdcb4], ground: [0x4a2c48, 0x7a4c48], hemiPower: [0.42, 0.85], fog: [140, 400], bloom: 0.5, bloomAt: 0.92, corners: 0.6 } };
}

const tone = TONES.map(C), pale = tone.map(c => c.clone().lerp(C(0xffffff), 0.35)), cream = C(0xfff0cf), sun = C(0xffc873);
const wall = TAPS.map(([t]) => onWall(t, 0).n), feelers = BAND.flatMap(([x, y, z, s, a]) => [-1, 1].map(e => [x + s * (e * 0.46 * Math.cos(a) + 0.2 * Math.sin(a)), y + 1.9 * s, z + s * (0.2 * Math.cos(a) - e * 0.46 * Math.sin(a))]));
const /** the hum flies just behind him */ SPARK_Z = -0.55, WHOLE = [0, HOUSE_TUNE.length], /** how fast the ring turns after each phrase */ SPEEDS = [0, 0.35, 0.7, 1.15];
export function createExtras(): Extras {
  const group = new THREE.Group(), h = new Heap(), air = new Heap(), mat = drumMat({ side: THREE.DoubleSide }), glow = new Glow(170), petals = new Petals(200); blossoms(h); tune(h); dancers(h); band(h); calls(air); lamps(air); taps(air); group.add(h.mesh(mat, drumDepth()), air.mesh(mat), glow.mesh, petals.mesh);
  const view = outlook(); group.add(view.group);
  const { a, b } = parts, set = (id: number, x: number, y: number, z: number, tall: number, tilt: number, shine: number, turn = 0, lift = 0) => { const i = id * 4; a[i] = x; a[i + 1] = y; a[i + 2] = z; a[i + 3] = tall; b[i] = tilt; b[i + 1] = shine; b[i + 2] = turn; b[i + 3] = lift; };
  const light = (i: number, x: number, y: number, z: number, k: number, c: THREE.Color) => { lights.at[i * 4] = x; lights.at[i * 4 + 1] = y; lights.at[i * 4 + 2] = z; lights.at[i * 4 + 3] = k; lights.tone[i * 3] = c.r; lights.tone[i * 3 + 1] = c.g; lights.tone[i * 3 + 2] = c.b; };
  const call = new Float32Array(5), lift = new Float32Array(5), low = new Float32Array(8), lit = new Float32Array(8), struck = new Float32Array(8).fill(9), on = new Float32Array(LAMPS.length), TRAIL = 16, trail = new Float32Array(TRAIL * 3), spark = { x: 0, y: 0, z: 0, k: 0 };
  let ring = 0, speed = 0, funny = 9, asked = 0, head = 0, wake = 0, rain = 0, gift = 0, cheer = 9; const mix = C(0);
  const reset = () => { still(); hush.value = 0; [call, lift, low, lit, on, trail].forEach(v => v.fill(0)); struck.fill(9); ring = 0.5; speed = wake = rain = gift = spark.k = 0; funny = cheer = 9; now.joy = now.day = 0; petals.clear(); }; reset();
  const top = (i: number) => DRUM_AT[i].y, hop = (u: number, x0: number, y0: number, z0: number, x1: number, y1: number, high: number) => { spark.x = x0 + (x1 - x0) * u; spark.y = y0 + (y1 - y0) * u + high * 4 * u * (1 - u); spark.z = z0 + (SPARK_Z - z0) * u; };
  const update: Extras['update'] = (s, f) => {
    const d = s.house!.drums!, dt = f.dt, t = f.time, want = nextDrum(d), show = showNext(d), [from, to] = PHRASES[d.phrase] ?? WHOLE, done = d.phrase >= PHRASES.length, his = want >= 0 && d.hum < 0 && d.rest <= 0; gift = s.house!.gift;
    asked = from + d.at; now.joy = damp(now.joy, d.phrase, 1.8, dt); now.day = damp(now.day, gift ? 1 : 0, 0.9, dt); const joy = now.joy, j = joy / 3; funny += dt; cheer += dt; wake = damp(wake, d.phrase > 0 ? 1 : 0, 3, dt); const giggle = Math.exp(-funny * 2.6), hum = d.hum >= 0 || (d.rest > 0 && d.rest < 0.6); hush.value = damp(hush.value, hum ? 0.34 : his ? 0.12 * (1 + show) : 0, 5, dt);
    // One pulse for the whole room: two steps of the tune.
    const step = t / (DRUMS.beat * 2), beat = Math.exp(-5 * (step % 1)), off = Math.exp(-5 * ((step + 0.5) % 1)); glow.start();

    for (let i = 0; i < 5; i++) {
      const r = d.rang[i], how = d.how[i], y = top(i), x = DRUM_AT[i].x, me = his && i === want, tell = me ? 0.5 + 0.5 * show : 0, fade = Math.exp(-r * 3), full = how === 1 || how === 3 ? 1 : 0.45, hit = Math.exp(-r * 6) * Math.cos(r * 26);
      let tall = 1 - ((how === 3 ? 0.05 : 0.13) * hit) / y, tilt = 0, turn = 0, up = me ? 0.62 + 0.38 * Math.sin(t * 6.5) : 0.1 + 0.3 * j + 0.12 * j * beat; if (r < 0.7 && how !== 0) up = 1;
      // A funny one: it wobbles like a pudding, and its petals run once round it.
      if (how === 0 && r < 2.5) { const k = Math.exp(-r * 2.4); tall = 1 + (0.2 * k * Math.sin(r * 21)) / y; tilt = 0.13 * k * Math.sin(r * 15); turn = TAU * (1 - Math.exp(-r * 3.4)); up = 0.5 + 0.9 * k * Math.sin(r * 24); }
      lift[i] = damp(lift[i], up, 18, dt); const shine = (done ? 0.36 : (hum || his) && !me ? -0.3 : 0.1) + (hum || his ? 0 : 0.2 * j) + (full * fade > 0.25 ? 0.3 : 0) + 0.7 * full * fade + tell * (0.7 + 0.25 * Math.sin(t * 6.5)) + (done ? 0.25 * (i % 2 ? off : beat) : 0); set(PART.drum + i, 0, 0, 0, tall, tilt, shine, turn, lift[i]);
      light(i, x, y + 0.75, 0.55, 0.12 * j + 1.7 * full * fade + 1.15 * tell, tone[i]);
      const show2 = me || (how === 3 && r < 0.42 && d.hum >= 0) ? 1 : 0; call[i] = damp(call[i], show2, show2 ? 14 : 9, dt); if (call[i] < 0.04) set(PART.call + i, 0, -90, 0, 1, 0, 0); else set(PART.call + i, 0, 0.1 * Math.sin(t * 3.2) * tell - 0.35 * (1 - call[i]), 0, -call[i], 0.08 * Math.sin(t * 2.3), 0.62 + 0.38 * (me ? show : 1));
      glow.add(x, y + 0.02, -0.55, 1.7 + 0.6 * fade * full, tone[i], 0.34 * fade * full + 0.32 * tell); glow.add(x, y, -0.6, 2.1, pale[i], 0.26 * tell + 0.22 * fade * full, 3); glow.add(x, y + 1.05, -0.9, 0.95, tone[i], 0.42 * call[i]);
      if (r < 0.75) glow.add(x, y + 0.05, 0, 0.85 + 2.3 * (1 - Math.exp(-r * 4)), pale[i], (how === 0 ? 0.35 : 1.1) * (1 - r / 0.75) ** 2, 2);
    }

    // The hum: a spark that leaves the great drum, and jumps from blossom to blossom in time.
    { let k = 0; const q = HOUSE_TUNE[done ? 0 : asked][1];
      if (d.hum < 0 && d.rest > 0 && d.rest < 0.6) { hop(ease(1 - d.rest / 0.6), HEART.x, HEART.y, HEART.z + 0.5, DRUM_AT[q].x, top(q) + 0.15, 1.2); k = 1; }
      else if (d.hum >= 0 && d.sung > 0) { const n = d.sung - 1, i0 = HOUSE_TUNE[n][1], since = d.hum - HOUSE_TUNE[n][0] * DRUMS.beat; if (d.sung < to) { const i1 = HOUSE_TUNE[d.sung][1]; hop(clamp01(since / ((HOUSE_TUNE[d.sung][0] - HOUSE_TUNE[n][0]) * DRUMS.beat)), DRUM_AT[i0].x, top(i0) + 0.15, SPARK_Z, DRUM_AT[i1].x, top(i1) + 0.15, 0.7 + 0.32 * Math.abs(i1 - i0)); k = 1; } else { hop(0, DRUM_AT[i0].x, top(i0) + 0.15 + since * 1.6, SPARK_Z, 0, 0, 0); k = clamp01(1 - since / 0.5); } }
      const { x, y, z } = spark;
      if (k > 0 && spark.k < 0.02) for (let i = 0; i < TRAIL; i++) { trail[i * 3] = x; trail[i * 3 + 1] = y; trail[i * 3 + 2] = z; }
      spark.k = damp(spark.k, k, 16, dt); head = (head + 1) % TRAIL; trail[head * 3] = x; trail[head * 3 + 1] = y; trail[head * 3 + 2] = z; const n = Math.max(0, d.sung - 1), i0 = HOUSE_TUNE[n][1]; mix.copy(sun).lerp(pale[d.hum >= 0 ? i0 : q], 0.55);
      glow.add(x, y, z, 0.32, cream, 0.95 * spark.k, 1); glow.add(x, y, z, 1.5, mix, 0.6 * spark.k); for (let i = 1; i < TRAIL; i++) { const p = ((head - i + TRAIL) % TRAIL) * 3, u = 1 - i / TRAIL; glow.add(trail[p], trail[p + 1], trail[p + 2], 0.16 + 0.26 * u, mix, 1.1 * u * spark.k); } light(5, x, y + 0.2, z + 0.3, 2.1 * spark.k, mix); }

    // The tune, as eight little drums: those of this phrase are let down, the one he is asked for swings.
    for (let k = 0; k < 8; k++) {
      const i = HOUSE_TUNE[k][1], mine = done || (k >= from && k < to), past = done || k < asked, me = his && k === asked; struck[k] += dt; low[k] = damp(low[k], mine ? 1 : 0, 3.4 - (k % 4) * 0.35, dt); lit[k] = damp(lit[k], past ? 0.72 : me ? 0.62 : mine ? 0.2 : 0.07, 8, dt);
      const ding = Math.exp(-struck[k] * 3.5), y = poleY(NOTE_X[k]) - REST, dy = (heightOf(i) - y) * low[k], sway = 0.03 * Math.sin(t * 1.3 + k * 1.7); set(PART.note + k, 0, dy, 0.5 * ding, 1, sway + 0.2 * ding * Math.sin(struck[k] * 16) + (me ? 0.1 * Math.sin(t * 6.5) : 0) + 0.14 * giggle * Math.sin(t * 22 + k), lit[k] + 1.0 * ding + (me ? 0.25 * Math.sin(t * 6.5) : 0) + (done ? 0.2 * (k % 2 ? off : beat) : 0));
      glow.add(NOTE_X[k], y + dy, NOTE_Z + 0.3, 0.95, tone[i], 0.5 * ding + (me ? 0.3 + 0.12 * Math.sin(t * 6.5) : past ? 0.1 : 0)); 
    }

    // The dancers turn when the tune is right: a push for each good note, and on their own once the room plays along.
    speed = damp(speed, SPEEDS[d.phrase], 1.2, dt); ring += speed * dt;
    for (let n = 0; n < DANCERS; n++) {
      const q = ring + (n / DANCERS) * TAU, go = Math.min(1, speed), fly = ease((funny - n * 0.045) / 0.95), hop = go * 0.13 * Math.abs(Math.sin(Math.PI * step + n * 0.7)); set(PART.dancer + n, RING.x + Math.cos(q) * RING.r, RING.y - 0.06 + hop, RING.z + Math.sin(q) * RING.r, 1, (funny < 1.6 ? TAU * fly * (n % 2 ? 1 : -1) : 0) + 0.05 * Math.sin(t * 1.4 + n * 2) + 0.14 * go * Math.sin(Math.PI * step + n * Math.PI), 0.4 + 0.45 * j, q - Math.PI / 2);
    }

    for (let n = 0; n < LAMPS.length; n++) { const [x, y, z, big] = LAMPS[n], pair = n >> 1; on[n] = damp(on[n], pair ? (d.phrase >= pair ? 1 : 0) : 0.62 + 0.38 * j, 2.4, dt); const k = on[n] * (0.94 + 0.06 * Math.sin(t * 7 + n * 2)) + 0.12 * j * (n % 2 ? off : beat), w = 0.03 * Math.sin(t * 0.9 + n * 1.3) + 0.03 * j * Math.sin(Math.PI * step); set(PART.lamp + n, 0, 0, 0, 1, w, 0.1 + 0.85 * k); glow.add(x + Math.sin(w) * (9 - y), y, z, 1.9 * big, WARM, 0.34 * k); }
    for (let n = 0; n < TAPS.length; n++) { const g = ease(joy - (n % 4) * 0.6 - 0.3), k = g * (n % 2 ? off : beat), w = wall[n]; set(PART.tap + n, w.x * 0.12 * k, 0, w.z * 0.12 * k, 1, 0.05 * k * (n % 2 ? 1 : -1), 0.05 + 0.3 * g + 0.65 * k); }
    { const near = d.rest > 0 && d.rest < 0.7 && d.hum < 0 ? 1 - d.rest / 0.7 : 0, joined = Math.exp(-cheer * 1.6); set(PART.heart, 0, 0, 0.3 * j * beat + 0.3 * joined * Math.cos(cheer * 24), 1, 0, 0.10 + 0.22 * j + 0.10 * j * beat + 0.2 * near + 0.25 * joined); for (let n = 0; n < 3; n++) set(PART.bloom + n, 0, 0, 0.3 * j * beat + 0.3 * joined * Math.cos(cheer * 24), 1, 0, 0.07 + clamp01(joy - n) * (0.55 + 0.25 * (n % 2 ? off : beat)) + 0.35 * near * (n === 0 ? 1 : 0.3)); set(PART.skin, 0, 0, 0, 1, 0, 0.12 + 0.85 * j + 0.1 * j * beat); glow.add(HEART.x, HEART.y, HEART.z + 0.6, 4.4, sun, 0.02 + 0.03 * j + 0.02 * j * beat + 0.10 * near + 0.08 * joined); }

    // The band sleeps until the first phrase is right.
    for (let n = 0; n < BAND.length; n++) {
      const k = n ? off : beat, breath = (1 - wake) * 0.025 * Math.sin(t * 1.6 + n * 2), blink = (t * 0.31 + n * 0.4) % 1 < 0.03 ? 0.1 : 1, wide = 1 + 0.35 * giggle; set(PART.band + n, 0, 0, 0, 1 + breath - 0.045 * wake * k, (1 - wake) * 0.05 * Math.sin(t * 0.8 + n) + wake * 0.05 * Math.sin(Math.PI * step + n), 0.35 + 0.65 * wake); set(PART.eye + n, 0, (breath - 0.045 * wake * k) * 0.95, 0, 0.14 + wake * (blink * wide - 0.14), 0, 1);
      for (let e = 0; e < 2; e++) { const u = (step + (e ? 0.5 : 0) + n * 0.25) % 1, high = Math.sin(Math.PI * Math.min(1, u * 1.12)) ** 0.7; set(PART.arm + n * 2 + e, 0, 0, 0, 1, (e ? -1 : 1) * wake * (0.12 + 1.05 * high), 1); }
    }
    for (const p of feelers) glow.add(p[0], p[1], p[2], 0.42, sun, 0.12 + 0.4 * wake);

    view.day.value = ease(now.day); glow.add(DOOR_AT.x + 0.1, 1.05, DOOR_AT.z + 0.25, 2.6, sun, 0.22 * now.day);
    light(6, f.hx, f.hy + 0.6, 0.75, 0.55, sun); light(7, 1.5, 5.2, -1.9, 0.95 + 1.5 * on[2] + 0.9 * on[4], WARM); light(8, 14.9, 5.3, -1.9, 0.95 + 1.5 * on[3] + 0.9 * on[5], WARM); light(9, 8.2, 7.2, -3.4, 0.7 + 3.0 * j + 0.5 * j * beat, sun);
    // Dust in the lamplight.
    for (let i = 0; i < 26; i++) { const u = i * 2.399, k = 0.5 + 0.5 * Math.sin(t * 0.7 + i * 1.9); glow.add(1.2 + ((i * 5.17 + t * 0.06) % 14), 2.4 + ((i * 1.73 + t * (0.05 + 0.02 * (i % 3))) % 6), -4.6 + 3.6 * Math.sin(u), 0.07 + 0.04 * (i % 3), sun, (0.35 + 0.65 * j) * k * 0.8); }
    for (let i = 0; i < 16; i++) { const u = i * 2.4; glow.add(8.2 + ((i * 3.7) % 16) - 8 + 0.8 * Math.sin(t * 0.5 + u), -8.6 + ((i * 1.31) % 5.5) + 0.5 * Math.sin(t * 0.8 + u * 2), 3.2 + (i % 3), 0.24, i % 3 ? sun : tone[2], 0.9 * clamp01(0.4 + Math.sin(t * 1.3 + u * 3))); }
    glow.end();
    // Petals keep sailing down for as long as the room is glad.
    if (gift) { rain -= dt; if (rain <= 0) { rain = gift < 5 ? 0.06 : 0.35; const i = (Math.random() * 5) | 0; petals.toss(1 + Math.random() * 14.4, 8.4, -4.4 + Math.random() * 4.6, (Math.random() - 0.5) * 1.6, -0.2, (Math.random() - 0.5) * 0.6, 6, Math.random() < 0.3 ? cream : tone[i]); } }
    petals.tick(dt);
  };
  const toss = (i: number, n: number, up: number, wide: number, z = 0.1) => { const { x, y } = DRUM_AT[i]; for (let k = 0; k < n; k++) { const q = Math.random() * TAU, w = wide * (0.4 + 0.6 * Math.random()); petals.toss(x + Math.cos(q) * 0.7, y - 0.05, z + Math.sin(q) * 0.7, Math.cos(q) * w, up * (0.6 + 0.6 * Math.random()), Math.sin(q) * w * 0.6, 3.4, k % 4 ? tone[i] : pale[i]); } };
  return extras(group, update, {
    onEvent(e) {
      if (e.type === 'hum') struck[Math.min(7, e.n ?? 0)] = 0;
      if (e.type === 'note') { if (e.n === 1) { struck[Math.min(7, asked)] = 0; speed += 0.55; toss(e.i!, 6, 3.4, 1.6); } else if (e.n === 0) { funny = 0; toss(e.i!, 12, 1.7, 3.4); } else toss(e.i!, 2, 1.6, 1.4); }
      if (e.type === 'phrase') { cheer = 0; for (let i = 0; i < 5; i++) toss(i, 8 + 4 * (e.i ?? 0), 7 + (e.i ?? 0), 2); }
    }, reset });
}

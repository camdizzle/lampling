// Renders the real audio engine offline in Chromium and measures it. Each command takes under a minute.
//   node tools/audio-measure.cjs score               wrong notes and bar counts in every piece
//   node tools/audio-measure.cjs piece <id>          one piece, whole, at low, mid, full and dawn
//   node tools/audio-measure.cjs loop [id]           world 2: each piece across its own end
//   node tools/audio-measure.cjs level [seconds]     every piece side by side; level2 [seconds] [ids] only world 2's, in each of its states
//   node tools/audio-measure.cjs fx [new|old]        every effect; fx noon, hours, downs, sorting, fall, hauler, board: those of one place; fx sea: what all of world 3 shares, fx town, wend, ...: one of its places or encounters
//   node tools/audio-measure.cjs switch [pairs|noon|more] | busy [id] | live
//   node tools/audio-measure.cjs night               world 2: how fast the music follows the hero into night, through the mirror, past a flower
//   node tools/audio-measure.cjs run                 The Rolling Hours as the saved run plays it: music, wheel and effects, each second
//   node tools/audio-measure.cjs ride [mode]         The Snoring Downs as the saved run plays it, and how far music and breath are from the hills. Modes: run, pause (3.3 s in the middle), again (set back at 13.7 s), slow (the game at 70%), late (the hills start 2.6 s after the music); stroll (somebody taking 75 s, music alone, level by place)
//   node tools/audio-measure.cjs voyage [mode]       The Dusk Hauler as the saved run plays it, with its captain, the closing scene and the map after it: level each second, how far gusts, slams and chimes are from the music. Modes: run, pause (3.3 s on deck, 0.6 s with the hat in the air), slow (the game at 70%), late (the clock starts 2.6 s after the music), fall (he loses to the captain once and wakes him again), skip (the scene is skipped after 4 s), again (the level is started again from the end card), restart (it is started again at 12.3 s)
//   node tools/audio-measure.cjs breath              the bass of The Snoring Downs against the height of the hill beside him, over 24 s
//   node tools/audio-measure.cjs houses              the three bonus houses: their pieces and sounds
//   node tools/audio-measure.cjs play <id> [mode]    The Old Sorting House (sorting) or The Falling Wood (fall) as the saved run plays it, with the level's own ears. Modes: run, music (without effects), pause, again, slow, late as above; stroll (three times as long, music alone)
//   node tools/audio-measure.cjs places              the board's tune with more and more places lit
//   node tools/audio-measure.cjs fight               Old Vigil's fight from waking to sleep, with the beat measured
//   node tools/audio-measure.cjs same <dir> [ids]    world 1 against an older copy of src/audio*.ts, sample by sample; beside it, the old copy against itself
//   node tools/audio-measure.cjs same2 <dir> [ids]   the same for world 2, with its own effects
//   node tools/audio-measure.cjs evening             world 2's board, `paper`, with more and more places lit; fx paper: its small sounds; fx <place>: those of stare, sheep, folds, folderol, stones, toes
//   node tools/audio-measure.cjs rooms               the three houses of world 2: their music in every state, and their sounds
//   node tools/audio-measure.cjs harsh [ids]         world 2: how much of each state lies where the ear is most easily hurt (2 to 6 kHz) and how spiky it is; the same share of every single sound is in fx <place>
//   node tools/audio-measure.cjs steps [piece]       loudness on both sides of every change of state, as the game makes it, a level every tenth of a second
//   node tools/audio-measure.cjs sea                 world 3's board, `swell`: at low and at high sea with more and more places lit; fx swell: its small sounds
//   node tools/audio-measure.cjs three [seconds] [ids] world 3: every piece in every state its score names (live.moods), side by side: level, peak, share at 2 to 6 kHz, gaps
//   node tools/audio-measure.cjs joins [ids]         world 3: board to place and back, place to encounter: the level on both sides, the deepest hole between
//   node tools/audio-measure.cjs own [ids]           world 3: every sound of its places, found by their names in audio-<id>.ts
//   node tools/audio-measure.cjs four [seconds] [ids] world 4: every piece in every state, as `three`; ownfour: every sound of its own
//   node tools/audio-measure.cjs five, ownfive       the same for world 5; six, ownsix for world 6; seven, ownseven for world 7; eight, owneight for world 8, lampless [seconds] and fx dusk for its board
// Add --tree dir to measure another copy of the game with this tool, --wav dir to keep what was rendered.
const { chromium } = require('playwright'), esbuild = require('esbuild'), fs = require('fs'), path = require('path');
const argv = process.argv.slice(2), r = argv.indexOf('--tree'), root = r >= 0 ? path.resolve(argv.splice(r, 2)[1]) : path.join(__dirname, '..'), w = argv.indexOf('--wav'), wavDir = w >= 0 ? argv.splice(w, 2)[1] : null, [cmd = 'score', arg] = argv;
const OLD = ['jump', 'land', 'dash', 'bloom', 'mote', 'relic', 'post', 'stomp', 'burst', 'hurt', 'fall', 'drum', 'power', 'win', 'crumble', 'respawn'];
const NEW = ['splash', 'stroke', 'gasp', 'breathe', 'boss-wake', 'boss-aim', 'boss-swoop', 'boss-land', 'boss-hit', 'boss-calm', 'dust'], OWN = { sorting: [['burst'], ['burst', 0, 0, 3], ['bloom'], ['stir'], ['cock'], ['tread', 0, 0, 6], ['tread', 0, 6, 6], ['tread', 0, 12, 6], ['spring'], ['topple'], ['upright'], ['stomp'], ['jump'], ['land'], ['mote']], fall: [['raft', 0], ['raft', 0.5], ['raft', 1], ['great'], ['sigh'], ['sigh', 0.8], ['sigh great'], ['setoff'], ['touch'], ['creak', 0.55], ['creak', 1], ['jump'], ['land'], ['mote'], ['bloom']] }, NOON = ['open', 'wake', 'fade', 'cross', 'stomp', 'boss-wake', 'boss-aim', 'boss-swoop', 'boss-land', 'boss-hit', 'boss-calm', 'win'], HOURS = ['roll', 'rest', 'kneel', 'rise', 'stomp', 'win'], TYPES = [...OLD, ...NEW];
const FIVE = ['green', 'chute', 'pins', 'mangle', 'winding', 'airers', 'suds', 'geese', 'linen', 'copper', 'burrs', 'skyline', 'flatiron', 'starch', 'flatly', 'line', 'lost', 'odd'], SIX = ['rink', 'flurry', 'panes', 'cellar', 'pillars', 'burrow', 'under', 'slope', 'breath', 'knolls', 'blue', 'still', 'works', 'sledge', 'pip', 'frost', 'stove', 'globes'], SEVEN = ['mouths', 'twice', 'bright', 'deep', 'maze', 'reeds', 'windchest', 'contrary', 'thistles', 'choir', 'cracks', 'lowrank', 'last', 'bellows', 'bombard', 'organ', 'tangle', 'practice'], EIGHT = ['engines', 'barges', 'grasp', 'grope', 'clutch', 'balloons', 'ashes', 'quicksoot', 'halves', 'greatengine', 'darkhouse', 'douse', 'dusk'], QUIET = ['douse', 'dusk', 'bombard', 'organ', 'tangle', 'practice', 'pip', 'frost', 'stove', 'globes', 'bees', 'foulfair', 'nose', 'garden', 'starch', 'flatly', 'line', 'lost', 'odd'];
const FOUR = ['grass', 'dew', 'pots', 'comb', 'roots', 'clocks', 'weather', 'sizes', 'tobias', 'bees', 'foulfair', 'nose'];
const MOODS = [['low', 0, 0], ['mid', 0.5, 0], ['full', 1, 0], ['dawn', 1, 1]];
// World 2: name, night, won, then what has happened (a crossing, a flower every eight seconds, touches).
const DAY = [['day', 0, 0], ['half', 0.5, 0], ['night', 1, 0], ['won', 1, 1]], STATES = { reef: DAY, hours: [...DAY, ['rolling', 1, 0, 'wheel', 0], ['last leg', 1, 0, 'wheel', 3], ['at rest', 1, 0, 'still', 1], ['left behind', 0, 0, 'wheel', 1]], flats: [['day', 0, 0], ['pool by day', 1, 0], ['far side', 1, 0, 'cross'], ['won', 1, 1]], downs: [['calm', 0.1, 0, 20], ['knolls', 0.35, 0, 60], ['dell', 0.5, 0, 88], ['valley', 0.6, 0, 115], ['mist', 0.75, 0, 141], ['held', 0.8, 0, 167], ['deep', 0.9, 0, 180], ['romp', 0.95, 0, 205], ['won', 1, 1, 226], ['no flowers', 0, 0, 141]].map(([n, p, d, x]) => [n, p, d, 'land', x]), sorting: [['asleep', 0, 0, 0, 0], ['counter', 0.23, 0, 30, 0], ['pigeonholes', 0.31, 0, 50, 0], ['attic', 0.46, 0, 80, 7], ['long counter', 0.54, 0, 95, 3], ['machine', 0.6, 0, 118, 6], ['reading corner', 0.69, 0, 143, 10], ['open floor', 0.75, 0, 162, 10], ['chute', 0.85, 0, 187, 7], ['won', 1, 1, 211, -1]].map(([n, p, d, x, y]) => [n, p, d, 'spot', [x, y]]), fall: [['asleep', 0, 0, 0, 24], ['crook', 0.22, 0, 30, 24], ['open sky', 0.33, 0, 60, 26], ['first fork', 0.44, 0, 75, 26], ['climb', 0.44, 0, 93, 26], ['high fork', 0.56, 0, 109, 28], ['long one', 0.56, 0, 130, 26], ['rim', 0.67, 0, 152, 25], ['trunk', 0.7, 0, 160, -9], ['ground', 0.8, 0, 176, 0], ['won', 1, 1, 187, 0]].map(([n, p, d, x, y]) => [n, p, d, 'spot', [x, y]]), hauler: [['three sails', 0.1, 0, 'ship', 0], ['two', 0.35, 0, 'ship', 1], ['one', 0.6, 0, 'ship', 2], ['none', 0.95, 0, 'ship', 3], ['foredeck', 1, 0, 'ship', 3, 188], ['won', 1, 1, 'ship', 3, 202]], tallow: [0, 1, 2, 3].map(n => [`lit ${n}`, 1, 0, 'tallow', n]), hats: [['closing', 1, 1, 'scene']], legs: [...DAY, ['flowers', 0.3, 0, 'bloom']], vigil: [0, 1, 2, 3].map(n => [`touched ${n}`, 0.5, 0, 'boss-hit', n]) };
// The places that came with world 2's board: name, night where he stands, won, then the number the place's own ear hands on and where he is.
const Q = (n, p, cue, at = [60, 0], d = 0) => [n, p, d, 'cue', cue, at];
Object.assign(STATES, {
  stare: [Q('day', 0, 0), Q('one, night', 1, 1), Q('one, day', 0, 1), Q('two, night', 1, 2), Q('two, day', 0, 2), Q('four, night', 1, 4), Q('four, day', 0, 4), Q('won', 1, 4, [200, 0], 1)],
  sheep: [Q('day', 0, 0), Q('one, night', 1, 1), Q('one, day', 0, 1), Q('two, day', 0, 2), Q('three, day', 0, 3), Q('four, day', 0, 4), Q('four, night', 1, 4), Q('running home', 0, 5), Q('won', 1, 6, [250, 0], 1)],
  folds: [Q('no flower', 0, 0), Q('one, night', 1, 1), Q('one', 0, 1), Q('two', 0, 2), Q('long row', 0, 12), Q('row, night', 1, 13), Q('three, night', 1, 3), Q('four', 0, 4), Q('five, night', 1, 5), Q('five', 0, 5), Q('silent shelf', 0, 5, [198, 9]), Q('won', 1, 5, [220, 9], 1)],
  folderol: [...[0, 1, 2].flatMap(h => [Q('runs ' + (h + 1), 0.5, 10 + h, [210, 9]), Q('sways ' + (h + 1), 0.5, 20 + h, [210, 9])]), Q('stares', 0.5, 30, [210, 9])],
  stones: [Q('day', 0, 0), Q('one, night', 1, 1), Q('one, day', 0, 1), Q('spoon', 1, 11), Q('three, day', 0, 3), Q('boat', 1, 23), Q('four, night', 1, 4), Q('snail', 1, 34), Q('five, day', 0, 5), Q('won', 1, 5, [230, 0], 1)],
  toes: [Q('day', 0, 0), Q('one, night', 1, 1), Q('one, day', 0, 1), Q('two, day', 0, 2), Q('three, night', 1, 3), Q('three, day', 0, 3), Q('five, day', 0, 5), Q('five, night', 1, 5), Q('on its toes', 0, 23), Q('won', 1, 5, [230, 0], 1)],
  drowsy: [0, 1, 2, 3, 4, 5, 6, 7].map(n => Q(`${n} asleep`, 0, n)), dreams: ['waiting', 'bath', 'house', 'whale'].map((n, i) => Q(n, 0, i)), spare: [0, 1, 3, 6, 8].map(n => Q(n > 7 ? 'drawn' : `${n} stars`, 0, n)),
});
/** Their sounds: type, n, i, how often, how far apart, which piece plays. */
const LANDS = {
  stare: [['gaze'], ['tip', 1, 0, 4, 0.8], ['tip', 0], ['turn'], ['stomp', 1], ['bloom'], ['win']], sheep: [['bleat', 0, 0, 5, 0.6], ['touch'], ['murmur', 2], ['fall'], ['win']],
  folds: [['slip'], ...Array.from({ length: 12 }, (_, i) => ['unroll', 0, i]), ['windup'], ['door', 1], ['door', 0], ['rush'], ['creak', 0, 0, 5, 0.4], ['caught'], ['win']],
  folderol: [['folderol-wake'], ['folderol-run', 0], ['folderol-run', 1], ['folderol-run', 2], ['folderol-sway', 0], ['folderol-pull', 1], ['folderol-pull', 2], ['folderol-pull', 3], ['folderol-fright'], ['spring'], ['folderol-done']],
  stones: [['stone', 1], ['stone', 2, 0, 4, 0.4], ['raft', 2], ['heap-up', 0, 0], ['heap-up', 0, 2], ['heap-down', 0, 0], ['creak'], ['win']], toes: [['crouch'], ['lunge'], ['tread'], ['let-go'], ['door', 1], ['door', 0], ['puff'], ['patter'], ['win']],
  drowsy: [0, 1, 2, 3, 4, 5, 6].map(n => ['nod-off', n]).concat([['stir-up'], ['gift']]), dreams: [['ring'], ['dream', 0, 0], ['dream', 0, 1], ['dream', 0, 2], ['aboard'], ['gift']], spare: [['star-left', 1], ['star-left', 4], ['star-left', 7], ['drawn'], ['gift']],
};
// World 3. What all its places share stands under `sea`; the encounters are measured with the piece that plays there.
const NIGHTS = {
  sea: [['tide', 6], ['tide', 0], ['tide-step'], ['draw'], ['chimney'], ['door', 1], ['door', 0], ['plip'], ['spoon'], ['clink', 1], ['clink', 3], ['boom'], ['sleeve'], ['tremble-hand'], ['warm'], ['stomp', 1], ['bloom'], ['mote', 0, 0, 5, 0.12], ['win']],
  town: [['tide', 6], ['draw'], ['chimney'], ['win']], beds: [['aboard'], ['astern'], ['key-note', 0, 0, 8, 0.2], ['win']], ferry: [['horn'], ['aground'], ['afloat'], ['tide', 6], ['win']],
  doors: [['door', 1], ['door', 0], ['tide', 5], ['win']], wend: [['wend-light'], ['wend-pass'], ['wend-meets', 1], ['wend-meets', 2], ['wend-meets', 3], ['wend-looks'], ['wend-done']],
  upstairs: [['who'], ['aim'], ['pillow'], ['push'], ['puff'], ['aunt-sleeps'], ['win']], pears: [['glass-in'], ['glass-bump', 0.3], ['glass-bump', 1], ['glass-pop'], ['blossom'], ['win']],
  letters: [['posted', 0, 0, 4, 0.5], ['letter-gone'], ['win']], market: [['clink', 1, 0, 5, 0.3], ['boom'], ['win']], gorge: [['horn'], ['berth'], ['guest', 0, 0, 4, 0.5], ['tide', 0], ['win']],
  cloaks: [['sleeve'], ['tremble-hand'], ['warm'], ['win']], buttonby: [['buttonby-seen'], ...[1, 2, 3, 4, 5, 6].map(n => ['hand-shaken', n]), ['buttonby-done']],
  stairs: [['tide', 9], ['draw'], ['win']], fathom: [['rope'], ['lurch'], ['hook'], ['spoon'], ['win']], shell: [['window', 1], ['window', 3], ['fright'], ['swell'], ['eye', 1], ['eye', 2], ['lamp-hers'], ['first-note']],
};
Object.assign(LANDS, NIGHTS);
const PAPER = [['step', 1, 4, 0.17], ['arrive'], ['refuse'], ...[0, 1, 2, 3, 4, 5, 6, 7, 8].map(n => ['flood', n]), ['square', 0, 6, 0.12], ['cap'], ['unroll', 0, 7, 0.28], ['peg'], ['feather'], ['rope'], ['yawn', 0], ['yawn', 1], ['yawn', 2], ['curl'], ['tail', 0, 3, 0.5], ['flow'], ['tuck'], ['button', 0, 15, 0.1], ['mouth'], ['climb'], ['sheep'], ['toe']];
/** World 3's board: name, first n, how often, how far apart. */
const SWELL = [['step', 1, 4, 0.17], ['arrive'], ['refuse'], ...[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(n => ['flood', n]), ['square', 0, 6, 0.12], ['cap'], ['sea-up'], ['sea-down'], ['bell'], ['sail', 1, 12, 0.5], ['tug'], ['sigh'], ['horn'], ['button', 0, 8, 0.4], ['tremble'], ['sit'], ['beam'], ['both-doors', 0, 6, 0.5], ['cloth'], ['buoy', 0, 15, 0.1], ['hook-cup', 0, 8, 0.2], ['last-cup'], ['deep'], ['follow']];
/** World 8's board. */
const LAMPLESS = [['step', 1, 4, 0.17], ['arrive'], ['refuse'], ...[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => ['flood', n]), ['square', 0, 6, 0.12], ['cap'], ['hand'], ['window'], ['dawn'], ['street', 0, 8, 0.2], ['world', 0, 7, 0.4]];
const SEA = ['1', '2', '3', 'D', '4', '5', '6', '7', '8', 'M', '9', 'K'], THREE = ['town', 'beds', 'ferry', 'doors', 'wend', 'upstairs', 'pears', 'letters', 'market', 'gorge', 'cloaks', 'buttonby', 'stairs', 'fathom', 'shell', 'sail', 'cup'];
const only = (all, list) => (list ? all.filter(id => list.split(',').includes(id)) : all);
(async () => {
  const bundle = (dir, contents, globalName) => esbuild.buildSync({ stdin: { contents, resolveDir: dir, loader: 'ts' }, bundle: true, write: false, format: 'iife', globalName }).outputFiles[0].text;
  const js = bundle(path.join(root, 'src'), `export * from './audio-engine'; export * from './audio-score'; export * from './audio-pieces'; export * from './audio-noon'; export { createAudio, soundOf, EARS } from './audio'; export { useLevel, levels, level } from './level'; export * from './audio-map'; export * from './audio-tallow'; export * from './audio-hauler'; export { sigh } from './audio-fall'; export { create, step, DT, hillRise, hillPhase, HILL } from './sim'; export { updatePools, nightAt, wheel } from './night';`, 'G');
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }), page = await browser.newPage();
  const errors = []; page.on('pageerror', e => errors.push(String(e))); page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  await page.addScriptTag({ content: js });
  await page.evaluate(() => {
    const db = x => +(20 * Math.log10(Math.max(1e-7, x))).toFixed(1), N = 8192;
    function fft(re, im) {
      const n = re.length;
      for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; } }
      for (let len = 2; len <= n; len <<= 1) { const a = -2 * Math.PI / len; for (let k = 0; k < len / 2; k++) { const c = Math.cos(a * k), s = Math.sin(a * k); for (let i = k; i < n; i += len) { const j = i + len / 2, x = re[j] * c - im[j] * s, y = re[j] * s + im[j] * c; re[j] = re[i] - x; im[j] = im[i] - y; re[i] += x; im[i] += y; } } }
    }
    window.spectrum = (d, from, to) => { const P = new Float64Array(N / 2); for (let o = from; o + N <= to; o += N) { const re = new Float64Array(N), im = new Float64Array(N); for (let i = 0; i < N; i++) re[i] = d[o + i] * (0.5 - 0.5 * Math.cos(2 * Math.PI * i / N)); fft(re, im); for (let i = 0; i < N / 2; i++) P[i] += re[i] ** 2 + im[i] ** 2; } return P; };
    const longest = r => { let n = 0, m = 0; for (const x of r) m = Math.max(m, n = x < 0.002 ? n + 1 : 0); return m / 10; };
    window.measure = buf => {
      const L = buf.getChannelData(0), R = buf.getChannelData(1), sr = buf.sampleRate; let peak = 0, sum = 0, jump = 0, clip = 0, hot = 0, bad = 0, side = 0, dc = 0;
      for (let i = 0; i < L.length; i++) { const a = Math.max(Math.abs(L[i]), Math.abs(R[i])); if (!(a >= 0)) bad++; if (a > peak) peak = a; if (a >= 0.99) clip++; if (a > 0.75) hot++; dc += L[i]; sum += (L[i] ** 2 + R[i] ** 2) / 2; side += ((L[i] - R[i]) / 2) ** 2; if (i) jump = Math.max(jump, Math.abs(L[i] - L[i - 1])); }
      const w = Math.floor(sr / 10), rms = []; for (let o = 0; o + w <= L.length; o += w) { let s = 0; for (let i = 0; i < w; i++) s += L[o + i] ** 2; rms.push(Math.sqrt(s / w)); }
      const M = L.map((x, i) => (x + R[i]) / 2), P = spectrum(M, 0, M.length), edges = [0, 120, 400, 1500, 5000, 24000], band = edges.slice(1).map(() => 0); let tot = 0, cen = 0;
      P.forEach((p, i) => { const f = i * sr / N; tot += p; cen += p * f; band[edges.findIndex((e, k) => f >= e && f < edges[k + 1])] += p; });
      return { peak: db(peak), rms: db(Math.sqrt(sum / L.length)), loudest100ms: db(Math.max(...rms)), quiet: +(rms.filter(x => x < 0.001).length / rms.length).toFixed(2), gap: +longest(rms.slice(3)).toFixed(1), clip, bent: hot, nan: bad, dc: +(dc / L.length).toFixed(5), jump: +jump.toFixed(3), side: db(Math.sqrt(side / L.length)), centroid: Math.round(cen / tot), bands: band.map(b => Math.round(b / tot * 1000) / 10).join('/') };
    };
    window.voices = (log, keep = () => true) => { const e = []; for (const v of log) if (keep(v)) e.push([v[0], 1], [v[1], -1]); e.sort((a, b) => a[0] - b[0] || a[1] - b[1]); let n = 0, m = 0; for (const [, d] of e) m = Math.max(m, n += d); return m; };
    window.render = async (secs, setup, at = [], piece = 'orchard') => {
      const c = new OfflineAudioContext(2, secs * 48000, 48000), t0 = performance.now(), e = new G.Engine(c, c.destination, piece), build = performance.now() - t0; e.log = []; e.fade(1, 0, 0.005);
      for (const [t, f] of at) c.suspend(t).then(() => { try { f(e, c.currentTime); } catch (x) { console.error(x.stack); } c.resume(); });
      setup(e, c); const t1 = performance.now(), buf = await c.startRendering(), took = performance.now() - t1;
      window.last = buf; return { build: Math.round(build), realtime: +(secs * 1000 / took).toFixed(0), voices: voices(e.log), fxVoices: voices(e.log, v => !v[2]), ...measure(buf) };
    };
    window.nearest = x => { G.useLevel(G.levels.findIndex(l => l.id === 'downs')); let hill = null, gap = 99; for (const o of G.level.solids) if (o.kind === 'hill') { const d = Math.max(o.x - x, x - o.x - o.w, 0); if (d < gap) { gap = d; hill = o; } } return [hill, gap]; };
    // A world 2 piece in one of its states, scheduled as in play.
    window.stateful = (id, [, p, d, what, n, x = 60], secs) => {
      // Down the trunk (y -9) he rides again and again, 12.6 s and a breath.
      const spot = (e, now) => e.setSpot(now, n[0], n[1] === -9 ? 24.6 * (1 - Math.min(1, (now % 14) / 12.6)) : n[1], now);
      const at = []; for (let k = 1, t = 0.1; t < secs - 0.1; t = 0.1 * ++k) at.push([t, (e, now) => { if (what === 'spot') spot(e, now); if (what === 'cue') { e.setCue(n); e.setSpot(now, x[0], x[1], now); } if (what === 'bloom' && k % 80 === 2) e.tell('bloom', now); if (what === 'land') e.setLand(now, n, ...nearest(n), now); if (what === 'ship') e.setShip(now, x, n, 0, now); if (what === 'scene' && now < 16.5) e.setScene(now, now); if (what === 'tallow' && n < 3 && k > 9 && now >= (e.nextToss ?? 1)) { e.nextToss = now + 8; e.tell('boss-aim', now); } if (what === 'wheel' || what === 'still') { if (k === 2) e.tell(what === 'wheel' ? 'roll' : 'rest', now); e.setWheel(what === 'wheel' ? now * [7, 7.4, 7.7, 8][n] : 7, 7, n); } e.setMood(p, d); e.schedule(now + 0.5, now); }]);
      return render(secs, e => { e.setMood(p, d); if (what === 'spot') spot(e, 0); if (what === 'cue') { e.setCue(n); e.setSpot(0, x[0], x[1], 0); } if (what === 'land') e.setLand(0, n, ...nearest(n), 0); if (what === 'ship') e.setShip(0, x, n, 0, 0); if (what === 'tallow') e.decks[0].heat = n; if (what?.startsWith('boss') || what === 'cross') for (let i = 0; i < (n ?? 1); i++) e.tell(what, 0); e.setMood(p, d); e.schedule(0.5, 0); }, at, id);
    };
    window.wav = () => { const b = window.last, n = b.length, v = new DataView(new ArrayBuffer(44 + n * 4)), s = (o, t) => [...t].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0))); s(0, 'RIFF'); v.setUint32(4, 36 + n * 4, true); s(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 2, true); v.setUint32(24, 48000, true); v.setUint32(28, 192000, true); v.setUint16(32, 4, true); v.setUint16(34, 16, true); s(36, 'data'); v.setUint32(40, n * 4, true); for (let i = 0; i < n; i++) for (let c = 0; c < 2; c++) v.setInt16(44 + i * 4 + c * 2, b.getChannelData(c)[i] * 32767, true); let o = ''; const u = new Uint8Array(v.buffer); for (let i = 0; i < u.length; i += 32768) o += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(o); };
  });
  const save = async name => { if (wavDir) { fs.mkdirSync(wavDir, { recursive: true }); fs.writeFileSync(path.join(wavDir, name + '.wav'), Buffer.from(await page.evaluate(() => window.wav()), 'base64')); } };
  const show = (n, r) => console.log(n.padEnd(17), JSON.stringify(r).replace(/"/g, ''));
  /** How much of what was just rendered lies between 2 and 6 kHz, in dB under the whole. */
  const bite = () => page.evaluate(() => { const L = last.getChannelData(0), R = last.getChannelData(1), P = spectrum(L.map((x, i) => (x + R[i]) / 2), 0, L.length); let all = 0, some = 0; P.forEach((p, i) => { const f = i * 48000 / 8192; all += p; if (f >= 2000 && f < 6000) some += p; }); return +(10 * Math.log10(some / all + 1e-9)).toFixed(1); });
  /** One piece gives way to another at 7 s, as the game does it. */
  const join = async (label, a, b, cueA, cueB, lit) => { show(label, await page.evaluate(async ([a, b, cueA, cueB, lit]) => {
    const secs = 18, at = []; let cue = cueA; for (let k = 1, t = 0.1; t < secs - 0.1; t = 0.1 * ++k) at.push([t, (e, now) => { if (k && Math.abs(now - 7) < 0.051 && cue === cueA) { cue = -1; e.setPiece(b, now); } e.setCue(cue < 0 ? cueB : cue); e.setSpot(now, 60, 0, now); e.setMood(0.3, 0); e.schedule(now + 0.5, now); }]);
    const r = await render(secs, e => { e.setPlaces(lit, 'start'); e.setCue(cueA); e.setSpot(0, 60, 0, 0); e.setMood(0.3, 0); e.schedule(0.5, 0); }, at, a), d = last.getChannelData(0), q = (x, y) => { let s = 0; const i0 = Math.floor(x * 48000), i1 = Math.floor(y * 48000); for (let i = i0; i < i1; i++) s += d[i] ** 2; return +(10 * Math.log10(s / (i1 - i0) + 1e-12)).toFixed(1); };
    let low = 0; for (let t = 7; t < 10; t += 0.1) low = Math.min(low, q(t, t + 0.4)); return { before: q(2, 7), after: q(9.5, 17.5), step: +(q(9.5, 17.5) - q(2, 7)).toFixed(1), hole: low, jump: r.jump, peak: r.peak };
  }, [a, b, cueA, cueB, lit])); await save('join-' + label.replace(/ /g, '-')); };
  const run = {
    async houses() {
      // The bonus houses: each piece for 24 s, then each of their sounds in its own room.
      for (const id of ['shadow', 'moths', 'drums']) { show(id, await page.evaluate(id => { const at = []; for (let t = 0.25; t < 23.8; t += 0.25) at.push([t, (e, now) => e.schedule(now + 0.5, now)]); return render(24, e => { e.setMood(0, 0); e.schedule(0.5, 0); }, at, id); }, id)); await save(id); }
      const drum = [0, 1, 2, 3, 4], list = [['shadow', 'warmer', [[0, 1], [0, 2], [0, 3]]], ['shadow', 'alive', [[0, 0]]], ['shadow', 'gift', [[0, 0]]], ['moths', 'join', drum.map(i => [i, 0])], ['moths', 'lost', [[0, 0]]], ['moths', 'tucked', drum.map(i => [i, 0])], ['drums', 'hum', drum.map(i => [i, 0])], ['drums', 'note', drum.map(i => [i, 1])], ['drums', 'note', drum.map(i => [i, 0])], ['drums', 'note', [[2, 2]]], ['drums', 'phrase', [[0, 0]]], ['drums', 'leave', [[0, 0]]]];
      for (const [k, [id, type, calls]] of list.entries()) { show(`${type} ${calls[0]}`, await page.evaluate(([id, type, calls]) => render(4, e => { e.setMood(0, 0); }, calls.map(([i, n], j) => [0.1 + j * 0.45, (e, now) => e.effect(type, now, i, 1, n)]), id), [id, type, calls])); await save(`fx-house-${k}-${type}`); }
    },
    async score() {
      console.log(JSON.stringify(await page.evaluate(() => Object.fromEntries(Object.entries(G.BOOK).flatMap(([id, S]) => (id === 'hauler' ? G.SKIES.map((dusk, n) => [`${id}, ${n} sails up`, { ...S, dusk, counter: G.MIDDLES[n], harmony: null }]) : id === 'tallow' ? [[id, { ...S, harmony: null }]] : [[id, S]])).map(([id, S]) => {
        const out = [], lens = [S.dusk.length, S.dawn?.length ?? S.bars, S.melody.length, S.counter.length]; if (lens.some(n => n !== S.bars)) out.push('LENGTH ' + lens);
        // A held note a semitone above a chord tone grinds against it; so does a held note a semitone below the bass.
        const mirror = S.harmony && { night: S.harmony({ side: 1, dawn: 0 }) }, parts = name => [['melody', S.melody], ['counter', S.counter]].filter(([p]) => !mirror || name === 'dawn' || (p === 'melody') === (name === 'dusk'));
        for (const [name, H] of [['dusk', S.dusk], ['dawn', S.dawn ?? []], ['night', mirror?.night ?? []]]) H.forEach((c, i) => { for (const [part, T] of parts(name)) for (const [at, m, len] of T[i]) if (len >= S.steps * 0.33 && !c.pcs.includes(m % 12) && c.pcs.includes((m + 11) % 12)) out.push(`${name} ${part} bar ${i + 1}.${at} midi ${m}`);
          for (const [at, m, len] of S.melody[i]) for (const [a2, m2, l2] of S.counter[i]) if (Math.min(at + len, a2 + l2) - Math.max(at, a2) >= S.steps * 0.33 && [1, 11].includes(Math.abs(m - m2) % 12) && name === (mirror ? 'dawn' : 'dusk')) out.push(`tune against counter bar ${i + 1}.${at} ${m}/${m2}`); });
        // Two outer voices that move together in bare fifths or octaves stop sounding like two.
        const at = (T, k) => { let on = null; const b = Math.floor(k / S.steps); for (const [a, m, len] of T[b]) if (a <= k % S.steps && a + len > k % S.steps) on = m; return on; };
        if (!mirror) for (const [part, low] of [['counter', k => at(S.counter, k)], ['bass', k => k % S.steps ? null : S.dusk[k / S.steps].bass]]) { let was = null; for (let k = 0; k < S.bars * S.steps; k++) { const a = at(S.melody, k), b = low(k); if (a === null || b === null) continue; if (was && a !== was[0] && b !== was[1] && Math.sign(a - was[0]) === Math.sign(b - was[1]) && [0, 7].includes((a - b) % 12) && (a - b) % 12 === (was[0] - was[1]) % 12) out.push(`parallel ${(a - b) % 12 ? 'fifths' : 'octaves'} with ${part} into bar ${Math.floor(k / S.steps) + 1}.${k % S.steps}`); was = [a, b]; } }
        const all = S.melody.flat().map(n => n[1]); out.push(`tune spans ${Math.min(...all)} to ${Math.max(...all)}`);
        return [id, { bars: S.bars, seconds: +(S.bars * S.steps * S.step).toFixed(0), out }];
      }))), null, 1));
    },
    async piece() {
      if (STATES[arg]) { for (const st of STATES[arg]) { show(`${arg} ${st[0]}`, await page.evaluate(([id, st]) => stateful(id, st, Math.min(100, G.BOOK[id].bars * G.BOOK[id].steps * G.BOOK[id].step)), [arg, st])); await save(`${arg}-${st[0]}`.replace(/ /g, '-')); } return; }
      for (const [n, p, d] of MOODS) { show(`${arg} ${n}`, await page.evaluate(([id, p, d]) => { const S = G.BOOK[id], secs = Math.min(100, S.bars * S.steps * S.step); const at = []; for (let t = 0.25; t < secs - 0.1; t += 0.25) at.push([t, (e, now) => e.schedule(now + 0.5, now)]); return render(secs, e => { e.setMood(p, d); e.schedule(0.5, 0); }, at, id); }, [arg, p, d])); await save(`${arg}-${n}`); }
    },
    async loop() {
      // Each world 2 piece across its own end: four bars before and four after, by day and by night, a level every quarter second.
      for (const id of arg ? [arg] : Object.keys(STATES)) for (const [n, p] of [['day', 0], ['night', 1]]) { show(`loop ${id} ${n}`, await page.evaluate(async ([id, p]) => {
        const S = G.BOOK[id], bar = S.steps * S.step, secs = bar * 8, at = []; for (let k = 1, t = 0.1; t < secs - 0.1; t = 0.1 * ++k) at.push([t, (e, now) => e.schedule(now + 0.5, now)]);
        const r = await render(secs, e => { e.setMood(p, 0); e.decks[0].step = (S.bars - 4) * S.steps; e.schedule(0.5, 0); }, at, id), d = last.getChannelData(0), out = []; for (let t = bar * 4 - 1.5; t < bar * 4 + 1.5; t += 0.25) { let q = 0; for (let i = 0; i < 12000; i++) q += d[Math.floor(t * 48000) + i] ** 2; out.push(Math.round(10 * Math.log10(q / 12000 + 1e-12))); }
        return { rms: r.rms, peak: r.peak, jump: r.jump, gap: r.gap, across: out.join(' ') };
      }, [id, p])); await save(`loop-${id}-${n}`); }
    },
    async level() {
      const secs = Number(arg) || 24;
      for (const id of ['orchard', 'glasshouse', 'harbor', 'nest', 'boss', 'map']) for (const [n, p, d] of id === 'boss' || id === 'map' ? [MOODS[1]] : MOODS) {
        const r = await page.evaluate(([id, p, d, secs]) => render(secs, e => { e.setMood(p, d); e.schedule(secs, 0); }, [], id), [id, p, d, secs]); show(`${id} ${n}`, { rms: r.rms, peak: r.peak, voices: r.voices, loudest100ms: r.loudest100ms, bands: r.bands });
      }
      const r = await page.evaluate(secs => render(secs, e => { e.setPlaces(G.PLACES, 'K'); e.setMood(0.5, 0); e.schedule(secs, 0); }, [], 'map'), secs); show('map all lit', { rms: r.rms, peak: r.peak, voices: r.voices, loudest100ms: r.loudest100ms, bands: r.bands });
      await run.level2();
    },
    async level2() {
      const secs = Number(arg) || 24;
      for (const id in STATES) if (!argv[2] || argv[2].split(',').includes(id)) for (const st of STATES[id]) { const r = await page.evaluate(([id, st, secs]) => stateful(id, st, secs), [id, st, secs]); show(`${id} ${st[0]}`, { rms: r.rms, peak: r.peak, voices: r.voices, loudest100ms: r.loudest100ms, jump: r.jump, gap: r.gap, side: r.side, bands: r.bands }); }
    },
    async harsh() {
      // The share between 2 and 6 kHz in dB under the whole, and the crest: how far the loudest tenth of a second stands above the mean.
      const look = () => page.evaluate(() => { const L = last.getChannelData(0), R = last.getChannelData(1), M = L.map((x, i) => (x + R[i]) / 2), P = spectrum(M, 0, M.length); let all = 0, bite = 0; P.forEach((p, i) => { const f = i * 48000 / 8192; all += p; if (f >= 2000 && f < 6000) bite += p; }); return +(10 * Math.log10(bite / all + 1e-9)).toFixed(1); }), rows = [];
      const ids = (arg || 'stare,sheep,folds,folderol,stones,toes').split(','); for (const id of ids) { for (const st of STATES[id]) { const r = await page.evaluate(([id, st]) => stateful(id, st, 20), [id, st]); rows.push([`${id} ${st[0]}`, r.rms, await look(), +(r.loudest100ms - r.rms).toFixed(1), r.peak]); } }
      for (const [n, rms, bite, crest, peak] of rows) console.log(n.padEnd(24), `rms ${rms}  2-6 kHz ${bite} under it, so ${(rms + bite).toFixed(1)}  crest ${crest}  peak ${peak}`);
    },
    async evening() {
      // Places come in the order they are played; then the houses; and the morning after everything.
      const all = ['1', '2', 'N', '3', 'H', '4', '5', 'R', 'K'], secs = Number(arg) || 52;
      for (const [name, lit] of [['nothing lit', []], ...all.map((_, i) => [all.slice(0, i + 1).join(' '), all.slice(0, i + 1)]), ['all and the houses', [...all, 'A', 'B', 'C']], ['only K', ['K']], ['only houses', ['A', 'B', 'C']]]) {
        const r = await page.evaluate(([lit, secs]) => { const at = []; for (let k = 1; k < secs * 10; k++) at.push([k / 10, (e, now) => e.schedule(now + 0.5, now)]); return render(secs, e => { e.setPlaces(lit, 'start'); e.setMood(0, 0); e.schedule(0.5, 0); }, at, 'paper'); }, [lit, secs]); show(name, { rms: r.rms, peak: r.peak, voices: r.voices, loudest100ms: r.loudest100ms, quiet: r.quiet, gap: r.gap, bent: r.bent, jump: r.jump, side: r.side, bands: r.bands }); await save('paper-' + lit.length); }
    },
    async sea() {
      const secs = Number(arg) || 64, sets = [[], ...SEA.map((_, i) => SEA.slice(0, i + 1)), [...SEA, 'T', 'P'], ['T', 'P']].filter((_, i) => ![2, 4, 6, 8, 10].includes(i));
      for (const high of [0, 1]) for (const lit of sets) { const r = await page.evaluate(([lit, secs]) => { const at = []; for (let k = 1; k < secs * 10; k++) at.push([k / 10, (e, now) => e.schedule(now + 0.5, now)]); return render(secs, e => { e.setPlaces(lit, 'start'); e.setMood(0, 0); e.schedule(0.5, 0); }, at, 'swell'); }, [[...lit, ...(high ? ['sea'] : [])], secs]); show(`${high ? 'high' : 'low'} ${lit.length > 12 ? 'all, houses' : lit.length ? 'to ' + lit.at(-1) : 'nothing'}`, { rms: r.rms, peak: r.peak, voices: r.voices, loudest100ms: r.loudest100ms, gap: r.gap, bent: r.bent, jump: r.jump, side: r.side, bands: r.bands, bite: await bite() }); await save(`swell-${high ? 'high' : 'low'}-${lit.length}`); }
    },
    async three() {
      const secs = Number(arg) || 24; for (const id of only(THREE, argv[2])) { const moods = await page.evaluate(id => (G.BOOK[id].live?.moods ?? [{}]).map(m => ({ ...m, s: G.BOOK[id].step })), id);
        for (const m of [...moods, { won: 1, cue: moods.at(-1).cue }]) { const name = m.won ? 'won' : `cue ${m.cue ?? 0}`; if (m.won && ['wend', 'buttonby', 'shell', 'sail', 'cup'].includes(id)) continue; const r = await page.evaluate(([id, st, secs]) => stateful(id, st, secs), [id, [name, m.progress ?? 0.5, m.won ? 1 : 0, 'cue', m.cue ?? 0, [60, 0]], secs]); show(`${id} ${name}`, { rms: r.rms, peak: r.peak, crest: +(r.loudest100ms - r.rms).toFixed(1), bite: await bite(), voices: r.voices, gap: r.gap, jump: r.jump, side: r.side, bands: r.bands }); await save(`three-${id}-${name}`.replace(/ /g, '-')); } }
    },
    async joins() {
      const road = [['town', '1', 20], ['beds', '2', 8], ['ferry', '3', 53], ['doors', 'D', 6], ['upstairs', '4', 28], ['pears', '5', 26], ['letters', '6', 36], ['market', '7', 70], ['gorge', '8', 4], ['cloaks', 'M', 9], ['stairs', '9', 15], ['fathom', 'K', 6]], pairs = [['doors', 'wend', 4, 10], ['wend', 'doors', 13, 4], ['cloaks', 'buttonby', 6, 10], ['buttonby', 'cloaks', 16, 8], ['fathom', 'shell', 6, 10]];
      for (const [i, [id, stop, cue]] of road.entries()) { if (arg && !arg.split(',').includes(id)) continue; const lit = [...SEA.slice(0, i), ...([2, 11].includes(i) || i % 2 ? ['sea'] : [])]; await join(`board to ${id}`, 'swell', id, 0, 0, lit); await join(`${id} to board`, id, 'swell', cue, 0, [...lit, stop]); }
      for (const [a, b, x, y] of pairs) if (!arg || arg.split(',').includes(b)) await join(`${a} to ${b}`, a, b, x, y, []);
      for (const id of ['sail', 'cup']) if (!arg || arg.split(',').includes(id)) { await join(`board to ${id}`, 'swell', id, 0, 0, ['1', '2', '3', 'sea']); await join(`${id} to board`, id, 'swell', id === 'cup' ? 17 : 109, 0, ['1', '2', '3', 'sea']); }
    },
    async five() { await this.four(FIVE); }, async six() { await this.four(SIX); }, async seven() { await this.four(SEVEN); }, async eight() { await this.four(EIGHT); },
    async four(all = FOUR) {
      const secs = Number(arg) || 20; for (const id of argv[2] ? argv[2].split(',') : all) { const moods = await page.evaluate(id => (G.BOOK[id].live?.moods ?? [{}]).map(m => ({ ...m })), id);
        for (const m of [...moods, ...(QUIET.includes(id) ? [] : [{ won: 1, progress: 1 }])]) { const name = m.won ? 'won' : `cue ${m.cue ?? 0} at ${m.progress ?? 0}`; const r = await page.evaluate(([id, st, secs]) => stateful(id, st, secs), [id, [name, m.progress ?? 0, m.won ? 1 : 0, 'cue', m.cue ?? 0, [60, 0]], secs]); show(`${id} ${name}`, { rms: r.rms, peak: r.peak, crest: +(r.loudest100ms - r.rms).toFixed(1), bite: await bite(), voices: r.voices, gap: r.gap, jump: r.jump, side: r.side }); await save(`four-${id}-${name}`.replace(/ /g, '-')); } }
    },
    async ownfive() { await this.ownfour('five', 'green'); }, async ownsix() { await this.ownfour('six', 'rink'); }, async ownseven() { await this.ownfour('seven', 'mouths'); }, async lampless() { const secs = Number(arg) || 30, all = ['T', 'N', 'H', 'I', 'J', 'A', '1', '2', 'F', 'S', 'K']; for (const n of [0, 1, 3, 6, 10, 11]) { const r = await page.evaluate(([lit, secs]) => { const at = []; for (let k = 1; k < secs * 4; k++) at.push([k / 4, (e, now) => e.schedule(now + 0.5, now)]); return render(secs, e => { e.setPlaces(lit, 'T'); e.setMood(0, 0); e.schedule(0.5, 0); }, at, 'dusk'); }, [all.slice(0, n), secs]); show(`${n} lamps`, { rms: r.rms, peak: r.peak, voices: r.voices, loudest100ms: r.loudest100ms, gap: r.gap, jump: r.jump, side: r.side, bite: await bite() }); } },
    async owneight() { await this.ownfour('eight', 'engines'); },
    async ownfour(name = 'four', place = 'grass') {
      const text = fs.readFileSync(path.join(root, 'src', `audio-${name}.ts`), 'utf8'), names = [...text.matchAll(/case '([a-z-]+)'/g)].map(m => m[1]);
      for (const t of names) for (const n of [0, 1]) { const r = await page.evaluate(([t, n, place]) => { G.useLevel(0); return render(6, e => { e.setMood(0.5, 0); e.setSpot(0, 60, 0, 0); e.decks[0].out.gain.setValueAtTime(0, 0); e.schedule(5, 0); }, [[0.5, (e, now) => { e.tell(t, now, 0); e.effect(t, now + 0.005, n, 4, n); }]], place); }, [t, n, place]); show(`${t} ${n}`, { peak: r.peak, loudest100ms: r.loudest100ms, bite: await bite(), jump: r.jump, fxVoices: r.fxVoices, centroid: r.centroid }); await save(`four-${t}-${n}`); }
    },
    async own() {
      for (const id of only(THREE, arg)) { const text = fs.readFileSync(path.join(root, 'src', `audio-${id}.ts`), 'utf8'), names = [...new Set([...text.matchAll(/case '([a-z-]+)'/g), ...text.matchAll(/type === '([a-z-]+)'/g)].map(m => m[1]))].filter(n => !['key', 'house', 'cuff'].includes(n));
        for (const t of names) for (const n of [0, 1, 3]) { const r = await page.evaluate(([id, t, n]) => { G.useLevel(Math.max(0, G.levels.findIndex(l => l.id === ({ wend: 'doors', buttonby: 'cloaks', shell: 'fathom' }[id] ?? id)))); return render(6, e => { e.setMood(0.5, 0); e.setSpot(0, 60, 0, 0); e.decks[0].out.gain.setValueAtTime(0, 0); e.schedule(5, 0); }, [[0.5, (e, now) => { e.tell(t, now, 0); e.effect(t, now + 0.005, 0, 3, n); }]], id); }, [id, t, n]); show(`${id} ${t} ${n}`, { peak: r.peak, loudest100ms: r.loudest100ms, bite: await bite(), jump: r.jump, fxVoices: r.fxVoices, centroid: r.centroid }); await save(`own-${id}-${t}-${n}`); } }
    },
    async rooms() { for (const id of ['drowsy', 'dreams', 'spare']) { for (const st of STATES[id]) { const r = await page.evaluate(([id, st]) => stateful(id, st, 36), [id, st]); show(`${id} ${st[0]}`, { rms: r.rms, peak: r.peak, voices: r.voices, loudest100ms: r.loudest100ms, gap: r.gap, jump: r.jump, bands: r.bands }); await save(`room-${id}-${st[0]}`.replace(/ /g, '-')); } await run.lands(id); } },
    async lands(id = arg) {
      for (const [t, n = 0, i = 0, times = 1, gap = 0.3] of LANDS[id]) { const r = await page.evaluate(([id, t, n, i, times, gap, world]) => { G.useLevel(Math.max(0, G.levels.findIndex(l => l.id === ({ sea: 'town', wend: 'doors', buttonby: 'cloaks', shell: 'fathom' }[id] ?? id)))); return render(7, e => { e.setMood(0.5, 0); e.setSpot(0, 60, 0, 0); e.decks[0].out.gain.setValueAtTime(0, 0); e.schedule(6, 0); }, Array.from({ length: times }, (_, k) => [0.5 + k * gap, (e, now) => { e.tell(t, now, i); e.effect(t, now + 0.005, i + (t === 'stone' ? k : 0), world, times > 1 && t !== 'tip' ? n + k : n); }]), id === 'sea' ? 'town' : id); }, [id, t, n, i, times, gap, NIGHTS[id] ? 3 : 2]); show(`${id} ${t} ${n || ''}${i ? ' i' + i : ''}`, { rms: r.rms, peak: r.peak, loudest100ms: r.loudest100ms, bent: r.bent, clip: r.clip, jump: r.jump, fxVoices: r.fxVoices, centroid: r.centroid, bands: r.bands }); await save(`fx-${id}-${t}-${n}-${i}`); }
    },
    async steps() {
      // Two states of one piece, or two pieces, changed at 6 s as the game does it: a level each tenth of a second around the change, the lowest of them, and the mean of the three seconds before and after.
      const go = (label, id, from, acts, secs = 12) => page.evaluate(async ([id, from, acts, secs]) => {
        const at = []; let k = 0; const now0 = { cue: from[0], p: from[1], x: from[2] ?? [60, 0] };
        for (let i = 1, t = 0.08; t < secs - 0.1; t = 0.08 * ++i) at.push([t, (e, now) => { while (k < acts.length && acts[k][0] <= now + 0.001) { const [, what, a, b, c] = acts[k++]; if (what === 'cue') { now0.cue = a; if (b !== undefined) now0.p = b; if (c) now0.x = c; } else if (what === 'piece') { e.setPiece(a, now); if (b) e.setPlaces(b, 'start'); if (a !== id) now0.cue = b ? 0 : c ?? 0; now0.p = 0; } else { e.tell(what, now, b ?? 0); if (c !== 'mute') e.effect(what, now + 0.005, b ?? 0, 2, a ?? 0); } } e.setCue(now0.cue); e.setSpot(now, ...now0.x, now); e.setMood(now0.p, 0); e.schedule(now + 0.5, now); }]);
        const r = await render(secs, e => { if (from[3]) e.setPlaces(from[3], 'start'); e.setCue(now0.cue); e.setSpot(0, ...now0.x, 0); e.setMood(now0.p, 0); e.schedule(0.5, 0); }, at, id), d = last.getChannelData(0), q = (a, b) => { let s = 0; const i0 = Math.floor(a * 48000), i1 = Math.floor(b * 48000); for (let i = i0; i < i1; i++) s += d[i] ** 2; return Math.round(10 * Math.log10(s / (i1 - i0) + 1e-12)); };
        const around = []; for (let t = 5.6; t < 8.6; t += 0.1) around.push(q(t, t + 0.1)); return { before: q(3, 6), after: q(secs - 3.2, secs - 0.2), step: q(secs - 3.2, secs - 0.2) - q(3, 6), jump: r.jump, from56s: around.join(' ') };
      }, [id, from, acts, secs]).then(async r => { show(label, r); await save('steps-' + label.replace(/\W+/g, '-')); });
      const set = arg || 'all', C = (t, ...a) => [t, 'cue', ...a], is = id => set === 'all' || set === id;
      if (is('toes')) { await go('toes crouch', 'toes', [1, 0], [C(6, 11), C(6.56, 1)]); await go('toes crouch late', 'toes', [3, 0], [C(6.16, 13), C(6.88, 3)]); await go('toes crouch, with its sounds', 'toes', [1, 0], [[6, 'crouch'], C(6, 11), [6.56, 'lunge'], C(6.56, 1)]); await go('toes tread and off', 'toes', [3, 0], [C(6, 23), C(7.2, 3)]); await go('toes onto its toes', 'toes', [3, 0], [C(6, 23)]); }
      if (is('stare')) { for (const n of [1, 2, 3]) await go(`stare flower ${n}`, 'stare', [n - 1, 0], [C(6, n, 1)]); await go('stare out of the night', 'stare', [2, 1], [C(6, 2, 0)]); }
      if (is('sheep')) { for (const n of [1, 2, 3, 4]) await go(`sheep flower ${n}`, 'sheep', [n - 1, 0], [C(6, n, 1)]); await go('sheep run home', 'sheep', [4, 0], [C(6, 5, 1)]); await go('sheep out of the night', 'sheep', [2, 1], [C(6, 2, 0)]); }
      if (is('folds')) { await go('folds flower 1', 'folds', [0, 0], [C(6, 1, 1)]); await go('folds into the row', 'folds', [2, 0], [C(6, 12, 0)]); await go('folds out of the row', 'folds', [12, 0], [C(6, 3, 1)]); await go('folds onto the shelf', 'folds', [5, 0, [180, 9]], [C(6, 5, 0, [198, 9])]); }
      if (is('folderol')) { await go('shelf to the fight', 'folds', [5, 0, [198, 9]], [[6, 'piece', 'folderol', null, 10]]); await go('fight runs to sways', 'folderol', [10, 0.5], [C(6, 20)]); await go('fight sways to stares', 'folderol', [21, 0.5], [C(6, 30)]); await go('fight stares to runs', 'folderol', [30, 0.5], [C(6, 11)]); await go('the fight is over', 'folderol', [30, 0.5], [[6, 'piece', 'folds', null, 5]]); }
      if (is('stones')) { await go('stones flower 1', 'stones', [0, 0], [C(6, 1, 1)]); await go('stones spoon rises', 'stones', [1, 1], [C(6, 11, 1)]); await go('stones spoon forgets', 'stones', [11, 1], [C(6, 1, 0)]); await go('stones boat', 'stones', [2, 0], [C(6, 22, 1)]); await go('stones snail', 'stones', [4, 0], [C(6, 34, 1)]); await go('stones snail forgets', 'stones', [34, 1], [C(6, 4, 0)]); }
      if (is('paper')) { const all = ['1', '2', 'N', '3', 'H', '4', '5', 'R', 'K'], order = ['stare', 'sheep', 'folds', 'stones', 'hours', 'flats', 'toes', 'reef', 'legs']; for (const [i, id] of order.entries()) { if (!argv[2] || argv[2].split(',').includes(id)) { await go(`paper to ${id}`, 'paper', [0, 0, [0, 0], all.slice(0, i)], [[6, 'piece', id]]); await go(`${id} to paper`, id, [i ? 4 : 2, 0], [[6, 'piece', 'paper', all.slice(0, i)]]); } } for (const id of ['drowsy', 'dreams', 'spare']) { await go(`paper to ${id}`, 'paper', [0, 0, [0, 0], all.slice(0, 5)], [[6, 'piece', id]]); await go(`${id} to paper`, id, [id === 'drowsy' ? 7 : id === 'spare' ? 8 : 0, 0], [[6, 'piece', 'paper', all.slice(0, 5)]]); } }
    },
    async fx() {
      if (arg === 'paper' || arg === 'swell' || arg === 'dusk') { for (const [t, n0 = 0, count = 1, gap = 0] of arg === 'paper' ? PAPER : arg === 'swell' ? SWELL : LAMPLESS) { const r = await page.evaluate(([t, count, gap, n0, piece]) => render(6, (e, c) => { e.board(t, n0, 0.1); }, Array.from({ length: count - 1 }, (_, i) => [0.1 + gap * (i + 1), (e, now) => e.board(t, n0 + i + 1, now)]), piece), [t, count, gap, n0, arg]); show(`${t} ${n0}`, { rms: r.rms, peak: r.peak, loudest100ms: r.loudest100ms, bent: r.bent, jump: r.jump, fxVoices: r.fxVoices, centroid: r.centroid, bands: r.bands }); await save(`fx-${arg}-${t}-${n0}`); } return; }
      if (LANDS[arg]) { await run.lands(arg); return; }
      if (arg === 'noon') { for (const t of NOON) for (const id of t === 'cross' ? ['flats', 'far'] : t.startsWith('boss') ? ['vigil'] : t === 'win' ? ['reef', 'flats', 'vigil'] : ['reef']) { show(`${t} ${id}`, await page.evaluate(([t, id]) => render(6, e => { e.schedule(0.01, 0); e.setMood(id === 'far' ? 0.1 : 0, 0); if (t === 'cross') { if (id === 'flats') e.side = 1; } e.tell(t, 0.1); for (let k = 0; k < (t === 'open' ? 5 : 1); k++) e.effect(t, 0.1 + k * 0.3, 0, 2); }, [], id === 'far' ? 'flats' : id), [t, id])); await save(`fx-noon-${t}-${id}`); } return; }
      if (arg === 'hours') { for (const t of HOURS) { const row = ['kneel', 'rise', 'stomp'].includes(t); show(t + (row ? ' x6' : ''), await page.evaluate(([t, row]) => render(7, e => { e.setMood(1, 0); e.decks[0].out.gain.setValueAtTime(0, 0); e.schedule(6, 0); }, Array.from({ length: row ? 6 : 1 }, (_, i) => [0.5 + i * 0.49, (e, now) => { e.tell(t, now); e.effect(t, now + 0.005, i, 2, t === 'stomp' ? i + 1 : 0); }]), 'hours'), [t, row])); await save(`fx-hours-${t}`); } return; }
      if (arg === 'downs') { for (const [t, n, x] of [['inhale', 0, 140], ['inhale', 0, 160], ['exhale', 0, 140], ['thrown', 0.2], ['thrown', 0.6], ['thrown', 1], ['pegs'], ['stir'], ['jump'], ['land'], ['mote'], ['bloom'], ['stomp', 1], ['stomp', 2], ['stomp', 3]]) { show(`${t} ${n ?? ''} ${x ?? ''}`, await page.evaluate(([t, n, x]) => render(5, e => { e.setLand(0, 140, ...nearest(140), 0); e.effect(t, 0.1, 0, 1, n ?? 0, x); }, [], 'downs'), [t, n, x])); await save(`fx-downs-${t}-${n ?? ''}-${x ?? ''}`); } return; }
      if (OWN[arg]) { for (const [t, n, x, index] of OWN[arg]) { show(`${t} ${n ?? ''} ${x ?? ''}`, await page.evaluate(([id, t, n, x, times]) => render(t === 'sigh great' ? 15 : 5, (e, c) => { e.setSpot(0, 0, 0, 0); if (t.startsWith('sigh')) { let end; e.hold((k, at) => (end = G.sigh(k, at, 0.5, t === 'sigh great' ? 0 : -1, 12.6)), 0.1); if (n) c.suspend(n).then(() => { end(c.currentTime); c.resume(); }); return; } e.effect(t, 0.1, 0, 1, n ?? 0, x); }, Array.from({ length: (times ?? 1) - 1 }, (_, i) => [0.1 + (t === 'tread' ? 0.38 : 0.05) * (i + 1), (e, now) => e.effect(t, now, 0, 1, (n ?? 0) + i + 1, x)]), id), [arg, t, n, x, index])); await save(`fx-${arg}-${t}-${n ?? ''}-${x ?? ''}`.replace(/ /g, '-')); } return; }
      if (arg === 'hauler') { for (const [t, n, piece = 'tallow', heat = 0] of [['hoist', 0, 'hauler'], ['hoist', 1, 'hauler'], ['hoist', 2, 'hauler'], ['boss-wake', 0, 'hauler'], ['boss-aim'], ['boss-swoop'], ['boss-land'], ['boss-land', 0, 'tallow', 2], ['boss-hit', 1, 'tallow', 1], ['boss-hit', 2, 'tallow', 2], ['boss-hit', 3, 'tallow', 3], ['drip'], ['set'], ['hat'], ['boss-calm', 0, 'tallow', 3], ['win', 0, 'hauler']]) { show(`${t} ${n ?? ''}`, await page.evaluate(([t, n, piece, heat]) => render(7, e => { e.decks[0].heat = heat; e.effect(t, 0.1, 0, 1, n ?? 0); }, [], piece), [t, n, piece, heat])); await save(`fx-hauler-${t}-${n ?? ''}`); } return; }
      if (arg === 'board') {
        for (const [t, count, gap, n0 = 0] of [['step', 4, 0.17, 1], ['arrive', 1, 0], ['refuse', 1, 0], ['rope', 1, 0], ...[0, 1, 2, 3, 4, 5, 6, 7].map(n => ['flood', 1, 0, n]), ['square', 6, 0.12], ['cap', 1, 0], ['clack', 6, 0.267], ['lock', 1, 0], ['door', 1, 0], ['door', 1, 0, 1], ['sails', 3, 0.35], ['dawn', 1, 0]]) { show(`${t} ${n0}`, await page.evaluate(([t, count, gap, n0]) => render(5, (e, c) => { e.board(t, n0, 0.1); }, Array.from({ length: count - 1 }, (_, i) => [0.1 + gap * (i + 1), (e, now) => e.board(t, n0 + i + 1, now)]), 'map'), [t, count, gap, n0])); await save(`fx-board-${t}-${n0}`); } return; }
      for (const t of arg === 'old' ? OLD : arg === 'new' ? NEW : TYPES) { show(t, await page.evaluate(t => render(5, e => { e.tell(t, 0.1); e.effect(t, 0.1, 0); }, [], t.startsWith('boss') || t === 'dust' ? 'boss' : 'orchard'), t)); await save('fx-' + t); }
    },
    async switch() {
      // Live-style scheduling, half a second ahead every 0.1 s, with the switch asked for in the middle.
      const go = (label, first, acts, secs = 9, look = 3) => page.evaluate(async ([first, acts, secs, look]) => {
        const at = [], info = []; let k = 0;
        for (let t = 0.1; t < secs - 0.2; t += 0.1) at.push([t, (e, now) => { while (k < acts.length && acts[k][0] <= now + 0.001) { const [, what, v] = acts[k++]; if (what === 'piece') { e.setPiece(v, now); info.push([v, +(e.decks.at(-1).from - now).toFixed(2), e.decks.length]); } else if (what === 'mood') e.setMood(v, 0); else if (what === 'pause') e.setPaused(v, now); else { e.tell(what, now); e.effect(what, now + 0.005); } } e.schedule(now + 0.5, now); }]);
        const r = await render(secs, e => { e.setMood(0.7, 0); e.schedule(0.5, 0); }, at, first), d = last.getChannelData(0), rms = []; let j = [0, 0];
        for (let i = 1; i < d.length; i++) { const t = i / 48000, x = Math.abs(d[i] - d[i - 1]); if (t > 0.5) { const n = t > look && t < look + 2.2 ? 1 : 0; if (x > j[n]) j[n] = x; } }
        for (let t = look - 0.4; t < look + 3; t += 0.2) { let s = 0; for (let i = 0; i < 9600; i++) s += d[Math.floor(t * 48000) + i] ** 2; rms.push(Math.round(10 * Math.log10(s / 9600 + 1e-12))); }
        return { waits: info.length > 6 ? `${info.length} asks, most decks ${Math.max(...info.map(i => i[2]))}` : info.map(i => i.slice(0, 2).join(' ')).join(', '), rms: r.rms, peak: r.peak, voices: r.voices, gap: r.gap, jumpElsewhere: +j[0].toFixed(3), jumpAtSwitch: +j[1].toFixed(3), every200ms: rms.join(' ') };
      }, [first, acts, secs, look]).then(async r => { show(label, r); await save('switch-' + label.replace(/\W+/g, '-')); });
      const set = arg || 'pairs', P = (t, id) => [t, 'piece', id];
      if (set === 'pairs') for (const [a, b] of [['map', 'orchard'], ['map', 'glasshouse'], ['map', 'harbor'], ['map', 'nest'], ['map', 'downs'], ['downs', 'map'], ['map', 'sorting'], ['sorting', 'map'], ['map', 'fall'], ['fall', 'map'], ['orchard', 'map'], ['glasshouse', 'map'], ['harbor', 'map'], ['nest', 'map'], ['nest', 'boss'], ['boss', 'nest'], ['boss', 'map']]) await go(`${a}>${b}`, a, [P(3, b)], 6);
      else if (set === 'noon') for (const [a, b] of [['paper', 'hours'], ['hours', 'paper'], ['paper', 'reef'], ['paper', 'flats'], ['paper', 'legs'], ['reef', 'paper'], ['flats', 'paper'], ['legs', 'paper'], ['legs', 'vigil'], ['vigil', 'legs'], ['vigil', 'paper'], ['map', 'paper'], ['paper', 'map']]) await go(`${a}>${b}`, a, [P(3, b)], 6);
      else {
        await go('nest>boss wakes', 'nest', [[3, 'boss-wake'], P(3, 'boss')], 9);
        await go('boss calms', 'boss', [[1, 'boss-hit'], [2, 'boss-hit'], [5, 'boss-hit'], [5, 'boss-calm'], P(5, 'nest')], 27, 5);
        await go('there and back', 'map', [P(3, 'harbor'), P(3.1, 'map')]);
        await go('same id', 'nest', Array.from({ length: 40 }, (_, i) => P(1 + i * 0.1, 'nest')));
        await go('frantic', 'orchard', Array.from({ length: 60 }, (_, i) => P(1.5 + i * 0.1, ['map', 'boss', 'harbor', 'reef', 'vigil', 'flats', 'nonsense'][i % 7])));
        await go('paused', 'harbor', [[2, 'pause', true], P(3, 'map'), [6, 'pause', false]]);
        await go('replay after calm', 'boss', [[1, 'boss-hit'], [1, 'boss-calm'], P(1, 'nest'), [5, 'mood', 0]], 9, 5);
      }
    },
    async night() {
      // Level of the last 100 ms before and after each change, and the biggest single step near it.
      const go = (label, id, acts, secs, marks) => page.evaluate(async ([id, acts, secs, marks]) => {
        const at = []; let k = 0, life = 0, want = 0;
        for (let i = 1, t = 0.05; t < secs - 0.1; t = 0.05 * ++i) at.push([t, (e, now) => { while (k < acts.length && acts[k][0] <= now + 0.001) { const [, what, v] = acts[k++]; if (what === 'night') want = v; else { e.tell(what, now, v); e.effect(what, now + 0.005, v ?? 0, 2); } } life += (want - life) * (1 - Math.exp(-0.1)); e.setMood(life, 0); if (i % 2) e.schedule(now + 0.5, now); }]);
        const r = await render(secs, e => { e.setMood(0, 0); e.schedule(0.5, 0); }, at, id), d = last.getChannelData(0), sr = 48000, lev = t => { let s = 0; for (let i = 0; i < sr * 0.4; i++) s += d[Math.floor(t * sr) + i] ** 2; return Math.round(10 * Math.log10(s / sr / 0.4 + 1e-12)); }, out = {};
        for (const m of marks) out[m] = [-0.5, 0, 0.5, 1, 1.5, 2, 3].map(o => lev(m + o)).join(' '); return { rms: r.rms, peak: r.peak, jump: r.jump, gap: r.gap, voices: r.voices, ...out };
      }, [id, acts, secs, marks]).then(async r => { show(label, r); await save('night-' + label.replace(/\W+/g, '-')); });
      for (const id of ['reef', 'hours', 'flats', 'legs']) await go(`${id} in, out`, id, [[8, 'night', 1], [14, 'night', 0]], 20, [8, 14]);
      await go('flats crossings', 'flats', [[6, 'cross'], [6, 'night', 1], [9, 'cross'], [9, 'night', 0], [10.5, 'cross'], [10.5, 'night', 1], [12, 'cross'], [12, 'night', 0], [15, 'respawn']], 18, [6, 9]);
      await go('legs flowers', 'legs', [[5, 'bloom', 0], [5, 'night', 1], [6.2, 'night', 0], [14, 'fade', 0], [19, 'bloom', 1], [23, 'wake', 0], [28, 'wake', 1]], 42, [5, 19, 23]);
    },
    async run() {
      const run = JSON.parse(fs.readFileSync(path.join(__dirname, 'run-hours.json'))).inputs.flatMap(([a, n]) => Array(n).fill(a));
      const r = await page.evaluate(async run => {
        // The rules first, sixty pictures a second; then the sound of it, heard as the game would send it.
        G.useLevel(G.levels.findIndex(l => l.id === 'hours')); const s = G.create(), pools = G.level.blooms.map(b => ({ x: b.x, y: b.y + 1, r: 0 })), seen = []; let life = 0, prev = 0, rest = 0;
        const stops = G.level.roll.stops, frames = Math.round(run.length * G.DT * 60) + 300; let k = 0, acc = 0, dawn = 0;
        for (let f = 0; f < frames; f++) {
          const ev = []; acc += 1 / 60; while (acc >= G.DT) { acc -= G.DT; const a = run[k++] ?? 1; G.step(s, { x: a % 3 - 1, jump: Math.floor(a / 3) % 2 === 1, dash: a % 12 >= 6, duck: a >= 12 }); ev.push(...s.events.map(e => ({ ...e }))); }
          if (s.won) dawn = Math.min(1, dawn + 1 / 270); G.updatePools(pools, s, s.x, s.y, s.x, 1 / 60, dawn, acc / G.DT); life += (G.nightAt(s.x, s.y + 0.6) - life) * (1 - Math.exp(-2 / 60)); let leg = 0; while (leg < 3 && G.wheel.x > stops[leg + 1] - 0.5) leg++;
          seen.push({ ev, x: G.wheel.x, r: G.wheel.r, leg, life, dawn });
        }
        const secs = Math.min(100, frames / 60), at = []; for (let f = 3; f < secs * 60 - 6; f += 3) at.push([f / 60, (e, now) => { for (let j = f - 2; j <= f; j++) { const p = seen[j]; for (const v of p.ev) { e.tell(v.type, now, v.i); e.effect(v.type, now + 0.005, v.i ?? 0, 2, v.n); } e.setMood(p.life, p.dawn); e.setWheel(p.x, p.r, p.leg); } if (f % 6 === 0) e.schedule(now + 0.5, now); }]);
        const r = await render(secs, e => { e.setMood(0, 0); e.schedule(0.5, 0); }, at, 'hours'), d = last.getChannelData(0), every = []; for (let t = 0; t + 1 <= secs; t++) { let q = 0; for (let i = 0; i < 48000; i++) q += d[t * 48000 + i] ** 2; every.push(Math.round(10 * Math.log10(q / 48000 + 1e-12))); }
        const said = ['roll', 'rest', 'kneel', 'rise']; return { ...r, won: s.won, inNight: +(seen.filter(p => p.life > 0.5).length / seen.length).toFixed(2), everySecond: every.join(' '), events: seen.flatMap((p, f) => p.ev.filter(e => said.includes(e.type)).map(e => `${(f / 60).toFixed(1)} ${e.type}`)).join(', ') };
      }, run); show('run hours', r); await save('run-hours');
    },
    async breath() {
      // Without flowers nothing else plays below 130 Hz.
      for (const x of [14, 44, 77, 87, 141, 180]) show(`breath at ${x}`, await page.evaluate(async x => {
        const [hill] = nearest(x), start = 5.3, at = []; for (let k = 1; k < 236; k++) at.push([k / 10, (e, now) => { e.setLand(now + start, x, ...nearest(x), now); e.schedule(now + 0.5, now); }]);
        const r = await render(24, e => { e.setMood(0, 0); e.setLand(start, x, ...nearest(x), 0); e.schedule(0.5, 0); }, at, 'downs'), c = new OfflineAudioContext(1, 24 * 48000, 48000), src = c.createBufferSource(); src.buffer = last; let node = src; for (let k = 0; k < 3; k++) { const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 125; node.connect(f); node = f; } node.connect(c.destination); src.start(); const d = (await c.startRendering()).getChannelData(0), env = [], up = [];
        for (let t = 6; t < 23.5; t += 0.05) { let q = 0; const o = Math.floor((t - 0.05) * 48000); for (let i = 0; i < 4800; i++) q += d[o + i] ** 2; env.push(Math.sqrt(q / 4800)); up.push(t); }
        const corr = lag => { const b = up.map(t => G.hillRise(hill, t + start - lag)), mean = a => a.reduce((x, y) => x + y) / a.length, ma = mean(env), mb = mean(b); let s = 0, p = 0, q = 0; env.forEach((v, i) => { s += (v - ma) * (b[i] - mb); p += (v - ma) ** 2; q += (b[i] - mb) ** 2; }); return s / Math.sqrt(p * q); };
        let best = [0, -1]; for (let l = -2; l <= 2; l += 0.05) { const k = corr(l); if (k > best[1]) best = [l, k]; } return { likeness: +corr(0).toFixed(2), bestLag: +best[0].toFixed(2), atThatLag: +best[1].toFixed(2), rms: r.rms, loudBreath: Math.round(20 * Math.log10(Math.max(...env))), quietBreath: Math.round(20 * Math.log10(Math.min(...env))) };
      }, x));
    },
    async places() {
      const all = ['1', '2', 'A', '3', '4', 'B', 'N', 'C', '5', '6', 'K']; for (const [name, lit, spot] of [['nothing lit', [], 'start'], ['1', ['1'], 'X'], ...all.slice(1).map(p => ['only ' + p, [p], 'start']), ['first bank', all.slice(0, 7), 'Z'], ['all', all, 'K']]) {
        const r = await page.evaluate(([lit, spot]) => { const at = []; for (let k = 1; k < 460; k++) at.push([k / 10, (e, now) => e.schedule(now + 0.5, now)]); return render(46, e => { e.setPlaces(lit, spot); e.schedule(0.5, 0); }, at, 'map'); }, [lit, spot]); show(name, { rms: r.rms, peak: r.peak, voices: r.voices, loudest100ms: r.loudest100ms, bent: r.bent, jump: r.jump, side: r.side, bands: r.bands }); await save('map-' + name.replace(/ /g, '-')); }
    },
    async ride() {
      const run = JSON.parse(fs.readFileSync(path.join(__dirname, 'run-downs.json'))).inputs.flatMap(([a, n]) => Array(n).fill(a));
      for (const mode of arg ? [arg] : ['run', 'pause', 'again', 'slow', 'late']) { const r = await page.evaluate(async ([run, mode]) => {
        // The rules first, sixty pictures a second, with the game's own hit-stops; then the sound of it.
        G.useLevel(G.levels.findIndex(l => l.id === 'downs')); let s = G.create(), k = 0, acc = 0, freeze = 0, dawn = 0, T = 0; const seen = [], frames = Math.round(run.length * G.DT * 60) + 240;
        for (let f = 0; f < frames * (mode === 'slow' ? 1.4 : 1) + (mode === 'pause' ? 198 : 0); f++) {
          const ev = [], at = f / 60, still = mode === 'pause' && at > 9 && at < 12.3 || mode === 'late' && at < 2.6; if (mode === 'again' && f === 822) { s = G.create(); k = 0; acc = 0; dawn = 0; }
          if (still) { seen.push({ ev, still: true }); continue; }
          if (freeze > 0) freeze -= 1 / 60; else { acc += (mode === 'slow' ? 0.7 : 1) / 60; while (acc >= G.DT) { acc -= G.DT; const a = run[k++] ?? 1; G.step(s, { x: a % 3 - 1, jump: Math.floor(a / 3) % 2 === 1, dash: a % 12 >= 6, duck: a >= 12 }); for (const e of s.events) { ev.push({ ...e }); if (e.type === 'stomp' || e.type === 'burst') freeze = 0.05; if (e.type === 'hurt') freeze = 0.07; } } }
          if (s.won) dawn = Math.min(1, dawn + 1 / 270); seen.push({ ev, t: s.t + acc, x: s.x, p: s.blooms.filter(Boolean).length / s.blooms.length, dawn });
        }
        if (mode === 'stroll') { seen.length = 0; for (let f = 0; f < 75 * 60; f++) { const x = Math.min(225, f / 60 * 3.2); seen.push({ ev: [], t: f / 60, x, p: G.level.blooms.filter(b => b.x < x).length / 17, dawn: x < 225 ? 0 : Math.min(1, (f / 60 - 70.4) / 4.5) }); } }
        const secs = Math.min(100, seen.length / 60), at = [], slips = [], swells = [], tele = G.level.solids; let decks = 0;
        for (let f = 3; f < secs * 60 - 6; f += 3) at.push([f / 60, (e, now) => { for (let j = f - 2; j <= f; j++) { const p = seen[j]; if (p.still) continue; for (const v of p.ev) { e.tell(v.type, now, v.i); e.effect(v.type, now + 0.005, v.i ?? 0, 1, v.n, v.x); } e.setMood(p.p, p.dawn); if (j === f) e.setLand(p.t, p.x, ...nearest(p.x), now); } if (f % 6 === 0) e.schedule(now + 0.5, now); decks = Math.max(decks, e.decks.length);
          // How far a strong beat is from a whole second of the hills, and the breath from its hill, as heard now.
          const p = seen[f], d = e.decks.at(-1); if (!p.still && !d.hold && now > d.from) { const beat = d.next - e.land.zero - d.step / 6; slips.push([now, beat - 12 * Math.round(beat / 12)]); if (e.sigh && e.sigh.until > now) swells.push(tele.indexOf(e.sigh.hill)); } }]);
        const r = await render(secs, e => { if (mode === 'late') e.decks[0].hold = true; e.setMood(0, 0); e.schedule(0.5, 0); }, at, 'downs'), d = last.getChannelData(0), every = []; for (let t = 0; t + 1 <= secs; t++) { let q = 0; for (let i = 0; i < 48000; i++) q += d[t * 48000 + i] ** 2; every.push(Math.round(10 * Math.log10(q / 48000 + 1e-12))); }
        const abs = slips.map(x => Math.abs(x[1])).sort((a, b) => a - b), count = {}; seen.forEach(p => p.ev.forEach(e => { count[e.type] = (count[e.type] ?? 0) + 1; }));
        return { ...r, won: s.won, decks, slipMedianMs: Math.round(abs[abs.length >> 1] * 1000), slip95Ms: Math.round(abs[Math.floor(abs.length * 0.95)] * 1000), slipMostMs: Math.round(abs.at(-1) * 1000), secondsOver60ms: +(abs.filter(x => x > 0.06).length / 20).toFixed(1), hillsHeard: [...new Set(swells)].join(' '), everySecond: every.join(' '), where: Array.from({ length: Math.floor(secs) }, (_, t) => Math.round(seen[t * 60].x ?? 0)).join(' '), events: count };
      }, [run, mode]); show('ride ' + mode, r); await save('ride-' + mode); }
    },
    async play() {
      const id = arg, run = JSON.parse(fs.readFileSync(path.join(__dirname, `run-${id}.json`))).inputs.flatMap(([a, n]) => Array(n).fill(a));
      for (const mode of argv[2] ? argv[2].split(',') : ['run', 'music']) { const r = await page.evaluate(async ([id, run, mode]) => {
        G.useLevel(G.levels.findIndex(l => l.id === id)); let s = G.create(), k = 0, acc = 0, freeze = 0, dawn = 0; const L = G.level, seen = [], stroll = mode === 'stroll', many = stroll ? 3 : mode === 'slow' ? 1.4 : 1, frames = Math.round((run.length * G.DT * 60 + 240) * many + (mode === 'pause' ? 198 : 0)), ear = G.EARS[id](), said = []; let ears = null;
        for (let f = 0; f < frames; f++) {
          const ev = [], at = f / 60, still = mode === 'pause' && at > 9 && at < 12.3 || mode === 'late' && at < 2.6; if (mode === 'again' && f === 822) { s = G.create(); k = 0; acc = 0; dawn = 0; }
          if (still) { seen.push({ still: true }); continue; }
          if (freeze > 0) freeze -= 1 / 60; else { acc += (stroll ? 1 / 3 : mode === 'slow' ? 0.7 : 1) / 60; while (acc >= G.DT) { acc -= G.DT; const a = run[k++] ?? 1; G.step(s, { x: a % 3 - 1, jump: Math.floor(a / 3) % 2 === 1, dash: a % 12 >= 6, duck: a >= 12 }); for (const e of s.events) { ev.push([...G.soundOf(e), e]); if (['stomp', 'burst', 'topple'].includes(e.type)) freeze = 0.05; if (e.type === 'hurt') freeze = 0.07; } } }
          if (s.won) dawn = Math.min(1, dawn + 1 / 270); const calls = []; ear(s, s.t + acc, s.x, s.y, { sound: (kind, n, x) => calls.push([kind, n, x]), hold: make => calls.push([make]), cue: n => calls.push(['@cue', n]) });
          seen.push({ ev, calls, t: stroll ? at : s.t + acc, x: s.x, y: s.y, p: s.blooms.filter(Boolean).length / s.blooms.length, dawn }); for (const c of [...ev, ...calls]) said.push([at, typeof c[0] === 'string' ? c[0] : c[0] ? 'sigh' : 'let go']);
        }
        const secs = Math.min(100, seen.length / 60), at = [], slips = [], mute = mode === 'music' || stroll; let decks = 0;
        for (let f = 3; f < secs * 60 - 6; f += 3) at.push([f / 60, (e, now) => { for (let j = f - 2; j <= f; j++) { const p = seen[j]; if (p.still) continue; for (const [kind, n, v] of p.ev) { e.tell(v.type, now, v.i); if (!mute) e.effect(kind, now + 0.005, v.i ?? 0, L.world, n, v.x); } e.setMood(p.p, p.dawn); if (j === f) e.setSpot(p.t, p.x, p.y, now); if (!mute) for (const c of p.calls) { if (c[0] === '@cue') e.setCue(c[1]); else if (typeof c[0] === 'string') e.effect(c[0], now + 0.005, 0, L.world, c[1], c[2]); else e.hold(c[0], now + 0.005); } } if (f % 6 === 0) e.schedule(now + 0.5, now); decks = Math.max(decks, e.decks.length);
          const p = seen[f], d = e.decks.at(-1); if (L.id === 'fall' && !p.still && !d.hold && now > d.from) { const b = d.next - e.land.zero - d.step * d.score.step; slips.push(Math.abs(b - 7 * Math.round(b / 7))); } }]);
        const r = await render(secs, e => { if (mode === 'late') e.decks[0].hold = true; e.setMood(0, 0); e.schedule(0.5, 0); }, at, id), d = last.getChannelData(0), every = []; for (let t = 0; t + 1 <= secs; t++) { let q = 0; for (let i = 0; i < 48000; i++) q += d[t * 48000 + i] ** 2; every.push(Math.round(10 * Math.log10(q / 48000 + 1e-12))); }
        slips.sort((a, b) => a - b); const count = {}; for (const [, w] of said) count[w] = (count[w] ?? 0) + 1; const ms = q => Math.round(1000 * (slips[Math.min(slips.length - 1, Math.floor(slips.length * q))] ?? 0));
        return { ...r, won: s.won, decks, slipMedianMs: ms(0.5), slip95Ms: ms(0.95), slipMostMs: ms(1), everySecond: every.join(' '), where: Array.from({ length: Math.floor(secs) }, (_, t) => seen[t * 60].still ? '-' : `${Math.round(seen[t * 60].x)}/${Math.round(seen[t * 60].y)}`).join(' '), events: count, own: said.filter(w => ['setoff', 'touch', 'creak', 'cock', 'spring', 'topple', 'upright', 'great'].includes(w[1])).map(w => `${w[0].toFixed(1)} ${w[1]}`).join(', ') };
      }, [id, run, mode]); show(`play ${id} ${mode}`, r); await save(`play-${id}-${mode}`); }
    },
    async voyage() {
      const run = JSON.parse(fs.readFileSync(path.join(__dirname, 'run-hauler.json'))).inputs.flatMap(([a, n]) => Array(n).fill(a));
      for (const mode of arg ? [arg] : ['run', 'pause', 'slow', 'late', 'fall', 'skip', 'again']) { const r = await page.evaluate(async ([run, mode]) => {
        // The rules first, sixty pictures a second, with the game's own hit-stops; then the sound of it, called as main.ts calls it.
        G.useLevel(G.levels.findIndex(l => l.id === 'hauler')); let s = G.create(), k = 0, acc = 0, freeze = 0, dawn = 0, scene = -1, after = 0, fell = mode !== 'fall', wait = 0; const seen = [], pace = mode === 'slow' ? 0.7 : 1, END = mode === 'skip' ? 4 : 16.5;
        const up = () => [0, 1, 2].filter(i => s.blooms[i]).length, stillAt = t => mode === 'pause' && (t > 9 && t < 12.3 || t > 36 && t < 36.6) || mode === 'late' && t < 2.6;
        for (let f = 0; f < 100 * 60 && after < 9 * 60; f++) {
          if (mode === 'restart' && f === 740) { s = G.create(); k = acc = 0; }
          const ev = [], calls = []; if (stillAt(f / 60)) { seen.push({ ev, calls, still: true }); continue; }
          if (freeze > 0) freeze -= pace / 60; else { acc += pace / 60; while (acc >= G.DT) { acc -= G.DT; const a = run[k++] ?? 1; G.step(s, { x: a % 3 - 1, jump: Math.floor(a / 3) % 2 === 1, dash: a % 12 >= 6, duck: a >= 12 }); for (const e of s.events) { ev.push({ ...e }); if (e.type === 'stomp' || e.type === 'burst') freeze = 0.05; if (e.type === 'hurt') freeze = 0.07; if (e.type === 'boss-hit') freeze = 0.14; if (e.type === 'boss-wake') calls.push('tallow'); if (e.type === 'boss-calm') calls.push('hauler'); } } }
          if (!fell && s.tallow.hp === 2 && s.tallow.mode === 'aim') { fell = true; // three hearts lost: back to the post, and he sleeps again
            const back = { t: s.t, blooms: s.blooms.slice(), woke: s.woke.slice() }; ev.push({ type: 'hurt', x: s.x }, { type: 'respawn', x: 187 }); calls.push('hauler'); s = G.create(); k = 0; while (!s.blooms[8] || s.post < 2) { const a = run[k++]; G.step(s, { x: a % 3 - 1, jump: Math.floor(a / 3) % 2 === 1, dash: a % 12 >= 6, duck: a >= 12 }); } s.t = back.t; }
          if (s.won) dawn = Math.min(1, dawn + 1 / 270); const p = { ev, calls, t: s.t + acc, x: s.x, sails: up(), lit: 3 - s.tallow.hp, p: s.blooms.filter(Boolean).length / 9, dawn };
          if (s.won && scene < END) { wait += 1 / 60; if (wait > 5.2) { p.scene = scene < 0 ? 0 : scene + 1 / 60; scene = p.scene; if (scene >= END) p.scene = -1; } } else if (s.won && ++after === 180) { if (mode === 'again') { s = G.create(); k = 0; dawn = 0; wait = 0; scene = 99; s.won = false; for (let i = 0; i < 1; i++); p.again = true; p.t = 0; p.sails = p.lit = p.p = p.dawn = 0; after = 180; } else calls.push('map'); }
          if (mode === 'again' && scene === 99) after++; seen.push(p);
        }
        const secs = Math.min(100, Math.floor(seen.length / 60)), at = [], bars = new Set(), said = [], slips = []; let decks = 0;
        for (let f = 3; f < secs * 60 - 6; f += 3) at.push([f / 60, (e, now) => {
          for (let j = f - 2; j <= f; j++) { const p = seen[j]; if (p.still) continue; for (const v of p.ev) { e.tell(v.type, now, v.i); e.effect(v.type, now + 0.005, v.i ?? 0, 1, v.type === 'hoist' ? G.level.solids[v.i].lamp : v.type === 'boss-hit' ? v.i : v.n, v.x); if (/^(boss|hoist|hat|win|respawn)/.test(v.type)) said.push([now, v.type]); } for (const c of p.calls) e.setPiece(c, now); if (p.again) e.setPiece('hauler', now); if (p.scene !== undefined) { if (p.scene === 0) said.push([now, 'scene']); if (p.scene < 0) said.push([now, 'over']); e.setScene(p.scene, now); } e.setMood(p.p, p.dawn); if (j === f) e.setShip(p.t, p.x, p.sails, p.lit, now); }
          if (f % 6 === 0) e.schedule(now + 0.5, now); decks = Math.max(decks, e.decks.length); const d = e.decks.at(-1), p = seen[f]; if (d.bar >= 0) bars.add(d.name + ' ' + d.barAt.toFixed(3) + ' ' + d.bar);
          if (!p.still && d.name === 'hauler' && !d.hold && now > d.from) { const b = d.next - e.land.zero - d.step / 6; slips.push(Math.abs(b - 4 * Math.round(b / 4))); } }]);
        const r = await render(secs, e => { if (mode === 'late') e.decks[0].hold = true; e.setMood(0, 0); e.schedule(0.5, 0); }, at, 'hauler'), d = last.getChannelData(0), every = []; for (let t = 0; t + 1 <= secs; t++) { let q = 0; for (let i = 0; i < 48000; i++) q += d[t * 48000 + i] ** 2; every.push(Math.round(10 * Math.log10(q / 48000 + 1e-12))); }
        slips.sort((a, b) => a - b); const list = [...bars].map(b => b.split(' ')), ones = list.filter(b => b[0] === 'tallow').map(b => +b[1]), scene0 = said.find(x => x[1] === 'scene')?.[0], hatsAt = list.filter(b => b[0] === 'hats');
        return { ...r, won: s.won, decks, gustSlipMs: [0.5, 0.95, 1].map(q => Math.round(slips[Math.min(slips.length - 1, Math.floor(slips.length * q))] * 1000)).join('/'), slamsOffMs: said.filter(x => x[1] === 'boss-land').map(x => Math.round(1000 * Math.min(...ones.map(o => Math.abs(o - x[0]))))).join(' '),
          firstChime: scene0 && hatsAt.filter(b => b[2] === '2').map(b => `${(b[1] - scene0).toFixed(2)} s into the scene`).join(), pieces: list.filter((b, i) => !i || list[i - 1][0] !== b[0]).map(b => `${b[0]} ${(+b[1]).toFixed(2)}`).join(', '), everySecond: every.join(' '), events: said.map(x => x[0].toFixed(1) + ' ' + x[1]).join(', ') };
      }, [run, mode]); show('voyage ' + mode, r); await save('voyage-' + mode); }
    },
    async fight() {
      const beats = [], r = await page.evaluate(async () => {
        const acts = [[3, 'boss-wake'], [3, 'vigil'], [6, 'boss-aim'], [6.8, 'boss-swoop'], [9, 'fade'], [12, 'boss-land'], [14, 'boss-hit'], [14, 'fade'], [20, 'boss-land'], [22, 'boss-hit'], [30, 'boss-land'], [32, 'boss-hit'], [32, 'boss-calm'], [32, 'legs'], [46, 'win']], at = [], info = []; let k = 0;
        const beat = (e, now) => { const d = e.decks.at(-1); info.push([+now.toFixed(1), d.name, Math.round(20 / d.len), d.bar]); };
        for (let i = 1, t = 0.1; t < 59.8; t = 0.1 * ++i) at.push([t, (e, now) => { while (k < acts.length && acts[k][0] <= now + 0.001) { const what = acts[k++][1]; if (what === 'vigil' || what === 'legs') e.setPiece(what, now); else { e.tell(what, now); e.effect(what, now + 0.005, 0, 2); } } e.setMood(0.5, now > 46 ? Math.min(1, (now - 46) / 4) : 0); e.schedule(now + 0.5, now); if (i % 20 === 0) beat(e, now); }]);
        const r = await render(60, e => { e.setMood(0.5, 0); e.schedule(0.5, 0); }, at, 'legs'), d = last.getChannelData(0), every = []; for (let t = 0; t < 60; t++) { let s = 0; for (let i = 0; i < 48000; i++) s += d[t * 48000 + i] ** 2; every.push(Math.round(10 * Math.log10(s / 48000 + 1e-12))); }
        return { ...r, everySecond: every.join(' '), info: info.map(i => i.join(' ')).join(', ') };
      }); show('fight', r); await save('fight');
    },
    async same2() { await run.same(true); },
    async same(second = false) {
      await page.addScriptTag({ content: bundle(path.resolve(arg), `export * from './audio-engine'; export * from './audio-pieces'; export * from './audio-noon';`, 'O') });
      // Some effects remember their last turn, so both copies start afresh for each render.
      const copies = { G: js, O: bundle(path.resolve(arg), `export * from './audio-engine'; export * from './audio-pieces'; export * from './audio-noon';`, 'O') };
      const r = await page.evaluate(async ([types, moods, only, second, copies]) => {
        const fresh = name => { (0, eval)(copies[name]); return window[name]; };
        const seed = () => { let a = 1; Math.random = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
        const play = async (lib, id, p, d, fx) => {
          seed(); const c = new OfflineAudioContext(2, 48000 * 14, 48000), e = new lib.Engine(c, c.destination, id); e.fade(1, 0, 0.005); e.setMood(p, d); e.schedule(0.5, 0); let k = 0;
          for (let i = 1; i < 139; i++) c.suspend(i / 10).then(() => { const now = c.currentTime; if (fx && i % 4 === 0) { const t = types[k++ % types.length]; e.tell(t, now); second ? e.effect(t, now + 0.005, k, 2, k % 4) : e.effect(t, now + 0.005, k); } if (i === 100) e.setPiece(id === 'map' ? 'orchard' : 'map', now); e.schedule(now + 0.5, now); c.resume(); });
          const b = await c.startRendering(); return [b.getChannelData(0), b.getChannelData(1)];
        };
        const out = {}; for (const id of Object.keys(second ? O.NOON : O.SCORES)) if (id !== 'hush' && (!only || only.split(',').includes(id))) for (const [n, p, d] of moods) for (const fx of n === 'mid' ? [false, true] : [false]) { const a = await play(fresh('O'), id, p, d, fx), far = b => { let most = 0; for (const ch of [0, 1]) for (let i = 0; i < a[ch].length; i++) most = Math.max(most, Math.abs(a[ch][i] - b[ch][i])); return most.toExponential(1); }; out[`${id} ${n}${fx ? ' with effects' : ''}`] = [far(await play(fresh('G'), id, p, d, fx)), far(await play(fresh('O'), id, p, d, fx))]; } return out;
      }, [second ? [...OLD, ...NOON, 'stir'] : TYPES, MOODS, argv[2], second, copies]); console.log('largest difference of any sample, [new, old again]:', JSON.stringify(r));
    },
    async busy() {
      for (const id of arg ? [arg] : ['glasshouse', 'harbor', 'nest', 'boss', 'hours', 'flats', 'vigil']) { show(`busy ${id}`, await page.evaluate(([T, id]) => { const at = []; let k = 0; for (let t = 0.1; t < 10; t += 0.1) at.push([t, (e, now) => { e.schedule(now + 0.5, now); if (id === 'boss' && k === 20) { e.tell('boss-hit', now); e.tell('boss-hit', now); } e.effect(T[(k++ * 7) % T.length], now + 0.005, k, G.NOON[id] ? 2 : 1); }]); return render(10, e => { e.setMood(1, 1); e.schedule(0.5, 0); }, at, id); }, [id === 'hours' ? [...OLD, ...HOURS] : STATES[id] ? [...OLD, ...NOON] : TYPES, id])); await save('busy-' + id); }
      show('stall 3 s', await page.evaluate(() => render(12, e => { e.setMood(0.6, 0); e.schedule(3, 0); }, [[6, (e, now) => e.schedule(12, now)]], 'nest')));
      show('stall, then switch', await page.evaluate(() => render(9, e => { e.setMood(0.6, 0); e.schedule(2, 0); }, [[4, (e, now) => { e.setPiece('harbor', now); e.schedule(9, now); }]], 'map')));
    },
    async live() {
      // The real createAudio on a live context, timing every task it runs.
      console.log('live:', JSON.stringify(await page.evaluate(async ([T, noon]) => {
        const wait = ms => new Promise(r => setTimeout(r, ms)), made = [], Real = window.AudioContext, out = {}, slow = [], say = (n, f) => { const t = performance.now(); f(); const ms = performance.now() - t; (out.ms ??= {})[n] = Math.max(out.ms[n] ?? 0, +ms.toFixed(1)); };
        const rST = window.setTimeout, rSI = window.setInterval, timed = f => () => { const t = performance.now(); f(); slow.push(performance.now() - t); };
        window.AudioContext = class extends Real { constructor(o) { super(o); made.push(this); } };
        const a = G.createAudio(); a.setPiece('map'); a.setMood(0.5, 0); a.setPaused(true); a.setPaused(false); a.muted = true; a.muted = false; T.forEach(type => a.onEvent({ type, x: 0, y: 0 })); a.setHills(1, 0); a.hear(G.create(), 0, 0, 0); a.setPlaces([], ''); a.board('step', 0); out.beforeStart = made.length;
        window.setTimeout = (f, ms) => rST(timed(f), ms); window.setInterval = (f, ms) => rSI(timed(f), ms);
        { const w = new Real(); await w.resume(); say('bare context', () => new Real().close()); await w.close(); }
        say('start', () => a.start()); a.start(); out.contexts = made.length; await wait(1500); out.state = made[0].state; out.tasks = slow.length;
        for (const id of ['glasshouse', 'glasshouse', 'map', 'harbor', 'nest', 'boss', 'paper', 'reef', 'hours', 'flats', 'legs', 'vigil', 'downs', 'nonsense', 'map']) { say('setPiece ' + id, () => a.setPiece(id)); await wait(1200); }
        a.setPlaces(['1', '2', '3', 'N'], 'X'); for (const kind of ['step', 'arrive', 'refuse', 'rope', 'flood', 'square', 'cap', 'clack', 'lock', 'door', 'sails', 'dawn']) { say('board', () => a.board(kind, 1)); await wait(60); }
        G.useLevel(G.levels.findIndex(l => l.id === 'downs')); a.setPiece('downs'); a.setMood(0.5, 0); { const t0 = performance.now(); for (let k = 0; k < 90; k++) { say('hills', () => a.setHills((performance.now() - t0) / 1000, 40 + k)); if (k % 8 === 0) say('downs effect', () => a.onEvent({ type: ['inhale', 'exhale', 'jump', 'thrown', 'land', 'stir', 'stomp'][k / 8 % 7], x: 42, y: 6.2, i: 1, n: 1 })); await wait(16); } } for (const id of ['sorting', 'fall']) { G.useLevel(G.levels.findIndex(l => l.id === id)); a.setPiece(id); const s = G.create(), t0 = performance.now(); say('first ' + id, () => a.hear(s, 0, 0, 24)); for (let k = 0; k < 120; k++) { const t = (performance.now() - t0) / 1000; if (id === 'sorting') s.enemies[0].x += 0.02; else { s.ride = k % 20 < 12 ? 15 : -1; s.grounded = s.ride >= 0; if (k === 60) s.sunk[G.level.solids.findIndex(o => o.sways)] = 0.1; } say('hear ' + id, () => a.hear(s, t, 20 + k / 8, 24)); if (k % 10 === 0) say(id + ' effect', () => a.onEvent({ type: (id === 'sorting' ? ['burst', 'spring', 'topple', 'upright', 'stir', 'bloom'] : ['land', 'jump', 'mote', 'land', 'bloom', 'dash'])[k / 10 % 6], x: 30, y: 26, i: 0 })); await wait(16); } a.setPaused(true); await wait(50); a.setPaused(false); } G.useLevel(0); a.setPiece('nest'); await wait(900);
        G.useLevel(G.levels.findIndex(l => l.id === 'downs')); a.setPiece('downs'); a.setMood(0.5, 0); { const t0 = performance.now(); for (let k = 0; k < 90; k++) { say('hills', () => a.setHills((performance.now() - t0) / 1000, 40 + k)); if (k % 8 === 0) say('downs effect', () => a.onEvent({ type: ['inhale', 'exhale', 'jump', 'thrown', 'land', 'stir', 'stomp'][k / 8 % 7], x: 42, y: 6.2, i: 1, n: 1 })); await wait(16); } } G.useLevel(G.levels.findIndex(l => l.id === 'hauler')); a.setPiece('hauler'); { const s = G.create(), t0 = performance.now(), go = async (n, f) => { for (let k = 0; k < n; k++) { say('ship', () => a.setShip(s, (performance.now() - t0) / 1000, 40 + k / 10)); f?.(k); await wait(16); } }; await go(60); s.blooms[0] = true; say('hoist', () => a.onEvent({ type: 'hoist', x: 15, y: 0, i: 3 })); await go(70);
          say('ship effect', () => a.onEvent({ type: 'boss-wake', x: 204, y: 2 })); a.setPiece('tallow'); await go(70); for (const [type, i] of [['boss-aim'], ['boss-swoop'], ['boss-land'], ['boss-hit', 1], ['drip', 0], ['set', 0], ['hat'], ['boss-aim'], ['boss-hit', 2], ['boss-hit', 3], ['boss-calm']]) { say('ship effect', () => a.onEvent({ type, x: 204, y: 2, i })); await go(20); } a.setPiece('hauler'); say('ship effect', () => a.onEvent({ type: 'win', x: 202, y: 2 })); await go(40); say('scene', () => a.setScene(0)); const t1 = performance.now(); for (let k = 0; k < 120; k++) { say('scene', () => a.setScene((performance.now() - t1) / 1000)); await wait(16); } a.setScene(-1); a.setPiece('map'); }
        G.useLevel(0); a.setPiece('nest'); await wait(900);
        for (const type of T) { say('effect', () => a.onEvent({ type, x: 0, y: 0, i: 1 })); await wait(60); }
        G.useLevel(G.levels.findIndex(l => l.id === 'hours')); a.setPiece('hours'); a.setMood(0.5, 0); await wait(1200); for (const type of ['roll', 'kneel', 'rise', 'rest']) { say('hours effect', () => a.onEvent({ type, x: 0, y: 0, i: 1 })); await wait(60); }
        G.useLevel(G.levels.findIndex(l => l.id === 'flats')); a.setPiece('flats'); await wait(1200); for (const type of noon) { say('world 2 effect', () => a.onEvent({ type, x: 0, y: 0, i: type === 'cross' ? undefined : 1 })); await wait(60); } G.useLevel(0);
        out.longestTimerTask = +Math.max(...slow).toFixed(1); out.over15ms = slow.filter(x => x > 15).length; out.tasks = slow.length;
        a.muted = true; out.muted = a.muted; await wait(200); a.muted = false; a.setPaused(true); a.setPiece('harbor'); a.setPaused(false);
        let hid = true; Object.defineProperty(document, 'hidden', { get: () => hid, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); await wait(400); out.whenHidden = made[0].state; const f = made[0].currentTime; await wait(300); out.clockFrozen = made[0].currentTime === f;
        a.setPiece('map'); hid = false; document.dispatchEvent(new Event('visibilitychange')); await wait(400); out.whenBack = made[0].state; await made[0].close(); await wait(200);
        window.AudioContext = undefined; const b = G.createAudio(); b.start(); b.setPiece('nest'); T.forEach(type => b.onEvent({ type, x: 0, y: 0 })); b.muted = true; out.missingApi = 'ok';
        window.AudioContext = class { constructor() { throw new Error('refused'); } }; const c = G.createAudio(); c.start(); c.start(); c.setPiece('boss'); c.onEvent({ type: 'win', x: 0, y: 0 }); out.throwingApi = 'ok'; window.AudioContext = Real; return out;
      }, [TYPES, NOON]), null, 1));
    },
  };
  if (!run[cmd]) throw new Error('unknown command ' + cmd);
  await run[cmd]();
  console.log('page errors:', errors.length ? errors : 'none'); await browser.close();
})().catch(e => { console.error(e); process.exit(1); });

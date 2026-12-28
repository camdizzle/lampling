// Pictures of a level of World 3: node tools/night.cjs <port> <level> <out> [WxH] "x,y[,sea][;flower,flower]" ... The sea is put at that height at once; the flowers named are awake.
// A series instead: "x,y,from>to[;flowers]/frames": the sea goes from one height to the other as it does in play, and one picture is taken every so often.
const { chromium } = require('playwright');
(async () => { const [port, id, out, ...rest] = process.argv.slice(2), size = /^\d+x\d+$/.test(rest[0]) ? rest.shift().split('x').map(Number) : [1280, 720];
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage({ viewport: { width: size[0], height: size[1] }, hasTouch: size[0] < 1000 });
  p.on('console', m => ['error', 'warning'].includes(m.type()) && !/ReadPix|parallel|GPU stall/.test(m.text()) && console.log(m.type(), m.text().slice(0, 2500))); p.on('pageerror', e => console.log('PAGEERROR', e.stack));
  await p.goto(`http://localhost:${port}/index.html${process.env.Q ?? ''}#manual-${id}`); await p.waitForFunction(() => window.game, null, { timeout: 120000 }); await p.evaluate(() => { game.start(); });
  for (const [n, v] of rest.entries()) {
    const [head, many] = v.split('/'), [place, fl = ''] = head.split(';'), [x, y, sea] = place.split(','), [from, to] = (sea ?? '').split('>').map(q => (q === '' || q === undefined ? null : +q));
    const r = await p.evaluate(({ x, y, from, to, fl }) => { const s = game.s, R = game.stage, t = s.noon?.tide; Object.assign(s, { x, y, vx: 0, vy: 0, grounded: true }); fl.forEach(i => { s.glow[i] = 9; s.woke[i] = 5; s.blooms[i] = true; }); if (t && from !== null) { t.h = t.to = from; t.v = 0; }
      R.render = () => {}; R.snap(x, y); game.advance(1 / 120 + 1e-9, { x: 0, jump: false, dash: false }); if (t && from !== null) { t.h = t.to = from; t.v = 0; } for (let i = 0; i < 160; i++) game.draw(1 / 30); if (t && to !== undefined && to !== null) t.to = to; delete R.render; const a = performance.now(); game.draw(1 / 30); R.renderer.getContext().finish(); return { ...R.renderer.info.render, ms: Math.round(performance.now() - a), z: +R.camera.position.z.toFixed(1), y: +s.y.toFixed(1) }; }, { x: +x, y: +y, from, to, fl: fl ? fl.split(',').map(Number) : [] });
    if (!many) await p.screenshot({ path: `${out}-${n}.png`, timeout: 60000 });
    else for (let k = 0; k < +many; k++) { await p.screenshot({ path: `${out}-${n}-${String(k).padStart(2, '0')}.png`, timeout: 60000 }); await p.evaluate(step => { const R = game.stage; R.render = () => {}; for (let i = 0; i < step; i++) { game.advance(1 / 60 + 1e-9, { x: 0, jump: false, dash: false }); if (i === step - 1) delete R.render; game.draw(1 / 60); } }, +(process.env.STEP ?? 12)); }
    console.log(v, JSON.stringify(r)); }
  await b.close(); })();

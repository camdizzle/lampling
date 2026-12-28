// Pictures of The Rattling Market in play: node tools/market.cjs <port> <out> [WxH] "x,y[;flowers][;secs:keys,secs:keys...]" ... Keys: l r j d, `-` for none, `*` a picture after this one as well. The cost of the whole frame, shadows and all, is printed with it.
const { chromium } = require('playwright');
(async () => { const [port, out, ...rest] = process.argv.slice(2), size = /^\d+x\d+$/.test(rest[0]) ? rest.shift().split('x').map(Number) : [1280, 720];
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage({ viewport: { width: size[0], height: size[1] }, hasTouch: size[0] < 1000 });
  p.on('console', m => ['error', 'warning'].includes(m.type()) && !/ReadPix|parallel|GPU stall/.test(m.text()) && console.log(m.type(), m.text().slice(0, 2500))); p.on('pageerror', e => console.log('PAGEERROR', e.stack));
  await p.goto(`http://localhost:${port}/index.html${process.env.Q ?? ''}#manual-market`); await p.waitForFunction(() => window.game, null, { timeout: 120000 }); await p.evaluate(() => { game.start(); });
  for (const [n, v] of rest.entries()) {
    const [place, fl = '', play = ''] = v.split(';'), [x, y] = place.split(',').map(Number);
    await p.evaluate(({ x, y, fl }) => { const s = game.s, R = game.stage; Object.assign(s, { x, y, vx: 0, vy: 0, grounded: true, hp: 3, safe: 9 }); fl.forEach(i => { s.glow[i] = 9; s.woke[i] = 5; s.blooms[i] = true; }); window.hush = f => { R.render = () => {}; f(); delete R.render; }; R.renderer.info.autoReset = false;
      window.go = q => { try { game.advance(1 / 60 + 1e-9, q); } catch { /* without a board for World 3 the page has nowhere to go after the bell */ } }; window.shown = () => { R.renderer.info.reset(); game.draw(1 / 60); const i = R.renderer.info.render; return `${i.calls} calls ${Math.round(i.triangles / 1000)}k`; }; hush(() => { R.snap(x, y); game.advance(1 / 120 + 1e-9, { x: 0, jump: false, dash: false }); for (let i = 0; i < 150; i++) game.draw(1 / 30); }); }, { x, y, fl: fl ? fl.split(',').map(Number) : [] });
    let k = 0; const shot = async () => { const c = await p.evaluate(() => shown()); await p.screenshot({ path: `${out}-${n}${k ? '-' + k : ''}.png`, timeout: 90000 }); k++; console.log(v, k, c); };
    for (const q of play ? play.split(',') : []) { const [t, keys] = q.split(':'); await p.evaluate(({ t, keys }) => hush(() => { for (let i = 0; i < t * 60; i++) { go({ x: keys.includes('r') ? 1 : keys.includes('l') ? -1 : 0, jump: keys.includes('j'), dash: keys.includes('d') && i === 0 }); game.draw(1 / 60); } }), { t: +t, keys }); if (keys.includes('*')) await shot(); }
    if (!play.endsWith('*')) await shot(); }
  await b.close(); })();

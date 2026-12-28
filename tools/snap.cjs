// node snap.cjs <port> <level> <out> "x,y,flowers...;..." 
const { chromium } = require('playwright');
(async () => { const [port, id, out, ...views] = process.argv.slice(2);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  p.on('console', m => ['error', 'warning'].includes(m.type()) && !/ReadPix|parallel/.test(m.text()) && console.log(m.type(), m.text().slice(0, 1500))); p.on('pageerror', e => console.log('PAGEERROR', e.stack));
  await p.goto(`http://localhost:${port}/index.html#manual-${id}`); await p.waitForFunction(() => window.game, null, { timeout: 120000 }); await p.evaluate(() => { game.start(); });
  for (const [n, v] of views.entries()) { const r = await p.evaluate(v => { const [x, y, side, ...fl] = v.split(',').map(Number), s = game.s, R = game.stage; Object.assign(s, { x, y, side, vx: 0, vy: 0, grounded: true }); fl.forEach(i => { s.glow[i] = 9; s.woke[i] = 5; s.blooms[i] = true; }); R.render = () => {}; R.snap(x, y); for (let i = 0; i < 2; i++) game.advance(1 / 120 + 1e-9, { x: 0, jump: false, dash: false }); for (let i = 0; i < 150; i++) game.draw(1 / 30); delete R.render; game.draw(1 / 30); return R.renderer.info.render; }, v); await p.screenshot({ path: `${out}-${n}.png`, timeout: 60000 }); console.log(v, JSON.stringify(r)); }
  await b.close(); })();

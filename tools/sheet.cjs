// The stills of the sheet of twelve (docs/world3/sheet.md), without the numbers on the glass. node tools/sheet.cjs <port> <folder> [WxH] <id>...   World 3 from preview/sheet.html, finished places as "id:x,y[,flowers awake]" or "id:start".
const { chromium } = require('playwright');
(async () => { const [port, out, ...rest] = process.argv.slice(2), size = /^\d+x\d+$/.test(rest[0]) ? rest.shift().split('x').map(Number) : [1280, 720], mark = process.env.MARK ?? '';
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  for (const what of rest) { const [id, at] = what.split(':'), [x, y, ...fl] = (at ?? '').split(',').map(Number), p = await b.newPage({ viewport: { width: size[0], height: size[1] }, hasTouch: size[0] < 1000 });
    p.on('console', m => ['error', 'warning'].includes(m.type()) && !/ReadPix|parallel|GPU stall|ERR_|fonts/.test(m.text()) && console.log(id, m.type(), m.text().slice(0, 1500))); p.on('pageerror', e => console.log(id, 'PAGEERROR', e.stack));
    try { await p.goto(`http://localhost:${port}/${at ? 'index' : 'preview/sheet'}.html${process.env.Q ?? ''}#manual-${id}`); await p.waitForFunction(() => window.game, null, { timeout: 180000 });
      await p.addStyleTag({ content: 'body > *:not(#view){display:none!important}' });
      const r = await p.evaluate(({ at, x, y, fl }) => { game.start(); const s = game.s, R = game.stage; R.setQuality(2); if (at && at !== 'start') Object.assign(s, { x, y, vx: 0, vy: 0, grounded: true }); for (const i of fl) if (i in s.blooms) { s.glow[i] = 9; s.woke[i] = 5; s.blooms[i] = true; }
        R.render = () => {}; R.snap(s.x, s.y); game.advance(1 / 120 + 1e-9, { x: 0, jump: false, dash: false }); for (let i = 0; i < 160; i++) game.draw(1 / 30); delete R.render; game.draw(1 / 30); R.renderer.getContext().finish(); return { calls: R.renderer.info.render.calls, triangles: R.renderer.info.render.triangles, z: +R.camera.position.z.toFixed(1) }; }, { at, x, y, fl });
      await p.screenshot({ path: `${out}/${id}${mark}.png`, timeout: 90000 }); console.log(id, JSON.stringify(r)); } catch (e) { console.log(id, String(e).slice(0, 400)); } await p.close(); }
  await b.close(); })();

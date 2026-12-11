// realclick.js <urlMatch> <finderExprFile> [waitMs]
// finderExprFile 返回 "x,y" 或 'NO'
const fs = require('fs');
const B = 'http://127.0.0.1:9222';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const [,, match, exprFile, waitMs] = process.argv;

(async () => {
  const list = await (await fetch(B + '/json/list')).json();
  const pg = list.find(x => x.type === 'page' && x.url.indexOf(match) >= 0);
  if (!pg) { console.log('NOTAB'); process.exit(0); }
  const w = new WebSocket(pg.webSocketDebuggerUrl);
  let i = 0; const p = {};
  w.onmessage = e => { const d = JSON.parse(e.data); if (d.id && p[d.id]) { p[d.id](d); delete p[d.id]; } };
  await new Promise(r => w.onopen = r);
  const send = (m, a = {}) => new Promise((res, rej) => {
    const k = ++i; p[k] = d => d.error ? rej(new Error(m + ':' + JSON.stringify(d.error).slice(0, 160))) : res(d.result);
    w.send(JSON.stringify({ id: k, method: m, params: a }));
    setTimeout(() => { if (p[k]) { delete p[k]; rej(new Error('timeout ' + m)); } }, 45000);
  });
  const ev = async z => {
    const r = await send('Runtime.evaluate', { expression: z, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) return 'EXC:' + JSON.stringify(r.exceptionDetails).slice(0, 200);
    const v = r.result.value; return typeof v === 'string' ? v : JSON.stringify(v);
  };
  await send('Page.bringToFront').catch(() => { });
  const expr = fs.readFileSync(exprFile, 'utf8');
  const pos = String(await ev(expr));
  console.log('POS=' + pos);
  const mm = pos.match(/(-?\d+),(-?\d+)/);
  if (!mm) { console.log('NOPOS'); w.close(); process.exit(0); }
  const x = +mm[1], y = +mm[2];
  await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y });
  await sleep(200);
  await send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount: 1 });
  await sleep(80);
  await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 });
  await sleep(+(waitMs || 3000));
  console.log('DONE');
  w.close(); process.exit(0);
})().catch(e => { console.log('ERR ' + e.message); process.exit(1); });

// shot.js <urlMatch> <outPng> [clipX,clipY,clipW,clipH]
const fs = require('fs');
const B = 'http://127.0.0.1:9222';
const [,, match, out, clip] = process.argv;
(async () => {
  const list = await (await fetch(B + '/json/list')).json();
  const pg = list.find(x => x.type === 'page' && x.url.indexOf(match) >= 0);
  if (!pg) { console.log('NOTAB'); process.exit(0); }
  const w = new WebSocket(pg.webSocketDebuggerUrl);
  let i = 0; const p = {};
  w.onmessage = e => { const d = JSON.parse(e.data); if (d.id && p[d.id]) { p[d.id](d); delete p[d.id]; } };
  await new Promise(r => w.onopen = r);
  const send = (m, a = {}) => new Promise((res, rej) => { const k = ++i; p[k] = d => d.error ? rej(new Error(JSON.stringify(d.error))) : res(d.result); w.send(JSON.stringify({ id: k, method: m, params: a })); });
  let opts = { format: 'png' };
  if (clip) { const [x, y, ww, hh] = clip.split(',').map(Number); opts.clip = { x, y, width: ww, height: hh, scale: 1 }; }
  const r = await send('Page.captureScreenshot', opts);
  fs.writeFileSync(out, Buffer.from(r.data, 'base64'));
  console.log('OK ' + out);
  w.close(); process.exit(0);
})().catch(e => { console.log('ERR ' + e.message); process.exit(1); });

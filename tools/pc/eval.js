// 在已打开的页面里执行 JS：node eval.js <file.js> [port]
const fs = require('fs');
const PORT = process.env.CDP_PORT || '19222';
const BASE = 'http://127.0.0.1:' + PORT;
const file = process.argv[2];
const script = fs.readFileSync(file, 'utf8');
(async () => {
  const list = await (await fetch(BASE + '/json/list')).json();
  const t = list.find(x => x.type === 'page');
  if (!t) { console.log('NO_PAGE'); process.exit(1); }
  const ws = new WebSocket(t.webSocketDebuggerUrl);
  let id = 0; const pend = {};
  ws.onmessage = e => { const d = JSON.parse(e.data); if (d.id && pend[d.id]) { pend[d.id](d); delete pend[d.id]; } };
  await new Promise(r => ws.onopen = r);
  const send = (m, p = {}) => new Promise(r => { const i = ++id; pend[i] = r; ws.send(JSON.stringify({ id: i, method: m, params: p })); });
  if (process.env.NAV_URL) {
    await send('Page.enable');
    await send('Page.navigate', { url: process.env.NAV_URL });
    await new Promise(r => setTimeout(r, parseInt(process.env.NAV_WAIT || '6000', 10)));
  }
  const r = await send('Runtime.evaluate', { expression: script, awaitPromise: true, returnByValue: true });
  const res = r.result || {};
  if (res.exceptionDetails) console.log('ERR ' + JSON.stringify(res.exceptionDetails).slice(0, 600));
  else { const v = res.result && res.result.value; console.log(typeof v === 'string' ? v : JSON.stringify(v)); }
  ws.close(); process.exit(0);
})();

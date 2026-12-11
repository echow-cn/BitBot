const fs = require('fs');
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
(async () => {
  const list = await (await fetch('http://127.0.0.1:9222/json/list')).json();
  const t = list.find(x => /payhip\.com/.test(x.url)) || list.find(x => x.type === 'page');
  const ws = new WebSocket(t.webSocketDebuggerUrl);
  await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
  let id = 0; const pend = new Map();
  ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id && pend.has(m.id)) { pend.get(m.id)(m.result); pend.delete(m.id); } };
  const send = (method, params = {}) => new Promise(r => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
  const ev = async (e) => (await send('Runtime.evaluate', { returnByValue: true, awaitPromise: true, expression: e })).result.value;
  await send('Page.enable'); await send('Runtime.enable');

  const out = await ev(`(() => {
    const res = {url: location.href, hasCoverText: /Cover/.test(document.body.innerText)};
    const f = document.querySelectorAll('input[type=file]')[1];
    if(!f) { res.err='NOINPUT'; return JSON.stringify(res); }
    let c = f;
    for(let i=0;i<7;i++){ c = c.parentElement; if(!c) break; }
    res.html = (c?c.outerHTML:'').replace(/\\s+/g,' ').slice(0,5000);
    res.covIdx = [...document.querySelectorAll('*')].map((e,i)=>[i,e.className&&String(e.className).slice(0,40),e.children.length, (e.textContent||'').slice(0,20)]).filter(x=>/cover/i.test(String(x[1]))).slice(0,15);
    return JSON.stringify(res);
  })()`);
  fs.writeFileSync('C:\\Users\\We\\ed4.json', out, 'utf8');
  console.log('OK ' + out.length);
  process.exit(0);
})();

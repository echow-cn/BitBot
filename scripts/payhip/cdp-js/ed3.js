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
    const hits = [...document.querySelectorAll('*')].filter(e=>e.children.length===0 && /Cover - add images/.test(e.textContent||''));
    if(!hits.length) return 'NOHIT';
    let c = hits[0];
    for(let i=0;i<6;i++){ c = c.parentElement; if(!c) break; if(c.querySelectorAll('img').length>=1 && c.querySelectorAll('input[type=file]').length>=1) break; }
    const h = c.outerHTML.replace(/\\s+/g,' ');
    return h.slice(0, 4000);
  })()`);
  fs.writeFileSync('C:\\Users\\We\\ed3.json', out, 'utf8');
  console.log('OK ' + out.length);
  process.exit(0);
})();

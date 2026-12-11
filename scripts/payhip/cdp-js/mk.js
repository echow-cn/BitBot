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
  await send('Page.navigate', { url: 'https://payhip.com/marketing' });
  await sleep(9000);
  const d = await ev(`JSON.stringify({url:location.href,title:document.title,
    links:[...document.querySelectorAll('a')].map(a=>a.getAttribute('href')).filter(h=>h&&/coupon|marketing|affiliate/i.test(h)).slice(0,15),
    text:document.body.innerText.replace(/\\n{2,}/g,'\\n').slice(0,400)})`);
  fs.writeFileSync('C:\\Users\\We\\mk.json', d, 'utf8');
  console.log('OK');
  process.exit(0);
})();

const fs = require('fs');
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const OUT = 'C:\\Users\\We\\';

async function connect() {
  for (let i = 0; i < 20; i++) {
    try { const r = await fetch('http://127.0.0.1:9222/json/new?url=about:blank', { method: 'PUT' }); const j = await r.json(); if (j.webSocketDebuggerUrl) return j.webSocketDebuggerUrl; } catch (e) {}
    await sleep(1000);
  }
  throw new Error('cdp not reachable');
}
(async () => {
  const url = await connect();
  const ws = new WebSocket(url);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = () => rej(new Error('ws err')); });
  let id = 0; const pend = new Map();
  ws.onmessage = (ev) => { const m = JSON.parse(ev.data); if (m.id && pend.has(m.id)) { const p = pend.get(m.id); pend.delete(m.id); m.error ? p.rej(new Error(JSON.stringify(m.error))) : p.res(m.result); } };
  const send = (method, params = {}) => new Promise((res, rej) => { const i = ++id; pend.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method, params })); });
  const ev = async (e) => (await send('Runtime.evaluate', { returnByValue: true, awaitPromise: true, expression: e })).result.value;
  await send('Page.enable'); await send('Runtime.enable');
  const out = {};
  await send('Page.navigate', { url: 'https://payhip.com/' });
  await sleep(9000);
  out.home = await ev(`JSON.stringify({url:location.href,title:document.title,links:[...document.querySelectorAll('a')].map(a=>a.getAttribute('href')+' :: '+(a.innerText||'').trim().slice(0,20)).filter(x=>/login|sign|log in|account|dashboard|auth/i.test(x)).slice(0,20)})`);
  const cands = ['https://payhip.com/login', 'https://payhip.com/account/login', 'https://payhip.com/auth/login', 'https://payhip.com/signin', 'https://payhip.com/dashboard'];
  out.probe = [];
  for (const c of cands) {
    await send('Page.navigate', { url: c });
    await sleep(4500);
    out.probe.push(await ev(`JSON.stringify({u:location.href,t:document.title,inputs:[...document.querySelectorAll('input')].map(e=>e.type+':'+e.name).join(','),hasPw:!!document.querySelector('input[type=password]')})`));
  }
  fs.writeFileSync(OUT + 'cf_find.json', JSON.stringify(out, null, 1), 'utf8');
  console.log('FIND_OK');
  ws.close(); process.exit(0);
})().catch(e => { console.error('FAIL ' + e.message); process.exit(1); });

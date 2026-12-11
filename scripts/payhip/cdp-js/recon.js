const fs = require('fs');

async function cdp() {
  const v = await (await fetch('http://127.0.0.1:9222/json/new?url=about:blank', { method: 'PUT' })).json();
  const ws = new WebSocket(v.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = (e) => rej(new Error('ws err')); });
  let id = 0; const pend = new Map();
  ws.onmessage = (ev) => { const m = JSON.parse(ev.data); if (m.id && pend.has(m.id)) { const p = pend.get(m.id); pend.delete(m.id); m.error ? p.rej(new Error(JSON.stringify(m.error))) : p.res(m.result); } };
  const send = (method, params = {}) => new Promise((res, rej) => { const i = ++id; pend.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method, params })); });
  return { send, ws };
}

const sleep = (ms) => new Promise(r => setTimeout(r, ms));

(async () => {
  const { send, ws } = await cdp();
  await send('Page.enable'); await send('Runtime.enable'); await send('Network.enable');
  const nav = await send('Page.navigate', { url: 'https://payhip.com/login' });
  await sleep(9000);
  const r = await send('Runtime.evaluate', { returnByValue: true, expression: `(() => {
    const inputs = [...document.querySelectorAll('input,button,form')].slice(0,40).map(e => e.tagName+'|'+(e.name||'')+'|'+(e.id||'')+'|'+(e.type||'')+'|'+(e.placeholder||'')+'|'+((e.innerText||e.value||'').slice(0,30)));
    return JSON.stringify({url:location.href, title:document.title, len:document.body.innerHTML.length, hasCf:/Just a moment|cf-challenge|Attention Required/.test(document.body.innerHTML), inputs, txt:document.body.innerText.slice(0,600)});
  })()` });
  fs.writeFileSync('C:\\Users\\We\\cf_recon.json', r.result.value || 'ERR', 'utf8');
  const shot = await send('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync('C:\\Users\\We\\cf_login.png', Buffer.from(shot.data, 'base64'));
  console.log('DONE');
  ws.close(); process.exit(0);
})().catch(e => { console.error('FAIL', e.message); process.exit(1); });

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
  await send('Page.navigate', { url: 'https://payhip.com/marketing?tab=coupon-section' });
  await sleep(9000);
  const click = await ev(`(() => {
    const b=[...document.querySelectorAll('button,a')].find(x=>/Add Coupon Code/i.test(x.innerText||''));
    if(!b) return 'NOBTN'; b.click(); return 'CLICKED';
  })()`);
  await sleep(4000);
  const d = await ev(`JSON.stringify({
    inputs:[...document.querySelectorAll('input,select,textarea')].map(e=>[e.tagName,e.type||'',e.name||'',e.id||'',e.placeholder||''].join('|')).slice(0,30),
    radios:[...document.querySelectorAll('input[type=radio],input[type=checkbox]')].map(e=>(e.name||'')+'='+e.value).slice(0,15),
    btns:[...document.querySelectorAll('button')].map(b=>(b.innerText||'').trim().slice(0,20)).filter(Boolean).slice(0,20),
    text:document.body.innerText.replace(/\\n{2,}/g,'\\n').slice(0,900)
  })`);
  const s = await send('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync('C:\\Users\\We\\cp.png', Buffer.from(s.data, 'base64'));
  fs.writeFileSync('C:\\Users\\We\\cp.json', JSON.stringify({ click, d }, null, 1), 'utf8');
  console.log('OK ' + click);
  process.exit(0);
})();

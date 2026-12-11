const fs = require('fs');
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const OUT = 'C:\\Users\\We\\';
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

  const click = await ev(`(() => {
    const all=[...document.querySelectorAll('div,button,a,span')].filter(e=>/DIGITAL PRODUCT/i.test(e.innerText||''));
    const el=all.sort((a,b)=>(a.innerText.length-b.innerText.length))[0];
    if(!el) return 'NOEL';
    (el.closest('button,a,div[role=button]')||el).click();
    return 'CLICK:'+(el.innerText||'').slice(0,20);
  })()`);
  await sleep(9000);
  const dump = await ev(`JSON.stringify({
    href: location.href, title: document.title,
    inputs: [...document.querySelectorAll('input')].map(e=>[e.type,e.name,e.id,e.placeholder,(e.value||'').slice(0,20)].join('|')).slice(0,50),
    areas: [...document.querySelectorAll('textarea,[contenteditable=true]')].map(e=>e.tagName+'|'+e.name+'|'+e.id).slice(0,15),
    buttons: [...document.querySelectorAll('button')].map(b=>(b.innerText||'').trim().slice(0,20)).filter(Boolean).slice(0,40),
    labels: [...document.querySelectorAll('label')].map(l=>l.innerText.trim().slice(0,26)).slice(0,30),
    text: document.body.innerText.slice(0,1200)
  }, null, 1)`);
  const s = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true });
  fs.writeFileSync(OUT + 'create2.png', Buffer.from(s.data, 'base64'));
  fs.writeFileSync(OUT + 'create2.json', JSON.stringify({ click, dump }, null, 1), 'utf8');
  console.log('OK ');
  process.exit(0);
})();

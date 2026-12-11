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
  const out = {};
  for (const pid of (process.argv[2] || 'UxyYv').split(',')) {
    await send('Page.navigate', { url: 'https://payhip.com/product/edit/' + pid });
    await sleep(9000);
    out[pid] = await ev(`JSON.stringify({
      name: (document.querySelector('input[name=p_name]')||{}).value,
      price: (document.querySelector('input[name=p_price]')||{}).value,
      descLen: (()=>{const e=document.querySelector('.mce-content-body')||[...document.querySelectorAll('[contenteditable=true]')].find(d=>d.offsetHeight>80);return e?e.innerText.length:-1})(),
      descHead: (()=>{const e=document.querySelector('.mce-content-body')||[...document.querySelectorAll('[contenteditable=true]')].find(d=>d.offsetHeight>80);return e?e.innerText.slice(0,120):''})(),
      fileArea: (()=>{const e=[...document.querySelectorAll('*')].find(x=>/No product files added yet|product files/i.test(x.innerText||'')&&x.children.length<6);return e?e.innerText.replace(/\\s+/g,' ').slice(0,160):'?'})(),
      cover: [...document.querySelectorAll('img')].map(i=>i.src).filter(s=>/s3|media/i.test(s)).slice(0,2)
    })`);
  }
  fs.writeFileSync('C:\\Users\\We\\chk4.json', JSON.stringify(out, null, 1), 'utf8');
  console.log('OK');
  process.exit(0);
})();

const fs = require('fs');
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const ids = ['UxyYv', 'joFw8', 'ay7KG', 'oMmHk', 'AXECD'];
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
  const out = [];
  for (const pid of ids) {
    await send('Page.navigate', { url: 'https://payhip.com/product/edit/' + pid });
    await sleep(8500);
    const r = await ev(`JSON.stringify({
      id:'${pid}',
      name:(document.querySelector('input[name=p_name]')||{}).value,
      price:(document.querySelector('input[name=p_price]')||{}).value,
      files:/No product files added yet/.test(document.body.innerText)?'EMPTY':'OK',
      vis:[...document.querySelectorAll('input[name=product_status]')].filter(x=>x.checked).map(x=>x.value)[0],
      desc:(()=>{const e=document.querySelector('.ql-editor');return e?e.innerText.length:-1})(),
      cover:[...document.querySelectorAll('img')].map(i=>i.src).filter(s=>/s3/i.test(s)).length
    })`);
    out.push(r);
  }
  fs.writeFileSync('C:\\Users\\We\\status_all.json', '[\n' + out.join(',\n') + '\n]', 'utf8');
  console.log('OK');
  process.exit(0);
})();

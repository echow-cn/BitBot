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
  await send('Page.navigate', { url: 'https://payhip.com/product/edit/UxyYv' });
  await sleep(9000);
  const d = await ev(`JSON.stringify({
    tinymce: typeof window.tinymce,
    hasActive: !!(window.tinymce && tinymce.activeEditor),
    editors: window.tinymce ? tinymce.editors.map(e=>e.id).slice(0,5) : [],
    ce: [...document.querySelectorAll('[contenteditable=true]')].map(d=>d.id+'|'+d.className+'|'+d.offsetHeight).slice(0,5),
    submits: [...document.querySelectorAll('button,input[type=submit],a.button')].map(b=>((b.innerText||b.value||'').trim().slice(0,18))+'#'+(b.name||b.id||'')).slice(0,25),
    fileText: (()=>{const el=document.querySelector('[class*=file]');return ''})(),
    bodyMentions: /No product files added yet/.test(document.body.innerText) ? 'EMPTY_FILES' : 'HAS_FILES'
  }, null, 1)`);
  fs.writeFileSync('C:\\Users\\We\\ed1.json', d, 'utf8');
  console.log('OK');
  process.exit(0);
})();

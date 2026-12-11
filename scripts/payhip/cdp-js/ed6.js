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
    const cand = [...document.querySelectorAll('button,input[type=submit],input[type=button],a')].filter(b=>{
      const t=((b.innerText||b.value||b.textContent||'')+'').trim();
      return /save|update|publish/i.test(t) || /save|update|edit/i.test(b.name||'') ;
    });
    return JSON.stringify({
      cand: cand.map(b=>b.tagName+'|'+((b.innerText||b.value||'').trim()).slice(0,25)+'|name='+(b.name||'')+'|id='+(b.id||'')+'|cls='+(typeof b.className==='string'?b.className:'').slice(0,50)),
      forms: [...document.forms].map(f=>f.id+'|'+f.action)
    }, null, 1);
  })()`);
  fs.writeFileSync('C:\\Users\\We\\ed6.json', out, 'utf8');
  console.log('OK');
  process.exit(0);
})();

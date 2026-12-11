const fs = require('fs');
(async () => {
  const list = await (await fetch('http://127.0.0.1:9222/json/list')).json();
  const t = list.find(x => /payhip\.com\/auth\/login/.test(x.url));
  if (!t) { console.log('NO_TAB'); return; }
  const ws = new WebSocket(t.webSocketDebuggerUrl);
  await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
  let id = 0; const pend = new Map();
  ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id && pend.has(m.id)) { pend.get(m.id)(m.result); pend.delete(m.id); } };
  const send = (method, params = {}) => new Promise(r => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
  await send('Runtime.enable');
  const r = await send('Runtime.evaluate', { returnByValue: true, expression: `(() => {
    const set=(el,v)=>{const d=Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype,'value');d.set.call(el,v);el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));};
    const u=document.querySelector('input[name=login]'), p=document.querySelector('input[name=password]');
    if(!u) return 'NOFORM';
    set(u,'210733723@qq.com'); if(p) set(p,'yy930814'); return 'PREFILLED';
  })()` });
  console.log(r.result.value);
  process.exit(0);
})();

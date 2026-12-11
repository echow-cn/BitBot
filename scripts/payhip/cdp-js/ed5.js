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
    const imgs = [...document.querySelectorAll('img')].filter(i=>/amazonaws/.test(i.src));
    const res = {count: imgs.length, items: []};
    imgs.forEach(img=>{
      let c = img;
      for(let i=0;i<4;i++){ if(!c.parentElement) break; c = c.parentElement; }
      res.items.push({
        src: img.src.slice(-60),
        w: img.width, h: img.height,
        html: c.outerHTML.replace(/\\s+/g,' ').slice(0,1200),
        links: [...c.querySelectorAll('a,button,span,i')].map(e=>(e.tagName+'|'+(e.className||'').slice(0,50)+'|'+(e.getAttribute('href')||'')+'|'+(e.title||'')+'|'+(e.getAttribute('data-id')||''))).slice(0,15)
      });
    });
    return JSON.stringify(res).slice(0,6000);
  })()`);
  fs.writeFileSync('C:\\Users\\We\\ed5.json', out, 'utf8');
  console.log('OK ' + out.length);
  process.exit(0);
})();

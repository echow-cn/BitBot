const fs = require('fs');
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const EMAIL = process.env.PH_EMAIL, PASS = process.env.PH_PASS, CODE = process.env.PH_CODE || '';
const OUT = 'C:\\Users\\We\\';
const LOGIN_URL = 'https://payhip.com/auth/login?redirect=https%3A%2F%2Fpayhip.com%2Fdashboard';

async function connect() {
  for (let i = 0; i < 25; i++) {
    try { const r = await fetch('http://127.0.0.1:9222/json/new?url=about:blank', { method: 'PUT' }); const j = await r.json(); if (j.webSocketDebuggerUrl) return j.webSocketDebuggerUrl; } catch (e) {}
    await sleep(1000);
  }
  throw new Error('cdp not reachable');
}

(async () => {
  const url = await connect();
  const ws = new WebSocket(url);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = () => rej(new Error('ws err')); });
  let id = 0; const pend = new Map(); const hits = [];
  ws.onmessage = (ev) => {
    const m = JSON.parse(ev.data);
    if (m.id && pend.has(m.id)) { const p = pend.get(m.id); pend.delete(m.id); m.error ? p.rej(new Error(JSON.stringify(m.error))) : p.res(m.result); }
    if (m.method === 'Network.responseReceived' && /payhip/.test(m.params.response.url)) hits.push(m.params.response.status + ' ' + m.params.response.url.slice(0, 70));
  };
  const send = (method, params = {}) => new Promise((res, rej) => { const i = ++id; pend.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method, params })); });
  const ev = async (e) => (await send('Runtime.evaluate', { returnByValue: true, awaitPromise: true, expression: e })).result.value;
  const shot = async (n) => { const s = await send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(OUT + n, Buffer.from(s.data, 'base64')); };
  const page = () => ev(`JSON.stringify({url:location.href,title:document.title,text:document.body.innerText.slice(0,300)})`);
  const rep = {};

  await send('Page.enable'); await send('Runtime.enable'); await send('Network.enable');
  await send('Page.navigate', { url: LOGIN_URL });
  await sleep(8000);
  rep.s1 = await page();

  rep.fill = await ev(`(() => {
    const set=(el,v)=>{const d=Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype,'value');d.set.call(el,v);el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));};
    const u=document.querySelector('input[name=login]'), p=document.querySelector('input[name=password]');
    if(!u||!p) return 'NOFORM';
    set(u, ${JSON.stringify(EMAIL)}); set(p, ${JSON.stringify(PASS)});
    return 'OK';
  })()`);
  await ev(`(() => { const bs=[...document.querySelectorAll('button,input[type=submit]')]; const b=bs.find(x=>/log ?in|sign ?in/i.test(x.innerText||x.value||''))||bs[0]; if(b) b.click(); return 1; })()`);
  await sleep(12000);
  rep.s2 = await page();
  await shot('ph_v1.png');

  // verification page handling
  rep.vform = await ev(`JSON.stringify([...document.querySelectorAll('input')].map(e=>e.type+':'+e.name+':'+e.id+':'+e.maxLength))`);
  if (CODE) {
    rep.vfill = await ev(`(() => {
      const set=(el,v)=>{const d=Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype,'value');d.set.call(el,v);el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));};
      const ins=[...document.querySelectorAll('input')].filter(e=>['text','tel','number',''].includes(e.type)&&e.offsetParent!==null&&!/login|password/i.test(e.name||''));
      if(!ins.length) return 'NOCODE_INPUT';
      const target=ins[0];
      set(target, ${JSON.stringify(CODE)});
      return 'FILLED:'+ins.length+':'+target.value;
    })()`);
    await sleep(800);
    rep.vclick = await ev(`(() => { const bs=[...document.querySelectorAll('button,input[type=submit]')]; const b=bs.find(x=>/log ?in|verif|confirm|submit/i.test(x.innerText||x.value||''))||bs[0]; if(!b) return 'NOBTN'; b.click(); return 'CLICK'; })()`);
    await sleep(15000);
  }
  rep.s3 = await page();
  rep.cookies = await ev(`document.cookie.slice(0,200)`);
  await shot('ph_v2.png');
  rep.hits = hits.slice(-10);
  fs.writeFileSync(OUT + 'ph_login3.json', JSON.stringify(rep, null, 1), 'utf8');
  console.log('DONE3');
  ws.close(); process.exit(0);
})().catch(e => { console.error('FAIL ' + e.message); process.exit(1); });

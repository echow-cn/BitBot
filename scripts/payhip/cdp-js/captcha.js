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
  let id = 0; const pend = new Map();
  ws.onmessage = (ev) => { const m = JSON.parse(ev.data); if (m.id && pend.has(m.id)) { const p = pend.get(m.id); pend.delete(m.id); m.error ? p.rej(new Error(JSON.stringify(m.error))) : p.res(m.result); } };
  const send = (method, params = {}) => new Promise((res, rej) => { const i = ++id; pend.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method, params })); });
  const ev = async (e) => (await send('Runtime.evaluate', { returnByValue: true, awaitPromise: true, expression: e })).result.value;
  const shot = async (n) => { const s = await send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(OUT + n, Buffer.from(s.data, 'base64')); };
  const page = () => ev(`JSON.stringify({url:location.href,text:document.body.innerText.slice(0,200)})`);
  const rep = {};
  const click = async (x, y) => {
    for (const t of ['mousePressed', 'mouseReleased']) await send('Input.dispatchMouseEvent', { type: t, x, y, button: 'left', clickCount: 1 });
  };

  await send('Page.enable'); await send('Runtime.enable');
  await send('Page.navigate', { url: LOGIN_URL });
  await sleep(7000);
  await ev(`(() => {
    const set=(el,v)=>{const d=Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype,'value');d.set.call(el,v);el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));};
    const u=document.querySelector('input[name=login]'), p=document.querySelector('input[name=password]');
    if(u&&p){set(u, ${JSON.stringify(EMAIL)}); set(p, ${JSON.stringify(PASS)});}
    const bs=[...document.querySelectorAll('button,input[type=submit]')]; const b=bs.find(x=>/log ?in|sign ?in/i.test(x.innerText||x.value||''))||bs[0]; if(b) b.click(); return 1;
  })()`);
  await sleep(9000);
  rep.p1 = await page();
  await shot('ph_c1.png');

  // try click recaptcha anchor
  for (let round = 0; round < 3; round++) {
    const rect = await ev(`(() => {
      const f=[...document.querySelectorAll('iframe')].find(x=>/recaptcha/.test(x.src||''));
      if(!f) return 'NOIFRAME:'+[...document.querySelectorAll('iframe')].map(i=>i.src.slice(0,50)).join('|');
      const r=f.getBoundingClientRect(); return JSON.stringify({l:r.left,t:r.top,w:r.width,h:r.height,src:f.src.slice(0,80)});
    })()`);
    rep['rect' + round] = rect;
    if (typeof rect === 'string' && rect.startsWith('NOIFRAME')) break;
    const r = JSON.parse(rect);
    await click(r.l + 28, r.t + r.h / 2);
    await sleep(6000);
    rep['after' + round] = await page();
    if (!/not a robot|human/i.test(rep['after' + round])) break;
  }

  rep.p2 = await page();
  if (CODE) {
    const vf = await ev(`(() => {
      const set=(el,v)=>{const d=Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype,'value');d.set.call(el,v);el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));};
      const ins=[...document.querySelectorAll('input')].filter(e=>['text','tel','number',''].includes(e.type)&&e.offsetParent!==null&&!/login|password/i.test(e.name||''));
      if(!ins.length) return 'NOCODE';
      set(ins[0], ${JSON.stringify(CODE)}); return 'FILLED:'+ins.length;
    })()`);
    rep.vfill = vf;
    if (vf.startsWith('FILLED')) {
      await ev(`(() => { const bs=[...document.querySelectorAll('button,input[type=submit]')]; const b=bs.find(x=>/log ?in|verif|confirm/i.test(x.innerText||x.value||''))||bs[0]; if(b) b.click(); return 1; })()`);
      await sleep(14000);
    }
    rep.p3 = await page();
  }
  await shot('ph_c2.png');
  fs.writeFileSync(OUT + 'ph_cap.json', JSON.stringify(rep, null, 1), 'utf8');
  console.log('CAP_DONE');
  ws.close(); process.exit(0);
})().catch(e => { console.error('FAIL ' + e.message); process.exit(1); });

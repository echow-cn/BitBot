const fs = require('fs');
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const EMAIL = process.env.PH_EMAIL, PASS = process.env.PH_PASS, CODE = process.env.PH_CODE || '';
const OUT = 'C:\\Users\\We\\';
const LOGIN_URL = 'https://payhip.com/auth/login?redirect=https%3A%2F%2Fpayhip.com%2Fdashboard';

async function newTab() {
  for (let i = 0; i < 20; i++) {
    try { const r = await fetch('http://127.0.0.1:9222/json/new?url=about:blank', { method: 'PUT' }); const j = await r.json(); if (j.webSocketDebuggerUrl) return j.webSocketDebuggerUrl; } catch (e) {}
    await sleep(1000);
  }
  throw new Error('cdp not reachable');
}

(async () => {
  const url = await newTab();
  const ws = new WebSocket(url);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = () => rej(new Error('ws err')); });
  let id = 0; const pend = new Map();
  ws.onmessage = (ev) => { const m = JSON.parse(ev.data); if (m.id && pend.has(m.id)) { const p = pend.get(m.id); pend.delete(m.id); m.error ? p.rej(new Error(JSON.stringify(m.error))) : p.res(m.result); } };
  const send = (method, params = {}, sid = null) => new Promise((res, rej) => { const i = ++id; pend.set(i, { res, rej }); ws.send(JSON.stringify(sid ? { id: i, method, params, sessionId: sid } : { id: i, method, params })); });
  const ev = async (e) => (await send('Runtime.evaluate', { returnByValue: true, awaitPromise: true, expression: e })).result.value;
  const shot = async (n) => { const s = await send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(OUT + n, Buffer.from(s.data, 'base64')); };
  const page = () => ev(`JSON.stringify({url:location.href,text:document.body.innerText.slice(0,250)})`);
  const rep = {};

  await send('Page.enable'); await send('Runtime.enable'); await send('Target.setDiscoverTargets', { discover: true });
  await send('Page.navigate', { url: LOGIN_URL });
  await sleep(7000);
  if (CODE) { rep.pre = 'has_code'; }

  const fillAndSubmit = `(() => {
    const set=(el,v)=>{const d=Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype,'value');d.set.call(el,v);el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));};
    const u=document.querySelector('input[name=login]'), p=document.querySelector('input[name=password]');
    if(u&&p){set(u, ${JSON.stringify(EMAIL)}); set(p, ${JSON.stringify(PASS)});}
    const bs=[...document.querySelectorAll('button,input[type=submit]')]; const b=bs.find(x=>/log ?in|sign ?in/i.test(x.innerText||x.value||''))||bs[0]; if(b) b.click(); return 1; })()`;
  await ev(fillAndSubmit);
  await sleep(9000);
  rep.step1 = await page();

  const t = await send('Target.getTargets');
  const anchor = (t.targetInfos || []).find(x => /recaptcha\/api2\/anchor/.test(x.url));
  rep.anchor = anchor ? anchor.url.slice(0, 60) : 'NONE';
  if (anchor) {
    const a = await send('Target.attachToTarget', { targetId: anchor.targetId, flatten: true });
    const sid = a.sessionId;
    await send('Runtime.enable', {}, sid);
    rep.clickAnchor = await (async () => {
      try {
        const r = await send('Runtime.evaluate', { returnByValue: true, expression: `(() => { const c=document.querySelector('#recaptcha-anchor')||document.querySelector('.recaptcha-checkbox'); if(!c) return 'NOEL:'+document.body.innerHTML.slice(0,120); c.click(); return 'CLICKED'; })()` }, sid);
        return r.result.value;
      } catch (e) { return 'ERR ' + e.message.slice(0, 80); }
    })();
    await sleep(7000);
    rep.checkedState = await (async () => { try { const r = await send('Runtime.evaluate', { returnByValue: true, expression: `document.querySelector('#recaptcha-anchor') ? document.querySelector('#recaptcha-anchor').getAttribute('aria-checked') : '?'` }, sid); return r.result.value; } catch (e) { return 'ERR'; } })();
  }

  await sleep(4000);
  rep.step2 = await page();
  await shot('ph_r1.png');

  // maybe challenge iframe appeared -> report
  const t2 = await send('Target.getTargets');
  rep.frames = (t2.targetInfos || []).map(x => x.url.slice(0, 45)).filter(u => /recaptcha|payhip/.test(u)).slice(0, 6);

  // enter code if we're on verification page
  if (CODE && /verification|code/i.test(rep.step2 || '')) {
    rep.vfill = await ev(`(() => {
      const set=(el,v)=>{const d=Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype,'value');d.set.call(el,v);el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));};
      const ins=[...document.querySelectorAll('input')].filter(e=>['text','tel','number',''].includes(e.type)&&e.offsetParent!==null&&!/login|password/i.test(e.name||''));
      if(!ins.length) return 'NOCODE';
      set(ins[0], ${JSON.stringify(CODE)}); return 'FILLED';
    })()`);
    if (rep.vfill === 'FILLED') { await ev(`(() => { const bs=[...document.querySelectorAll('button,input[type=submit]')]; const b=bs[0]; if(b) b.click(); return 1; })()`); await sleep(12000); }
    rep.step3 = await page();
  }
  await shot('ph_r2.png');
  fs.writeFileSync(OUT + 'ph_r.json', JSON.stringify(rep, null, 1), 'utf8');
  console.log('R_DONE');
  ws.close(); process.exit(0);
})().catch(e => { console.error('FAIL ' + e.message); process.exit(1); });

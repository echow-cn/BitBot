const fs = require('fs');
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const EMAIL = process.env.PH_EMAIL, PASS = process.env.PH_PASS;
const OUT = 'C:\\Users\\We\\';

async function connect() {
  for (let i = 0; i < 20; i++) {
    try {
      const r = await fetch('http://127.0.0.1:9222/json/new?url=about:blank', { method: 'PUT' });
      const j = await r.json();
      if (j.webSocketDebuggerUrl) return j.webSocketDebuggerUrl;
    } catch (e) {}
    await sleep(1000);
  }
  throw new Error('cdp not reachable');
}

(async () => {
  const url = await connect();
  const ws = new WebSocket(url);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = () => rej(new Error('ws err')); });
  let id = 0; const pend = new Map(); const logs = [];
  ws.onmessage = (ev) => {
    const m = JSON.parse(ev.data);
    if (m.id && pend.has(m.id)) { const p = pend.get(m.id); pend.delete(m.id); m.error ? p.rej(new Error(JSON.stringify(m.error))) : p.res(m.result); }
    if (m.method === 'Network.responseReceived' && m.params.response.url.includes('payhip')) logs.push(m.params.response.status + ' ' + m.params.response.url.slice(0, 90));
  };
  const send = (method, params = {}) => new Promise((res, rej) => { const i = ++id; pend.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method, params })); });
  const ev = async (expr) => (await send('Runtime.evaluate', { returnByValue: true, awaitPromise: true, expression: expr })).result.value;
  const shot = async (name) => { const s = await send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(OUT + name, Buffer.from(s.data, 'base64')); };
  const report = {};

  await send('Page.enable'); await send('Runtime.enable'); await send('Network.enable');
  await send('Page.navigate', { url: 'https://payhip.com/auth/login?redirect=https%3A%2F%2Fpayhip.com%2Fdashboard' });
  await sleep(10000);

  report.step1 = await ev(`JSON.stringify({url:location.href,title:document.title,cf:/Just a moment|cf-challenge|Attention Required|Verifying/.test(document.body.innerHTML),inputs:[...document.querySelectorAll('input')].slice(0,20).map(e=>[e.name,e.id,e.type,e.placeholder].join('|')),buttons:[...document.querySelectorAll('button,input[type=submit]')].slice(0,15).map(e=>((e.innerText||e.value||'').trim()).slice(0,25)),text:document.body.innerText.slice(0,400)})`);
  await shot('ph_login1.png');

  const filled = await ev(`(() => {
    const set=(el,v)=>{const d=Object.getOwnPropertyDescriptor(el.__proto__,'value');d.set.call(el,v);el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));};
    const em=document.querySelector('input[name=login]')||document.querySelector('input[type=email],input[name*=mail]');
    const pw=document.querySelector('input[type=password]');
    if(!em||!pw) return 'NOFORM';
    set(em, ${JSON.stringify(EMAIL)}); set(pw, ${JSON.stringify(PASS)});
    return 'FILLED:'+em.name+':'+pw.name;
  })()`);
  report.filled = filled;

  if (filled !== 'NOFORM') {
    await sleep(600);
    report.click = await ev(`(() => {
      const btns=[...document.querySelectorAll('button,input[type=submit]')];
      const b=btns.find(x=>/log ?in|sign ?in|登录|登入/i.test((x.innerText||x.value||'')))||btns[0];
      if(!b) return 'NOBTN';
      const t=(b.innerText||b.value||'').trim().slice(0,20); b.click(); return 'CLICKED:'+t;
    })()`);
    await sleep(12000);
    report.step2 = await ev(`JSON.stringify({url:location.href,title:document.title,err:(document.body.innerText.match(/(invalid|incorrect|wrong|错误|不正确|not match)[^\\n]{0,80}/i)||[''])[0],text:document.body.innerText.slice(0,500)})`);
    await shot('ph_login2.png');
    report.cookies = await ev(`document.cookie.slice(0,300)`);
  }

  fs.writeFileSync(OUT + 'cf_login.json', JSON.stringify(report, null, 1), 'utf8');
  console.log('REPORT_OK');
  ws.close(); process.exit(0);
})().catch(e => { console.error('FAIL ' + e.message); process.exit(1); });

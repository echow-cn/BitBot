const fs = require('fs');
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const code = process.argv[2];
const pct = process.argv[3];
const note = process.argv[4] || '';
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
  await send('Page.navigate', { url: 'https://payhip.com/marketing?tab=coupon-section' });
  await sleep(9000);
  const log = [];
  log.push(await ev(`(() => {const b=[...document.querySelectorAll('button,a')].find(x=>/Add Coupon Code/i.test(x.innerText||''));if(!b)return 'NOBTN';b.click();return 'OPEN';})()`));
  await sleep(3500);
  log.push(await ev(`(() => {
    const vis=s=>[...document.querySelectorAll(s)].find(e=>e.offsetParent!==null);
    const c=vis('input[name=couponcode]');
    if(!c) return 'NO_CODE';
    c.focus(); c.value=${JSON.stringify(code)};
    c.dispatchEvent(new Event('input',{bubbles:true})); c.dispatchEvent(new Event('change',{bubbles:true}));
    const p=vis('input[name=percentageoff]');
    if(p){ p.focus(); p.value=${JSON.stringify(pct)}; p.dispatchEvent(new Event('input',{bubbles:true})); p.dispatchEvent(new Event('change',{bubbles:true})); }
    const n=vis('input[placeholder*="add notes"]');
    if(n){ n.focus(); n.value=${JSON.stringify(note)}; n.dispatchEvent(new Event('input',{bubbles:true})); }
    return 'FILLED|'+c.value+'|'+(p?p.value:'NOP');
  })()`));
  await sleep(1200);
  log.push(await ev(`(() => {
    const b=[...document.querySelectorAll('button,a,input[type=submit]')].find(x=>/Create Coupon Now/i.test((x.innerText||x.value||''))&&x.offsetParent!==null);
    if(!b) return 'NOSUBMIT'; b.click(); return 'SUBMITTED';
  })()`));
  await sleep(9000);
  const after = await ev(`JSON.stringify({url:location.href, has:/${code}/.test(document.body.innerText), text:document.body.innerText.replace(/\\n{2,}/g,'\\n').slice(0,600)})`);
  const s = await send('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync('C:\\Users\\We\\coupon_' + code + '.png', Buffer.from(s.data, 'base64'));
  fs.writeFileSync('C:\\Users\\We\\coupon_' + code + '.json', JSON.stringify({ log, after }, null, 1), 'utf8');
  console.log('DONE ' + code);
  process.exit(0);
})();

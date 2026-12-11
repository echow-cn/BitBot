const fs = require('fs');
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const specs = JSON.parse(fs.readFileSync('C:\\Users\\We\\pk\\products.json', 'utf8').replace(/^\uFEFF/, ''));
const pidMap = { 'prompt-lib': 'UxyYv', 'comfyui-pack': 'joFw8', 'sdxl-lora': 'ay7KG', 'video-assets': 'oMmHk', 'n8n-templates': 'AXECD' };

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

  const slug = process.argv[2];
  const spec = specs.find(s => s.slug === slug);
  const log = [];

  await send('Page.navigate', { url: 'https://payhip.com/product/edit/' + pidMap[slug] });
  await sleep(9000);

  const rect = JSON.parse(await ev(`(() => {
    const ed=document.querySelector('.ql-editor');
    if(!ed) return 'null';
    ed.scrollIntoView({block:'center'});
    const r=ed.getBoundingClientRect();
    return JSON.stringify({x:r.left+40,y:r.top+30,h:r.height,len:ed.innerText.length});
  })()`));
  log.push('rect:' + JSON.stringify(rect));
  if (!rect) { console.log('NOQL'); process.exit(1); }

  await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: Math.round(rect.x), y: Math.round(rect.y), button: 'left', clickCount: 1 });
  await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: Math.round(rect.x), y: Math.round(rect.y), button: 'left', clickCount: 1 });
  await sleep(600);
  await send('Input.insertText', { text: spec.desc });
  await sleep(3000);
  log.push('afterType:' + await ev(`(() => {const ed=document.querySelector('.ql-editor');return ed.innerText.length+'|'+ed.innerText.slice(0,60).replace(/\\n/g,' ');})()`));

  log.push('save:' + await ev(`(() => {
    const b=[...document.querySelectorAll('button,input[type=submit]')].find(x=>/Save Changes|Save/i.test((x.innerText||x.value||'').trim()));
    if(!b) return 'NOBTN';
    b.scrollIntoView({block:'center'}); b.click();
    return 'CLICKED:'+(b.innerText||b.value||'').trim();
  })()`));
  await sleep(11000);

  await send('Page.navigate', { url: 'https://payhip.com/product/edit/' + pidMap[slug] });
  await sleep(9000);
  log.push('reload:' + await ev(`(() => {const ed=document.querySelector('.ql-editor');return ed? ed.innerText.length+'|'+ed.innerText.slice(0,60).replace(/\\n/g,' ') : 'NOQL';})()`));

  const s1 = await send('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync('C:\\Users\\We\\desc2_' + slug + '.png', Buffer.from(s1.data, 'base64'));
  fs.writeFileSync('C:\\Users\\We\\desc2_' + slug + '.json', JSON.stringify(log, null, 1), 'utf8');
  console.log('DONE ' + slug);
  process.exit(0);
})();

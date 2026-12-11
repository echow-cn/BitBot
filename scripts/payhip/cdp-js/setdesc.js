const fs = require('fs');
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const specs = JSON.parse(fs.readFileSync('C:\\Users\\We\\pk\\products.json', 'utf8').replace(/^\uFEFF/, ''));
const pidMap = { 'prompt-lib': 'UxyYv', 'comfyui-pack': 'joFw8', 'sdxl-lora': 'ay7KG', 'video-assets': 'oMmHk', 'n8n-templates': 'AXECD' };

function toHtml(txt) {
  const blocks = txt.split('\n\n');
  let out = '';
  for (const b of blocks) {
    const lines = b.split('\n');
    const bullets = lines.filter(l => l.startsWith('- '));
    const plain = lines.filter(l => !l.startsWith('- '));
    if (plain.length) out += '<p>' + plain.join('<br>') + '</p>';
    if (bullets.length) out += '<ul>' + bullets.map(l => '<li>' + l.slice(2) + '</li>').join('') + '</ul>';
  }
  return out;
}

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
  const html = toHtml(spec.desc);
  const log = [];

  await send('Page.navigate', { url: 'https://payhip.com/product/edit/' + pidMap[slug] });
  await sleep(9000);

  log.push('paste:' + await ev(`(() => {
    const ed=document.querySelector('.ql-editor');
    if(!ed) return 'NOQL';
    ed.focus();
    const dt=new DataTransfer();
    dt.setData('text/html', ${JSON.stringify(html)});
    dt.setData('text/plain', ${JSON.stringify(spec.desc)});
    const e=new ClipboardEvent('paste',{clipboardData:dt,bubbles:true,cancelable:true});
    ed.dispatchEvent(e);
    return 'PASTED len='+ed.innerText.length;
  })()`));
  await sleep(2500);

  log.push('after:' + await ev(`(() => {
    const ed=document.querySelector('.ql-editor');
    return ed? ed.innerText.length+'|'+ed.innerText.slice(0,80).replace(/\\n/g,' ') : 'NOQL';
  })()`));

  log.push('btns:' + await ev(`JSON.stringify([...document.querySelectorAll('button,input[type=submit],a')].map(b=>((b.innerText||b.value||'').trim().slice(0,20))+'#'+(b.name||b.id||'')).filter(s=>/Update|Save|Publish|Submit/i.test(s)).slice(0,10))`));

  const s1 = await send('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync('C:\\Users\\We\\desc_' + slug + '.png', Buffer.from(s1.data, 'base64'));
  fs.writeFileSync('C:\\Users\\We\\desc_' + slug + '.json', JSON.stringify(log, null, 1), 'utf8');
  console.log('DONE ' + slug);
  process.exit(0);
})();

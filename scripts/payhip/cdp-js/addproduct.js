const fs = require('fs');
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const OUT = 'C:\\Users\\We\\';
const specs = JSON.parse(fs.readFileSync('C:\\Users\\We\\pk\\products.json', 'utf8'));
const idx = parseInt(process.argv[2] || '0', 10);
const p = specs[idx];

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
  const evObj = async (e) => (await send('Runtime.evaluate', { returnByValue: false, expression: e })).result;
  await send('Page.enable'); await send('Runtime.enable'); await send('DOM.enable');

  const log = [];
  await send('Page.navigate', { url: 'https://payhip.com/product/add/digital' });
  await sleep(9000);
  log.push('nav:' + await ev('document.title'));

  // title + price
  log.push(await ev(`(() => {
    const n=document.querySelector('input[name=p_name]'), pr=document.querySelector('input[name=p_price]');
    if(!n||!pr) return 'NOFIELDS';
    n.focus(); n.value=${JSON.stringify(p.title)};
    n.dispatchEvent(new Event('input',{bubbles:true}));
    n.dispatchEvent(new Event('change',{bubbles:true}));
    pr.focus(); pr.value=${JSON.stringify(p.price)};
    pr.dispatchEvent(new Event('input',{bubbles:true}));
    pr.dispatchEvent(new Event('change',{bubbles:true}));
    return 'FIELDS_OK|'+n.value.length+'|'+pr.value;
  })()`));

  // file inputs map
  const fmap = await ev(`JSON.stringify([...document.querySelectorAll('input[type=file]')].map((i,k)=>{
    let c=i.parentElement, txt='';
    for(let j=0;j<4&&c;j++){ txt+=' '+(c.innerText||'').slice(0,80); c=c.parentElement; }
    return k+'|'+(i.id||'')+'|'+(txt.replace(/\\s+/g,' ').slice(0,110));
  }))`);
  log.push('FILES:' + fmap);

  // product file upload
  const pf = await evObj(`document.querySelectorAll('input[type=file]')[0]`);
  let r1 = await send('DOM.setFileInputFiles', { files: [p.file], objectId: pf.objectId });
  log.push('upload_file:' + (r1.error ? JSON.stringify(r1.error).slice(0,80) : 'sent'));
  await sleep(6000);

  // cover upload (index 1)
  const cv = await evObj(`document.querySelectorAll('input[type=file]')[1]`);
  let r2 = await send('DOM.setFileInputFiles', { files: [p.cover], objectId: cv.objectId });
  log.push('upload_cover:' + (r2.error ? JSON.stringify(r2.error).slice(0,80) : 'sent'));
  await sleep(7000);

  // description
  log.push('desc:' + await ev(`(() => {
    const html=${JSON.stringify(toHtml(p.desc))};
    let ed=document.querySelector('.mce-content-body')||[...document.querySelectorAll('[contenteditable=true]')].find(d=>d.offsetHeight>80);
    if(!ed) return 'NOEDITOR';
    ed.focus(); ed.innerHTML=html;
    ed.dispatchEvent(new InputEvent('input',{bubbles:true,inputType:'insertText',data:''}));
    ed.dispatchEvent(new Event('change',{bubbles:true}));
    return 'DESC_OK|'+ed.innerText.length;
  })()`));

  // visibility
  if (p.hidden) {
    log.push('vis:' + await ev(`(() => {
      const r=[...document.querySelectorAll('input[name=product_status]')].find(x=>x.value==='invisible');
      if(!r) return 'NORADIO';
      if(!r.checked){ r.click(); }
      return 'INVIS:'+r.checked;
    })()`));
  }

  const s1 = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true });
  fs.writeFileSync(OUT + 'pk_before_' + p.slug + '.png', Buffer.from(s1.data, 'base64'));

  // submit
  log.push('submit:' + await ev(`(() => {
    const b=document.querySelector('input[name=add]');
    if(!b) return 'NOBTN';
    b.click(); return 'CLICKED';
  })()`));
  await sleep(12000);

  const after = await ev(`JSON.stringify({url:location.href,title:document.title,text:document.body.innerText.slice(0,500)})`);
  const s2 = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true });
  fs.writeFileSync(OUT + 'pk_after_' + p.slug + '.png', Buffer.from(s2.data, 'base64'));
  fs.writeFileSync(OUT + 'pk_' + p.slug + '.json', JSON.stringify({ log, after }, null, 1), 'utf8');
  console.log('DONE ' + p.slug);
  process.exit(0);
})();

// verall2.js <code...> —— 公开页验证：描述首句、旧优惠码、og:image、画廊图数量
const fs = require('fs');
const B = 'http://127.0.0.1:9222';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const codes = process.argv.slice(2);
const DESC = 'C:\\Users\\We\\projects\\weestore\\scripts\\desc\\';

(async () => {
  const list = await (await fetch(B + '/json/list')).json();
  let pg = list.find(x => x.type === 'page' && /payhip\.com/.test(x.url));
  const w = new WebSocket(pg.webSocketDebuggerUrl);
  let i = 0; const p = {};
  w.onmessage = e => { const d = JSON.parse(e.data); if (d.id && p[d.id]) { p[d.id](d); delete p[d.id]; } };
  await new Promise(r => w.onopen = r);
  const send = (m, a = {}) => new Promise((res, rej) => {
    const k = ++i; p[k] = d => d.error ? rej(new Error(m + ':' + JSON.stringify(d.error).slice(0, 140))) : res(d.result);
    w.send(JSON.stringify({ id: k, method: m, params: a }));
    setTimeout(() => { if (p[k]) { delete p[k]; rej(new Error('timeout ' + m)); } }, 60000);
  });
  const ev = async z => {
    const r = await send('Runtime.evaluate', { expression: z, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) return 'EXC';
    const v = r.result.value; return typeof v === 'string' ? v : JSON.stringify(v);
  };
  await send('Page.enable');

  for (const c of codes) {
    let probe = '';
    try {
      let h = fs.readFileSync(DESC + c + '.html', 'utf8');
      const txt = h.replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<style[\s\S]*?<\/style>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
      probe = txt.slice(0, 45);
    } catch (e) { probe = 'NOFILE'; }
    await send('Page.navigate', { url: 'https://payhip.com/b/' + c + '?r=1' });
    await sleep(5000);
    const r = await ev(`(function(){
      var txt=(document.body.innerText||'').replace(/\\s+/g,' ');
      var og=document.querySelector('meta[property="og:image"]');
      var gal=document.querySelectorAll('.product-gallery img,.js-product-images img,img.product-image').length;
      return JSON.stringify({
        title:(document.title||'').slice(0,60),
        og:og?og.content.slice(0,90):'-',
        gal:gal,
        hit:txt.indexOf(${JSON.stringify(probe)})>=0?1:0,
        oldcode:/EARLY25|EARLY40/.test(txt)?1:0,
        v11:/v1\\.1/.test(txt)?1:0,
        dl:/Download|Files included|Files/i.test(txt)?1:0
      })})()`);
    console.log(c + ' ' + r);
  }
  w.close(); process.exit(0);
})().catch(e => { console.log('ERR ' + e.message); process.exit(1); });

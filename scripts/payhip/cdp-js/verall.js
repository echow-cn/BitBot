// verall.js <code> ... —— 校验公开页是否包含新描述首句、是否残留旧优惠码
const fs = require('fs');
const B = 'http://127.0.0.1:9222';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const codes = process.argv.slice(2);
const DIR = 'C:\\Users\\We\\projects\\weestore\\scripts\\desc\\';
const strip = h => h.replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();

(async () => {
  const list = await (await fetch(B + '/json/list')).json();
  let pg = list.find(x => x.type === 'page' && x.url.indexOf('/products') >= 0) || list.find(x => x.type === 'page' && /payhip\.com/.test(x.url));
  const w = new WebSocket(pg.webSocketDebuggerUrl);
  let i = 0; const p = {};
  w.onmessage = e => { const d = JSON.parse(e.data); if (d.id && p[d.id]) { p[d.id](d); delete p[d.id]; } };
  await new Promise(r => w.onopen = r);
  const send = (m, a = {}) => new Promise((res, rej) => {
    const k = ++i; p[k] = d => d.error ? rej(new Error(m)) : res(d.result);
    w.send(JSON.stringify({ id: k, method: m, params: a }));
    setTimeout(() => { if (p[k]) { delete p[k]; rej(new Error('timeout ' + m)); } }, 45000);
  });
  const ev = async z => {
    const r = await send('Runtime.evaluate', { expression: z, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) return 'EXC';
    const v = r.result.value; return typeof v === 'string' ? v : JSON.stringify(v);
  };
  await send('Page.enable');

  for (const code of codes) {
    const txt = strip(fs.readFileSync(DIR + code + '.html', 'utf8'));
    const key = txt.slice(0, 28);
    const key2 = txt.slice(0, 55);
    try {
      await send('Page.navigate', { url: 'https://payhip.com/b/' + code + '?v=' + Date.now() });
      for (let t = 0; t < 20; t++) { await sleep(900); if (String(await ev('document.readyState')) === 'complete') break; }
      await sleep(800);
      const r = await ev(`(function(){var t=document.body.innerText.replace(/\\s+/g,' ');
        var k=${JSON.stringify(key)}, k2=${JSON.stringify(key2)};
        var h1=document.querySelector('h1');
        return 'H1='+(h1?h1.innerText.trim().slice(0,50):'-')+' |NEW='+(t.indexOf(k2)>=0?'OK':(t.indexOf(k)>=0?'PARTIAL':'MISS'))+' |OLDCODE='+(/EARLY(25|40)/.test(t)?'FOUND':'none')+' |len='+t.length})()`);
      console.log(code + ' ' + r);
    } catch (e) { console.log(code + ' ERR ' + e.message); }
  }
  w.close(); process.exit(0);
})().catch(e => { console.log('FATAL ' + e.message); process.exit(1); });

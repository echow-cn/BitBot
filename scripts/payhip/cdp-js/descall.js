// descall.js <code> <code> ...   —— 逐个替换商品描述并保存
const fs = require('fs');
const B = 'http://127.0.0.1:9222';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const codes = process.argv.slice(2);
const DIR = 'C:\\Users\\We\\projects\\weestore\\scripts\\desc\\';

(async () => {
  const list = await (await fetch(B + '/json/list')).json();
  let pg = list.find(x => x.type === 'page' && x.url.indexOf('/products') >= 0) || list.find(x => x.type === 'page' && /payhip\.com/.test(x.url));
  if (!pg) { console.log('NOTAB'); process.exit(0); }
  const w = new WebSocket(pg.webSocketDebuggerUrl);
  let i = 0; const p = {};
  w.onmessage = e => { const d = JSON.parse(e.data); if (d.id && p[d.id]) { p[d.id](d); delete p[d.id]; } };
  await new Promise(r => w.onopen = r);
  const send = (m, a = {}) => new Promise((res, rej) => {
    const k = ++i; p[k] = d => d.error ? rej(new Error(m + ':' + JSON.stringify(d.error).slice(0, 160))) : res(d.result);
    w.send(JSON.stringify({ id: k, method: m, params: a }));
    setTimeout(() => { if (p[k]) { delete p[k]; rej(new Error('timeout ' + m)); } }, 45000);
  });
  const ev = async z => {
    const r = await send('Runtime.evaluate', { expression: z, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) return 'EXC:' + JSON.stringify(r.exceptionDetails).slice(0, 200);
    const v = r.result.value; return typeof v === 'string' ? v : JSON.stringify(v);
  };
  await send('Page.enable');

  for (const code of codes) {
    const html = fs.readFileSync(DIR + code + '.html', 'utf8');
    const payload = JSON.stringify(html);
    console.log('=== ' + code);
    try {
      await send('Page.navigate', { url: 'https://payhip.com/product/edit/' + code });
      let ok = 0;
      for (let t = 0; t < 20; t++) { await sleep(1000); if (String(await ev('!!document.querySelector(".ql-editor")')) === 'true') { ok = 1; break; } }
      if (!ok) { console.log('  EDITOR_TIMEOUT url=' + await ev('location.href')); continue; }
      console.log('  SET=' + await ev(`(function(){var el=document.querySelector('.ql-editor');
        el.innerHTML=${payload};
        el.dispatchEvent(new Event('input',{bubbles:true}));
        return 'len='+el.innerText.length})()`));
      await sleep(1200);
      console.log('  SYNC=' + await ev(`(function(){var d=document.querySelector('input[name=p_desc]');var el=document.querySelector('.ql-editor');
        return 'descField='+(d?d.value.length:0)+' editor='+el.innerHTML.length})()`));
      console.log('  SAVE=' + await ev(`(function(){var b=[].slice.call(document.querySelectorAll('input[type=submit],button[type=submit],.js-save-button')).filter(function(x){return /Save/i.test(x.value||x.innerText||'')&&!x.disabled});
        if(!b.length)return 'NOSAVE';b[0].click();return 'CLICKED'})()`));
      for (let t = 0; t < 20; t++) { await sleep(1500); if (String(await ev('location.href')).indexOf('/products') >= 0) break; }
      console.log('  AFTER=' + await ev('location.href'));
      await sleep(1000);
    } catch (e) { console.log('  ERR ' + e.message); }
  }
  w.close(); process.exit(0);
})().catch(e => { console.log('FATAL ' + e.message); process.exit(1); });

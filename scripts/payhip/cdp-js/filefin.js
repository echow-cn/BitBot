// filefin.js <code> <keepRegex> —— 删除不匹配的旧交付包行并保存
const B = 'http://127.0.0.1:9222';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const [,, code, keep] = process.argv;

(async () => {
  const list = await (await fetch(B + '/json/list')).json();
  let pg = list.find(x => x.type === 'page' && x.url.indexOf('/product/edit/' + code) >= 0) || list.find(x => x.type === 'page' && /payhip\.com/.test(x.url));
  const w = new WebSocket(pg.webSocketDebuggerUrl);
  let i = 0; const p = {};
  w.onmessage = e => { const d = JSON.parse(e.data); if (d.id && p[d.id]) { p[d.id](d); delete p[d.id]; } };
  await new Promise(r => w.onopen = r);
  const send = (m, a = {}) => new Promise((res, rej) => {
    const k = ++i; p[k] = d => d.error ? rej(new Error(m + ':' + JSON.stringify(d.error).slice(0, 160))) : res(d.result);
    w.send(JSON.stringify({ id: k, method: m, params: a }));
    setTimeout(() => { if (p[k]) { delete p[k]; rej(new Error('timeout ' + m)); } }, 60000);
  });
  const ev = async z => {
    const r = await send('Runtime.evaluate', { expression: z, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) return 'EXC:' + JSON.stringify(r.exceptionDetails).slice(0, 200);
    const v = r.result.value; return typeof v === 'string' ? v : JSON.stringify(v);
  };
  const rows = `(function(){return [].slice.call(document.querySelectorAll('.js-upload-digital-file-row')).map(function(r){var f=r.querySelector('.js-file-name-input');return (f?f.value:'?')}).join(',')})()`;
  await send('Page.enable');
  if (String(await ev('!!document.querySelector(".js-upload-digital-file-row")')) !== 'true') {
    await send('Page.navigate', { url: 'https://payhip.com/product/edit/' + code });
    for (let t = 0; t < 25; t++) { await sleep(1000); if (String(await ev('!!document.querySelector(".js-upload-digital-file-row")')) === 'true') break; }
    await sleep(1500);
  }
  console.log('ROWS=' + await ev(rows));
  console.log('DEL=' + await ev(`(function(){var re=new RegExp(${JSON.stringify(keep)});
    var rows=[].slice.call(document.querySelectorAll('.js-upload-digital-file-row'));
    var old=rows.filter(function(r){var f=r.querySelector('.js-file-name-input');return f&&!re.test(f.value)});
    var n=0;old.forEach(function(r){var b=r.querySelector('.js-uploaddelete');if(b){b.click();n++}});return 'deleted '+n})()`));
  await sleep(4500);
  console.log('ROWS_NOW=' + await ev(rows));
  console.log('SAVE=' + await ev(`(function(){var b=[].slice.call(document.querySelectorAll('input[type=submit],button[type=submit],.js-save-button')).filter(function(x){return /Save/i.test(x.value||x.innerText||'')&&!x.disabled});
    if(!b.length)return 'NOSAVE';b[0].click();return 'CLICKED'})()`));
  for (let t = 0; t < 25; t++) { await sleep(1500); if (String(await ev('location.href')).indexOf('/products') >= 0) break; }
  console.log('AFTER_SAVE=' + await ev('location.href'));
  w.close(); process.exit(0);
})().catch(e => { console.log('ERR ' + e.message); process.exit(1); });

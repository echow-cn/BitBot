// relimg.js <code> <file...> —— 清空商品图并上传新图后保存
const B = 'http://127.0.0.1:9222';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const args = process.argv.slice(2);
const code = args[0];
const files = args.slice(1);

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
    setTimeout(() => { if (p[k]) { delete p[k]; rej(new Error('timeout ' + m)); } }, 90000);
  });
  const ev = async z => {
    const r = await send('Runtime.evaluate', { expression: z, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) return 'EXC:' + JSON.stringify(r.exceptionDetails).slice(0, 200);
    const v = r.result.value; return typeof v === 'string' ? v : JSON.stringify(v);
  };
  const cnt = `(function(){var z=document.querySelectorAll('.js-preview-images-zone .preview-image');
    var o=[];for(var i=0;i<z.length;i++){var im=z[i].querySelector('.image-zone img');o.push(im?im.src.slice(-18):'-')}
    return z.length+'|'+o.join(',')})()`;
  await send('Page.enable'); await send('DOM.enable');

  await send('Page.navigate', { url: 'https://payhip.com/product/edit/' + code });
  let ok = 0;
  for (let t = 0; t < 25; t++) { await sleep(1000); if (String(await ev('!!document.querySelector(".js-preview-images-zone")')) === 'true') { ok = 1; break; } }
  if (!ok) { console.log(code + ' LOAD_TIMEOUT ' + await ev('location.href')); process.exit(0); }
  await sleep(1500);
  console.log(code + ' OLD=' + await ev(cnt));

  const ids = await ev(`(function(){var z=document.querySelectorAll('.js-preview-images-zone .js-image-cancel');var o=[];for(var i=0;i<z.length;i++)o.push(z[i].getAttribute('data-no'));return o.join(',')})()`);
  if (ids) { console.log('  REM=' + await ev(`(function(){var ids=${JSON.stringify(String(ids))}.split(',');
    var n=0;ids.forEach(function(id){var b=document.querySelector('.js-image-cancel[data-no="'+id+'"]');if(b){b.click();n++}});return 'clicked '+n})()`)); await sleep(3500); }
  console.log('  AFTER_REM=' + await ev(cnt));

  const doc = await send('DOM.getDocument', { depth: -1 });
  const q = await send('DOM.querySelector', { nodeId: doc.root.nodeId, selector: '#upload_product_images_box input[type=file]' });
  if (!q.nodeId) { console.log('  NOINPUT'); process.exit(0); }
  await send('DOM.setFileInputFiles', { nodeId: q.nodeId, files });
  for (let t = 0; t < 60; t++) {
    await sleep(1000);
    const n = +(String(await ev(cnt)).split('|')[0]);
    if (n >= files.length) { await sleep(3000); break; }
    if (t % 15 === 14) console.log('  ..upload ' + (t + 1) + 's n=' + n);
  }
  console.log('  UP=' + await ev(cnt));

  console.log('  SAVE=' + await ev(`(function(){var b=[].slice.call(document.querySelectorAll('input[type=submit],button[type=submit],.js-save-button')).filter(function(x){return /Save/i.test(x.value||x.innerText||'')&&!x.disabled});
    if(!b.length)return 'NOSAVE';b[0].click();return 'CLICKED'})()`));
  for (let t = 0; t < 25; t++) { await sleep(1500); if (String(await ev('location.href')).indexOf('/products') >= 0) break; }
  console.log('  AFTER_SAVE=' + await ev('location.href'));
  w.close(); process.exit(0);
})().catch(e => { console.log('ERR ' + e.message); process.exit(1); });

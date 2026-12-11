// upload.js <urlMatch> <cssSelector> <file...> —— 向指定 file input 注入文件并等待上传完成
const B = 'http://127.0.0.1:9222';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const [,, match, sel, ...files] = process.argv;

(async () => {
  const list = await (await fetch(B + '/json/list')).json();
  const pg = list.find(x => x.type === 'page' && x.url.indexOf(match) >= 0);
  if (!pg) { console.log('NOTAB'); process.exit(0); }
  const w = new WebSocket(pg.webSocketDebuggerUrl);
  let i = 0; const p = {};
  w.onmessage = e => { const d = JSON.parse(e.data); if (d.id && p[d.id]) { p[d.id](d); delete p[d.id]; } };
  await new Promise(r => w.onopen = r);
  const send = (m, a = {}) => new Promise((res, rej) => {
    const k = ++i; p[k] = d => d.error ? rej(new Error(m + ':' + JSON.stringify(d.error).slice(0, 200))) : res(d.result);
    w.send(JSON.stringify({ id: k, method: m, params: a }));
    setTimeout(() => { if (p[k]) { delete p[k]; rej(new Error('timeout ' + m)); } }, 90000);
  });
  const ev = async z => {
    const r = await send('Runtime.evaluate', { expression: z, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) return 'EXC:' + JSON.stringify(r.exceptionDetails).slice(0, 200);
    const v = r.result.value; return typeof v === 'string' ? v : JSON.stringify(v);
  };
  await send('DOM.enable');
  const st = `(function(){var z=document.querySelectorAll('.js-preview-images-zone .preview-image');
    var last=z[z.length-1];var im=last?last.querySelector('img'):null;
    return z.length+'|'+(im?im.src.slice(-60):'-')})()`;
  console.log('BEFORE=' + await ev(st));
  const doc = await send('DOM.getDocument', { depth: -1 });
  const q = await send('DOM.querySelector', { nodeId: doc.root.nodeId, selector: sel });
  if (!q.nodeId) { console.log('NOINPUT'); process.exit(0); }
  await send('DOM.setFileInputFiles', { nodeId: q.nodeId, files });
  console.log('SET=' + files.length + ' files');
  for (let t = 0; t < 40; t++) {
    await sleep(1000);
    const s = String(await ev(st));
    const n = +(s.split('|')[0]);
    if (t % 5 === 4) console.log('  wait ' + (t + 1) + 's ' + s);
    if (n >= files.length) { const last = await ev(`(function(){var z=document.querySelectorAll('.js-preview-images-zone .preview-image');return z[z.length-1].querySelector('img').src})()`); if (String(last).indexOf('blob:') < 0) { console.log('AFTER=' + s); break; } }
  }
  console.log('FINAL=' + await ev(st));
  w.close(); process.exit(0);
})().catch(e => { console.log('ERR ' + e.message); process.exit(1); });

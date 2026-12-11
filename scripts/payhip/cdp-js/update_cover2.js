const fs = require('fs');
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const PID = process.argv[2];
const COVER = process.argv[3];
const OUT = 'C:\\Users\\We\\';
(async () => {
  const list = await (await fetch('http://127.0.0.1:9222/json/list')).json();
  const t = list.find(x => /payhip\.com/.test(x.url)) || list.find(x => x.type === 'page');
  const ws = new WebSocket(t.webSocketDebuggerUrl);
  await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
  let id = 0; const pend = new Map();
  ws.onmessage = (e) => {
    const m = JSON.parse(e.data);
    if (m.id && pend.has(m.id)) { pend.get(m.id)(m.result); pend.delete(m.id); }
    if (m.method === 'Page.javascriptDialogOpening') {
      ws.send(JSON.stringify({ id: ++id, method: 'Page.handleJavaScriptDialog', params: { accept: true } }));
    }
  };
  const send = (method, params = {}) => new Promise(r => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
  const ev = async (e) => (await send('Runtime.evaluate', { returnByValue: true, awaitPromise: true, expression: e })).result.value;
  const evObj = async (e) => (await send('Runtime.evaluate', { returnByValue: false, expression: e })).result;
  await send('Page.enable'); await send('Runtime.enable'); await send('DOM.enable');

  const log = [];
  await send('Page.navigate', { url: 'https://payhip.com/product/edit/' + PID });
  await sleep(12000);
  log.push('nav:' + await ev('document.title'));
  log.push('before:' + await ev(`JSON.stringify([...document.querySelectorAll('.js-preview-image img')].map(i=>i.src))`));

  // remove all existing preview images
  for (let k = 0; k < 3; k++) {
    const r = await ev(`(() => { const b=document.querySelector('.js-image-cancel'); if(!b) return 'NONE'; b.click(); return 'OK'; })()`);
    log.push('rm' + k + ':' + r);
    if (r === 'NONE') break;
    await sleep(2500);
  }
  log.push('left:' + await ev(`document.querySelectorAll('.js-preview-image').length`));

  const cv = await evObj(`document.querySelectorAll('input[type=file]')[1]`);
  if (!cv || !cv.objectId) log.push('NOINPUT');
  else {
    const r = await send('DOM.setFileInputFiles', { files: [COVER], objectId: cv.objectId });
    log.push('setfiles:' + (r.error ? JSON.stringify(r.error).slice(0, 120) : 'ok'));
  }

  // poll for uploaded image
  let ok = false;
  for (let i = 0; i < 20; i++) {
    await sleep(2000);
    const st = await ev(`JSON.stringify([...document.querySelectorAll('.js-preview-image img')].map(i=>i.src))`);
    const arr = JSON.parse(st);
    if (arr.some(s => /amazonaws\.com/.test(s))) { log.push('uploaded@' + (i * 2) + 's:' + st.slice(0, 200)); ok = true; break; }
    if (i === 19) log.push('timeout:' + st);
  }

  const s1 = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
  fs.writeFileSync(OUT + 'pk_cv_' + PID + '.png', Buffer.from(s1.data, 'base64'));
  if (!ok) { fs.writeFileSync(OUT + 'pk_cv_' + PID + '.json', JSON.stringify(log, null, 1), 'utf8'); console.log('FAIL_UPLOAD ' + PID); process.exit(0); }

  const clicked = await ev(`(() => { const b=document.querySelector('#addsubmit')||document.querySelector('.js-save-button'); if(!b) return 'NOBTN'; b.click(); return 'CLICKED'; })()`);
  log.push('save:' + clicked);
  await sleep(12000);
  log.push('after:' + await ev(`JSON.stringify({url:location.href,body:document.body.innerText.slice(0,120).replace(/\\n/g,' ')})`));

  // verify by reopening edit page
  await send('Page.navigate', { url: 'https://payhip.com/product/edit/' + PID });
  await sleep(11000);
  log.push('verify:' + await ev(`JSON.stringify([...document.querySelectorAll('.js-preview-image img')].map(i=>i.src))`));
  const s2 = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
  fs.writeFileSync(OUT + 'pk_cv_after_' + PID + '.png', Buffer.from(s2.data, 'base64'));
  fs.writeFileSync(OUT + 'pk_cv_' + PID + '.json', JSON.stringify(log, null, 1), 'utf8');
  console.log('DONE ' + PID);
  process.exit(0);
})();

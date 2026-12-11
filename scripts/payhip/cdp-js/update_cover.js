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
  await sleep(11000);
  log.push('nav:' + await ev('document.title'));

  const before = await ev(`JSON.stringify([...document.querySelectorAll('.js-preview-image img')].map(i=>i.src))`);
  log.push('before:' + before.slice(0, 300));

  // remove existing cover(s)
  const removed = await ev(`(() => {
    const hot = document.querySelector('.js-image-cancel');
    if(!hot) return 'NOCANCEL';
    hot.click();
    return 'CLICKED';
  })()`);
  log.push('remove:' + removed);
  await sleep(3000);
  log.push('afterRemove:' + await ev(`document.querySelectorAll('.js-preview-image').length`));

  // upload new cover
  const cv = await evObj(`document.querySelectorAll('input[type=file]')[1]`);
  if (!cv || !cv.objectId) { log.push('NOINPUT'); }
  else {
    const r = await send('DOM.setFileInputFiles', { files: [COVER], objectId: cv.objectId });
    log.push('setfiles:' + (r.error ? JSON.stringify(r.error).slice(0, 100) : 'ok'));
  }
  await sleep(9000);
  log.push('afterUpload:' + await ev(`JSON.stringify([...document.querySelectorAll('.js-preview-image img')].map(i=>i.src.slice(-50)))`));

  const s1 = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
  fs.writeFileSync(OUT + 'pk_cv_' + PID + '.png', Buffer.from(s1.data, 'base64'));

  // save
  const clicked = await ev(`(() => {
    const b = document.querySelector('#addsubmit') || document.querySelector('.js-save-button');
    if(!b) return 'NOBTN';
    b.click(); return 'CLICKED';
  })()`);
  log.push('save:' + clicked);
  await sleep(12000);

  log.push('after:' + await ev(`JSON.stringify({url:location.href,title:document.title,msg:(document.body.innerText.match(/(saved|updated|error|required|invalid)[^\\n]{0,60}/i)||[''])[0]})`));
  const s2 = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
  fs.writeFileSync(OUT + 'pk_cv_after_' + PID + '.png', Buffer.from(s2.data, 'base64'));
  fs.writeFileSync(OUT + 'pk_cv_' + PID + '.json', JSON.stringify(log, null, 1), 'utf8');
  console.log('DONE ' + PID);
  process.exit(0);
})();

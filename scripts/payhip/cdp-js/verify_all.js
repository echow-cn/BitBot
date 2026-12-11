const fs = require('fs');
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const PIDS = ['UxyYv', 'joFw8', 'ay7KG', 'oMmHk', 'AXECD'];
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
  const res = {};
  for (const pid of PIDS) {
    await send('Page.navigate', { url: 'https://payhip.com/product/edit/' + pid });
    await sleep(10000);
    res[pid] = await ev(`(() => {
      const im = document.querySelector('.js-preview-image img');
      const name = (document.querySelector('input[name=p_name]')||{}).value || '';
      return JSON.stringify({name, src: im?im.src:'', nw: im?im.naturalWidth:0, nh: im?im.naturalHeight:0, count: document.querySelectorAll('.js-preview-image').length});
    })()`);
    const s = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
    fs.writeFileSync('C:\\Users\\We\\pk_v_' + pid + '.png', Buffer.from(s.data, 'base64'));
  }
  fs.writeFileSync('C:\\Users\\We\\pk_verify.json', JSON.stringify(res, null, 1), 'utf8');
  console.log('OK');
  process.exit(0);
})();

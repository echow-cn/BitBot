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
    await send('Page.navigate', { url: 'https://payhip.com/b/' + pid });
    await sleep(9000);
    res[pid] = await ev(`(() => {
      const og = document.querySelector('meta[property="og:image"]');
      const big = [...document.querySelectorAll('img')].filter(i=>i.naturalWidth>=800).map(i=>i.naturalWidth+'x'+i.naturalHeight+' '+i.src);
      return JSON.stringify({url:location.href, title:document.title, og: og?og.content:'', big: big.slice(0,3)});
    })()`);
    const s = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
    fs.writeFileSync('C:\\Users\\We\\pub_' + pid + '.png', Buffer.from(s.data, 'base64'));
  }
  fs.writeFileSync('C:\\Users\\We\\pub_verify.json', JSON.stringify(res, null, 1), 'utf8');
  console.log('OK');
  process.exit(0);
})();

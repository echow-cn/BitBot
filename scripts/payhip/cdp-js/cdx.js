// cdx.js — Chrome CDP 通用执行器
// 用法:
//   node cdx.js nav  <urlSubstr> <url> [waitMs]
//   node cdx.js ev   <urlSubstr> <exprFile>
//   node cdx.js shot <urlSubstr> <pngPath>
//   node cdx.js file <urlSubstr> <selector> <path1> [path2] ...
//   node cdx.js info <urlSubstr>
const fs = require('fs');
const B = 'http://127.0.0.1:9222';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const [, , cmd, arg1, arg2, ...rest] = process.argv;

async function getPages() {
  const r = await fetch(B + '/json/list');
  return await r.json();
}

function attach(pg) {
  const w = new WebSocket(pg.webSocketDebuggerUrl);
  let id = 0; const pend = {};
  w.onmessage = e => { const d = JSON.parse(e.data); if (d.id && pend[d.id]) { pend[d.id](d); delete pend[d.id]; } };
  const ready = new Promise(res => { w.onopen = res; });
  const send = (m, p = {}) => new Promise((res, rej) => {
    const k = ++id; pend[k] = d => { if (d.error) rej(new Error(m + ':' + JSON.stringify(d.error))); else res(d.result); };
    w.send(JSON.stringify({ id: k, method: m, params: p }));
    setTimeout(() => { if (pend[k]) { delete pend[k]; rej(new Error('timeout ' + m)); } }, 60000);
  });
  return { w, ready, send };
}

async function pick(match) {
  const list = await getPages();
  const pg = list.find(x => x.type === 'page' && x.url.indexOf(match) >= 0);
  return pg || null;
}

async function evExpr(c, expr) {
  const r = await c.send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
  if (r.exceptionDetails) return 'EXC:' + JSON.stringify(r.exceptionDetails).slice(0, 500);
  const v = r.result.value;
  return typeof v === 'string' ? v : JSON.stringify(v);
}

(async () => {
  try {
    if (cmd === 'nav') {
      const url = arg2, wait = +(rest[0] || 6000);
      let pg = await pick(arg1);
      if (!pg) {
        const r = await fetch(B + '/json/new?' + encodeURIComponent(url), { method: 'PUT' });
        pg = await r.json();
        console.log('NEWTAB ' + pg.id);
      }
      const c = attach(pg); await c.ready;
      await c.send('Page.enable');
      await c.send('Page.navigate', { url });
      await sleep(wait);
      console.log('URL=' + await evExpr(c, 'location.href'));
      console.log('TITLE=' + await evExpr(c, 'document.title'));
      c.w.close(); process.exit(0);
    }
    if (cmd === 'info') {
      const pg = await pick(arg1);
      if (!pg) { console.log('NOTAB'); process.exit(0); }
      const c = attach(pg); await c.ready;
      console.log('ID=' + pg.id + ' URL=' + await evExpr(c, 'location.href') + ' TITLE=' + await evExpr(c, 'document.title'));
      c.w.close(); process.exit(0);
    }
    if (cmd === 'ev') {
      const pg = await pick(arg1);
      if (!pg) { console.log('NOTAB'); process.exit(0); }
      const expr = fs.readFileSync(arg2, 'utf8');
      const c = attach(pg); await c.ready;
      console.log(await evExpr(c, expr));
      c.w.close(); process.exit(0);
    }
    if (cmd === 'shot') {
      const pg = await pick(arg1);
      if (!pg) { console.log('NOTAB'); process.exit(0); }
      const c = attach(pg); await c.ready;
      await c.send('Page.bringToFront').catch(() => { });
      const r = await c.send('Page.captureScreenshot', { format: 'png' });
      fs.writeFileSync(arg2, Buffer.from(r.data, 'base64'));
      console.log('SHOT=' + arg2);
      c.w.close(); process.exit(0);
    }
    if (cmd === 'file') {
      const pg = await pick(arg1);
      if (!pg) { console.log('NOTAB'); process.exit(0); }
      const c = attach(pg); await c.ready;
      await c.send('DOM.enable');
      const doc = await c.send('DOM.getDocument', { depth: -1 });
      let q;
      try { q = await c.send('DOM.querySelector', { nodeId: doc.root.nodeId, selector: arg2 }); }
      catch (e) { console.log('QSERR ' + e.message); process.exit(0); }
      if (!q || !q.nodeId) { console.log('NOINPUT'); process.exit(0); }
      const files = [arg2 === undefined ? null : null].length ? [].concat(...rest) : rest;
      await c.send('DOM.setFileInputFiles', { nodeId: q.nodeId, files: rest });
      console.log('FILES_SET ' + rest.join('|'));
      c.w.close(); process.exit(0);
    }
    console.log('BADCMD');
  } catch (e) {
    console.log('ERR ' + e.message);
    process.exit(1);
  }
})();

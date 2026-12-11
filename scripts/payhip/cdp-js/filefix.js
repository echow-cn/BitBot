// filefix.js <code> <keepRegex> —— 用真实鼠标：删除不匹配行（弹窗确认）后保存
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
    setTimeout(() => { if (p[k]) { delete p[k]; rej(new Error('timeout ' + m)); } }, 45000);
  });
  const ev = async z => {
    const r = await send('Runtime.evaluate', { expression: z, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) return 'EXC:' + JSON.stringify(r.exceptionDetails).slice(0, 160);
    const v = r.result.value; return typeof v === 'string' ? v : JSON.stringify(v);
  };
  const clickAt = async (xy) => {
    const m = String(xy).match(/(-?\d+),(-?\d+)/);
    if (!m) return false;
    const x = +m[1], y = +m[2];
    await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y });
    await sleep(150);
    await send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount: 1 });
    await sleep(60);
    await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 });
    return true;
  };
  const rowsExpr = `(function(){return [].slice.call(document.querySelectorAll('.js-upload-digital-file-row')).map(function(r){var f=r.querySelector('.js-file-name-input');return f?f.value:'?'}).join(',')})()`;
  const findByText = txt => `(function(){var t=${JSON.stringify(txt)};
    var bs=[].slice.call(document.querySelectorAll('button,a,input[type=button],input[type=submit]')).filter(function(x){
      var s=(x.innerText||x.value||'').trim(); if(s!==t)return false;
      var r=x.getBoundingClientRect(); return r.width>10&&r.height>8&&getComputedStyle(x).visibility!=='hidden'});
    if(!bs.length)return 'NOBTN'; var b=bs[bs.length-1],r=b.getBoundingClientRect();
    return Math.round(r.left+r.width/2)+','+Math.round(r.top+r.height/2)})()`;

  await send('Page.enable'); await send('Page.bringToFront').catch(() => { });
  if (String(await ev('!!document.querySelector(".js-upload-digital-file-row")')) !== 'true') {
    await send('Page.navigate', { url: 'https://payhip.com/product/edit/' + code });
    for (let t = 0; t < 30; t++) { await sleep(1000); if (String(await ev('!!document.querySelector(".js-upload-digital-file-row")')) === 'true') break; }
    await sleep(2000);
  }
  console.log('ROWS=' + await ev(rowsExpr));

  for (let round = 0; round < 4; round++) {
    const pos = await ev(`(function(){var re=new RegExp(${JSON.stringify(keep)});
      var rows=[].slice.call(document.querySelectorAll('.js-upload-digital-file-row'));
      var old=rows.filter(function(r){var f=r.querySelector('.js-file-name-input');return f&&!re.test(f.value)});
      if(!old.length)return 'NONE';
      var b=old[0].querySelector('.js-uploaddelete'); if(!b)return 'NOBTN';
      var r=b.getBoundingClientRect();
      if(r.width<2||r.height<2){old[0].scrollIntoView({block:'center'});r=b.getBoundingClientRect();}
      return Math.round(r.left+r.width/2)+','+Math.round(r.top+r.height/2)})()`);
    console.log('DELBTN[' + round + ']=' + pos);
    if (String(pos).indexOf('NONE') >= 0) break;
    if (!(await clickAt(pos))) break;
    await sleep(1800);
    const yes = await ev(findByText('Yes, delete it'));
    console.log('  YESBTN=' + yes);
    if (yes.indexOf(',') > 0) { await clickAt(yes); }
    await sleep(3000);
    console.log('  ROWS=' + await ev(rowsExpr));
  }

  console.log('SAVE=' + await ev(`(function(){var b=[].slice.call(document.querySelectorAll('input[type=submit],button[type=submit],.js-save-button')).filter(function(x){return /Save/i.test(x.value||x.innerText||'')&&!x.disabled});
    if(!b.length)return 'NOSAVE';b[0].click();return 'CLICKED'})()`));
  for (let t = 0; t < 30; t++) { await sleep(1500); if (String(await ev('location.href')).indexOf('/products') >= 0) break; }
  console.log('AFTER_SAVE=' + await ev('location.href'));
  w.close(); process.exit(0);
})().catch(e => { console.log('ERR ' + e.message); process.exit(1); });

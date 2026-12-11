// setdesc.js <urlMatch> <htmlFile> [--save]
const fs = require('fs');
const B = 'http://127.0.0.1:9222';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const [,, match, htmlPath, flag] = process.argv;
const html = fs.readFileSync(htmlPath, 'utf8');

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
    setTimeout(() => { if (p[k]) { delete p[k]; rej(new Error('timeout ' + m)); } }, 45000);
  });
  const ev = async z => {
    const r = await send('Runtime.evaluate', { expression: z, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) return 'EXC:' + JSON.stringify(r.exceptionDetails).slice(0, 300);
    const v = r.result.value; return typeof v === 'string' ? v : JSON.stringify(v);
  };

  const payload = JSON.stringify(html);
  const setRes = await ev(`(function(){
    var el=document.querySelector('.ql-editor');
    if(!el) return 'NOEDITOR';
    var q=null;
    try{ if(window.Quill&&Quill.find){q=Quill.find(el)} }catch(e){}
    if(!q&&el.__quill)q=el.__quill;
    if(q&&q.clipboard&&q.clipboard.dangerouslyPasteHTML){
      q.setSelection(0,0);
      q.clipboard.dangerouslyPasteHTML(0, ${payload}, 'api');
      return 'QUILL_PASTE len='+q.getLength();
    }
    el.innerHTML=${payload};
    el.dispatchEvent(new Event('input',{bubbles:true}));
    return 'FALLBACK_HTML len='+el.innerText.length;
  })()`);
  console.log('SET=' + setRes);
  await sleep(1500);
  console.log('CHK=' + await ev(`(function(){var el=document.querySelector('.ql-editor');var h=el?el.innerHTML:'';
    return 'htmlLen='+h.length+' textLen='+(el?el.innerText.length:0)+' head='+h.slice(0,90)})()`));

  if (flag === '--save') {
    const r = await ev(`(function(){
      var b=[].slice.call(document.querySelectorAll('input[type=submit],button[type=submit],.js-save-button')).filter(function(x){return /Save/i.test(x.value||x.innerText||'')&&!x.disabled});
      if(!b.length)return 'NOSAVE';
      b[0].click(); return 'CLICKED '+b.length;
    })()`);
    console.log('SAVE=' + r);
    await sleep(6000);
    console.log('AFTER=' + await ev(`(function(){var f=document.querySelector('.alert,.flash,.toast,.js-flash-message,.has-error .help-block');
      return 'url='+location.href+' msg='+((f&&f.innerText)||'').replace(/\\s+/g,' ').slice(0,120)})()`));
  }
  w.close(); process.exit(0);
})().catch(e => { console.log('ERR ' + e.message); process.exit(1); });

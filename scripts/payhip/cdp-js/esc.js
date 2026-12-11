const {tab,evalJs}=require('./cdp.js');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const c=await tab(/builder\/public/);
 await c.send('Input.dispatchKeyEvent',{type:'keyDown',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});
 await c.send('Input.dispatchKeyEvent',{type:'keyUp',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});
 await sleep(800);
 const r=await evalJs(c,`(()=>{
  const vis=e=>{const r=e.getBoundingClientRect();const s=getComputedStyle(e);return r.width>0&&r.height>0&&s.visibility!=='hidden'&&s.display!=='none'};
  const t=e=>((e.innerText||'')+'').trim().replace(/\\s+/g,' ');
  // click any modal close / got it
  const hits=[...document.querySelectorAll('button,[role=button],a')].filter(vis).filter(e=>/^(OK, got it|×|Cancel|Close|Done)$/.test(t(e)));
  const names=hits.map(e=>{e.click();return t(e)});
  const f=document.querySelector('iframe');
  return JSON.stringify({closed:names});
 })()`);
 console.log(r);c.close();
})();

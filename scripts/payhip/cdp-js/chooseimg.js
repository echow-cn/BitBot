const {tab,evalJs}=require('./cdp.js');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const c=await tab(/builder\/public/);
 console.log('CLICK',await evalJs(c,`(()=>{
  const vis=e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0};
  const b=[...document.querySelectorAll('button,a,div')].filter(vis).find(e=>/^Choose this image/.test((e.innerText||'').trim()));
  if(!b)return 'NF';b.click();return 'ok:'+b.innerText.trim().slice(0,30);
 })()`));
 await sleep(4000);
 console.log(await evalJs(c,`(()=>{
  const p=document.getElementById('tab-pane-settings-advanced-background');
  const img=p?[...p.querySelectorAll('img')].map(e=>e.src.slice(-40)+' '+e.naturalWidth+'x'+e.naturalHeight):[];
  const t=e=>((e.innerText||'')+'').trim().replace(/\\s+/g,' ');
  const btns=[...document.querySelectorAll('button')].filter(e=>e.getBoundingClientRect().height>0).map(t).filter(x=>/Apply Changes|Save Changes|Publish/.test(x));
  return JSON.stringify({img,btns});
 })()`));
 c.close();
})();

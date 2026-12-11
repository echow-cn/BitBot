const {tab,evalJs}=require('./cdp.js');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const c=await tab(/builder\/public/);
 console.log('PUB',await evalJs(c,`(()=>{const vis=e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0};const b=[...document.querySelectorAll('button')].filter(vis).find(e=>/^Publish$/.test((e.innerText||'').trim()));if(!b)return 'NF';b.click();return 'ok'})()`));
 await sleep(2500);
 console.log('MODAL',await evalJs(c,`(()=>{
  const vis=e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0};
  const t=e=>((e.innerText||'')+'').trim().replace(/\\s+/g,' ');
  const mods=[...document.querySelectorAll('*')].filter(e=>vis(e)&&/Are you sure|Publish now|Publish your/i.test(t(e))&&t(e).length<200).map(t).slice(0,3);
  const btns=[...document.querySelectorAll('button')].filter(vis).map(t).filter(x=>/Publish|Continue|Cancel|Yes/i.test(x)).slice(0,8);
  return JSON.stringify({mods,btns});
 })()`));
 c.close();
})();

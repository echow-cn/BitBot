const {tab,evalJs}=require('./cdp.js');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function clickBtn(c,re){
 const r=await evalJs(c,`(()=>{
  const vis=e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0};
  const b=[...document.querySelectorAll('button')].filter(vis).find(e=>${re}.test((e.innerText||'').trim()));
  if(!b)return 'NF';b.click();return 'ok';
 })()`);
 return r;
}
(async()=>{
 const c=await tab(/builder\/public/);
 console.log('APPLY',await clickBtn(c,/^Apply Changes$/));
 await sleep(4000);
 console.log('SAVE',await clickBtn(c,/^Save Changes$/));
 await sleep(6000);
 console.log(await evalJs(c,`(()=>{
  const t=e=>((e.innerText||'')+'').trim().replace(/\\s+/g,' ');
  const vis=e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0};
  const toast=[...document.querySelectorAll('*')].filter(e=>vis(e)&&/saved|published|error|fail/i.test(t(e))&&t(e).length<80).map(t).slice(0,8);
  return JSON.stringify({toast:[...new Set(toast)],body:document.body.innerText.replace(/\\s+/g,' ').slice(0,120)});
 })()`));
 c.close();
})();

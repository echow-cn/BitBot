const {tab,evalJs}=require('./cdp.js');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const c=await tab(/builder\/public/);
 console.log('CLICK',await evalJs(c,`(()=>{const b=[...document.querySelectorAll('.js-show-media-picker-button')].find(e=>e.getBoundingClientRect().height>0&&/Replace/.test(e.innerText));if(!b)return 'NF';b.click();return 'ok'})()`));
 await sleep(3000);
 console.log(await evalJs(c,`(()=>{
  const vis=e=>{const r=e.getBoundingClientRect();const s=getComputedStyle(e);return r.width>0&&r.height>0&&s.visibility!=='hidden'&&s.display!=='none'};
  const t=e=>((e.innerText||'')+'').trim().replace(/\\s+/g,' ').slice(0,80);
  const all=[...document.querySelectorAll('div')].filter(e=>vis(e)&&/modal/i.test(e.className||'')&&t(e).length>20).map(e=>e.className.toString().slice(0,40)+' :: '+t(e).slice(0,160));
  const files=[...document.querySelectorAll('input[type=file]')].map(e=>e.id+'|'+(e.className||'').toString().slice(0,20)+'|acc='+!!e.offsetParent);
  return JSON.stringify({all:all.slice(0,5),files},null,1);
 })()`));
 c.close();
})();

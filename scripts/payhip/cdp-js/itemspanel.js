const {tab,evalJs}=require('./cdp.js');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const c=await tab(/builder\/public/);
 console.log('TAB',await evalJs(c,`(()=>{const vis=e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0};const a=[...document.querySelectorAll('a,h4,li,div')].filter(vis).find(e=>e.children.length<2&&(e.innerText||'').trim()==='ITEMS'&&e.getBoundingClientRect().top<300);if(!a)return 'NF';a.click();return 'ok'})()`));
 await sleep(2000);
 console.log(await evalJs(c,`(()=>{
  const vis=e=>{const r=e.getBoundingClientRect();const s=getComputedStyle(e);return r.width>0&&r.height>0&&s.display!=='none'&&s.visibility!=='hidden'};
  const t=e=>((e.innerText||'')+'').trim().replace(/\\s+/g,' ').slice(0,45);
  const rows=[...document.querySelectorAll('[class*=accordion],[class*=collapse],[class*=item-row],[class*=js-item]')].filter(vis).slice(0,10).map(e=>{const r=e.getBoundingClientRect();return e.tagName+'.'+(e.className||'').toString().slice(0,45)+' :: '+t(e).slice(0,50)+' @'+Math.round(r.top)});
  const med=[...document.querySelectorAll('.js-media-picker-component')].map(m=>{const r=m.getBoundingClientRect();return (m.getAttribute('data-property')||'').slice(-30)+' vis='+(r.height>0)+' @'+Math.round(r.top)});
  return JSON.stringify({rows,med},null,1);
 })()`));
 c.close();
})();

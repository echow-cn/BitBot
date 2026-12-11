const {tab,evalJs}=require('./cdp.js');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const c=await tab(/builder\/public/);
 console.log('BACK',await evalJs(c,`(()=>{const vis=e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0};const b=[...document.querySelectorAll('button,a')].filter(vis).find(e=>/^Back$/.test((e.innerText||'').trim()));if(!b)return 'NF';b.click();return 'ok'})()`));
 await sleep(2500);
 console.log('ROW',await evalJs(c,`(()=>{
  const rows=[...document.querySelectorAll('.js-section')].map(e=>e.getAttribute('data-populate-data-json'));
  const g=rows.find(x=>x&&x.includes('gallery'));
  if(!g)return 'NF:'+rows.length;
  const el=[...document.querySelectorAll('.js-section')].find(e=>e.getAttribute('data-populate-data-json')===g);
  el.click();return 'ok:'+g.slice(0,60);
 })()`));
 await sleep(3000);
 console.log(await evalJs(c,`(()=>{
  const vis=e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0};
  const t=e=>((e.innerText||e.value||e.placeholder||'')+'').trim().replace(/\\s+/g,' ').slice(0,45);
  const tabs=[...document.querySelectorAll('h4')].filter(vis).map(t).filter(x=>x);
  const media=[...document.querySelectorAll('.js-media-picker-component')].map(m=>{const r=m.getBoundingClientRect();return m.getAttribute('data-property')+' vis='+(r.height>0)+' pos='+Math.round(r.top)+' img='+((m.querySelector('img')||{}).src||'').slice(-32)});
  const inputs=[...document.querySelectorAll('input[type=text],textarea')].filter(vis).map(e=>(e.value||'').slice(0,50)+'|ph='+(e.placeholder||'').slice(0,18));
  return JSON.stringify({tabs,media,inputs:inputs.slice(0,10)},null,1);
 })()`));
 c.close();
})();

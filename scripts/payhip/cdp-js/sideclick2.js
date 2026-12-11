const {tab,evalJs}=require('./cdp.js');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const c=await tab(/builder\/public/);
 const key=process.argv[2];
 const r=await evalJs(c,`(()=>{
  const rows=[...document.querySelectorAll('.js-section')];
  const t=rows.find(e=>((e.getAttribute('data-populate-data-json')||'')+'').includes('"sectionKey":"${key}"'));
  if(!t)return 'NF';t.click();return 'ok';
 })()`);
 console.log('CLICK',r);
 await sleep(3000);
 console.log(await evalJs(c,`(()=>{
  const vis=e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0};
  const t=e=>((e.innerText||e.value||e.placeholder||'')+'').trim().replace(/\\s+/g,' ').slice(0,40);
  const tabs=[...document.querySelectorAll('h4')].filter(vis).map(t).filter(x=>x);
  const media=[...document.querySelectorAll('.js-media-picker-component')].map(m=>{const r=m.getBoundingClientRect();return m.getAttribute('data-property')+' vis='+(r.height>0)+' pos='+Math.round(r.top)+' img='+((m.querySelector('img')||{}).src||'').slice(-30)});
  const inputs=[...document.querySelectorAll('input[type=text],textarea')].filter(vis).map(e=>e.value.slice(0,40)+'|ph='+(e.placeholder||'').slice(0,20));
  return JSON.stringify({tabs,media,inputs:inputs.slice(0,12)},null,1);
 })()`));
 c.close();
})();

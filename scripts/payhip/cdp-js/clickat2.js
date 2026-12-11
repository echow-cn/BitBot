const {tab,evalJs}=require('./cdp.js');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const c=await tab(/builder\/public/);
 const [x,y]=[Number(process.argv[2]),Number(process.argv[3])];
 for(const type of ['mouseMoved','mousePressed','mouseReleased'])
  await c.send('Input.dispatchMouseEvent',{type,x,y,button:type==='mouseMoved'?'none':'left',clickCount:1});
 await sleep(3500);
 console.log(await evalJs(c,`(()=>{
  const vis=e=>{const r=e.getBoundingClientRect();const s=getComputedStyle(e);return r.width>0&&r.height>0&&s.visibility!=='hidden'&&s.display!=='none'};
  const t=e=>((e.innerText||'')+'').trim().replace(/\\s+/g,' ').slice(0,60);
  const mods=[...document.querySelectorAll('.modal')].filter(vis).map(m=>m.className.toString().slice(0,30)+' :: '+t(m).slice(0,180));
  const tabs=[...document.querySelectorAll('.modal [role=tab],.modal .nav a,.modal button')].filter(vis).map(e=>t(e)).filter(x=>x).slice(0,15);
  const files=[...document.querySelectorAll('.modal input[type=file]')].map(e=>e.id+'|'+(e.className||'').toString().slice(0,25));
  return JSON.stringify({mods,tabs,files},null,1);
 })()`));
 c.close();
})();

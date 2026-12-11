const {tab,evalJs}=require('./cdp.js');
(async()=>{
 const c=await tab(/builder\/public/);
 const out=await evalJs(c,`(()=>{
  const t=[...document.querySelectorAll('*')].find(e=>e.children.length<3&&(e.innerText||'').trim()==='Header');
  if(!t)return 'NO_HEADER';
  let p=t;for(let i=0;i<4;i++){if(p.parentElement)p=p.parentElement;}
  const txt=e=>((e.innerText||'')+'').trim().replace(/\\s+/g,' ');
  const rows=[...p.querySelectorAll('*')].filter(e=>e.children.length===0&&txt(e)).map(e=>txt(e).slice(0,60));
  return JSON.stringify({cls:p.className.toString().slice(0,60),rows:[...new Set(rows)].slice(0,40)},null,1);
 })()`);
 console.log(out);c.close();
})();

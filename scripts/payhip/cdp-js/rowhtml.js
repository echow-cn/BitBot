const {tab,evalJs}=require('./cdp.js');
(async()=>{
 const c=await tab(/builder\/public/);
 const out=await evalJs(c,`(()=>{
  const t=[...document.querySelectorAll('*')].find(e=>e.children.length<3&&((e.innerText||'').trim().replace(/\\s+/g,' ')).startsWith('Prompt packs that ship re'));
  if(!t)return 'NF';
  let p=t;for(let i=0;i<3;i++)if(p.parentElement)p=p.parentElement;
  const r=t.getBoundingClientRect();
  return JSON.stringify({rect:{x:r.left|0,y:r.top|0,w:r.width|0,h:r.height|0},html:p.outerHTML.replace(/\\s+/g,' ').slice(0,900)});
 })()`);
 console.log(out);c.close();
})();

const {tab,evalJs}=require('./cdp.js');
(async()=>{
 const c=await tab(/builder\/public/);
 const out=await evalJs(c,`(()=>{
  const f=document.querySelector('iframe');if(!f)return 'NO_IFR';
  const d=f.contentDocument;
  const h=[...d.querySelectorAll('h1,h2')].find(e=>/Prompt packs that ship/.test(e.innerText));
  if(!h)return 'NO_H1';
  let sec=h;for(let i=0;i<6;i++){if(sec.parentElement)sec=sec.parentElement;}
  const attrs=e=>[...e.attributes].map(a=>a.name+'='+a.value.slice(0,40)).join(' ');
  const chain=[];let e=h;for(let i=0;i<7;i++){chain.push(e.tagName+'.'+(e.className||'').toString().slice(0,40)+' ['+attrs(e).slice(0,120)+']');if(e.parentElement)e=e.parentElement;else break;}
  const editBtns=[...d.querySelectorAll('[class*=edit],[data-action],[title]')].map(x=>x.tagName+'.'+(x.className||'').toString().slice(0,30)+' title='+(x.getAttribute('title')||'')+' act='+(x.getAttribute('data-action')||'')).slice(0,15);
  return JSON.stringify({chain,editBtns},null,1);
 })()`);
 console.log(out);c.close();
})();

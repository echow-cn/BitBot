const {tab,evalJs}=require('./cdp.js');
(async()=>{
 const c=await tab(/builder\/public/);
 console.log('URL',c.tab.url);
 const out=await evalJs(c,`(()=>{
  const txt=e=>((e.innerText||e.value||e.getAttribute('placeholder')||'')+'').trim().replace(/\\s+/g,' ').slice(0,60);
  const btns=[...document.querySelectorAll('button,a,[role=button]')].map(txt).filter(t=>t);
  const inputs=[...document.querySelectorAll('input,textarea')].map(e=>e.tagName+'['+(e.type||'')+'] ph='+txt(e)+' name='+(e.name||'')+' id='+(e.id||''));
  const imgs=[...document.querySelectorAll('img')].map(e=>e.src.slice(0,90)+' | alt='+(e.alt||'').slice(0,30)+' | '+e.naturalWidth+'x'+e.naturalHeight);
  const heads=[...document.querySelectorAll('h1,h2,h3,h4')].map(e=>e.tagName+':'+txt(e));
  return JSON.stringify({heads:heads.slice(0,40),btns:[...new Set(btns)].slice(0,80),inputs:inputs.slice(0,25),imgs:imgs.slice(0,25)},null,1);
 })()`);
 console.log(out);
 c.close();
})();

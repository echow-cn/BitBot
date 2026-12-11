const {tab,evalJs}=require('./cdp.js');
(async()=>{
 const c=await tab(/builder\/public/);
 const out=await evalJs(c,`(()=>{
  const a=[...document.querySelectorAll('a')].find(e=>(e.innerText||'').trim()==='Background');
  if(!a)return 'NF';
  const p=a.closest('.row')||a.parentElement.parentElement.parentElement;
  return JSON.stringify({aCls:(a.className||'').toString().slice(0,60),aHref:a.getAttribute('href')||'',panel:p.innerHTML.replace(/\\s+/g,' ').slice(0,700)},null,1);
 })()`);
 console.log(out);c.close();
})();

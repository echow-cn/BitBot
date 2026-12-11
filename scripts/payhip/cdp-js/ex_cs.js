(async()=>{
  const btn=[...document.querySelectorAll('a,button')].find(e=>/Add Cross-Sell/i.test(e.innerText||''));
  if(btn) btn.click();
  await new Promise(r=>setTimeout(r,2500));
  const f=document.querySelector('form');
  return JSON.stringify({
    u:location.href,
    fields:f?[...f.elements].map(e=>({n:e.name,ty:e.type,v:(e.value||'').slice(0,25),opts:e.tagName==='SELECT'?[...e.options].map(o=>o.value+'|'+o.text).slice(0,10):undefined})):[],
    txt:document.body.innerText.slice(0,900)
  });
})()

(async()=>{
  const btn=[...document.querySelectorAll('a,button')].find(e=>/Add Cross-Sell/i.test(e.innerText||''));
  if(btn) btn.click();
  await new Promise(r=>setTimeout(r,2000));
  const m=document.getElementById('add-cross-sell-modal');
  return JSON.stringify({
    fields:[...m.querySelectorAll('input,select,textarea')].map(e=>({tag:e.tagName,ty:e.type,n:e.name,cls:(e.className||'').slice(0,30),v:(e.value||'').slice(0,20)})).slice(0,25),
    btns:[...m.querySelectorAll('button,input[type=submit],a')].map(b=>((b.innerText||b.value||'').replace(/\s+/g,' ').trim()).slice(0,25)).filter(Boolean).slice(0,12)
  });
})()

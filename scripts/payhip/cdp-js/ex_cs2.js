(async()=>{
  const btn=[...document.querySelectorAll('a,button')].find(e=>/Add Cross-Sell/i.test(e.innerText||''));
  if(btn) btn.click();
  await new Promise(r=>setTimeout(r,2000));
  const items=[...document.querySelectorAll('*')].filter(e=>/ComfyUI E-commerce|20 Free Commercial Prompts|n8n Automation Templates/i.test(e.innerText||'') && e.children.length<4).slice(0,12)
    .map(e=>({tag:e.tagName,cls:(e.className||'').toString().slice(0,60),txt:(e.innerText||'').replace(/\s+/g,' ').slice(0,50),attrs:[...e.attributes].map(a=>a.name+'='+a.value.slice(0,30)).slice(0,6)}));
  return JSON.stringify({items});
})()

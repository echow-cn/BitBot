(async()=>{
 const m=document.getElementById('add-cross-sell-modal');
 if(m){ const c=[...m.querySelectorAll('a,button')].find(b=>/^\s*(Cancel|Close|×)\s*$/.test((b.innerText||'').trim())); if(c) c.click(); }
 await new Promise(r=>setTimeout(r,1500));
 const bx=document.querySelector('.modal-backdrop'); if(bx) bx.click();
 await new Promise(r=>setTimeout(r,800));
 return JSON.stringify({modalOpen:!!document.querySelector('.modal.show, #add-cross-sell-modal.show'),txt:document.body.innerText.replace(/\s+/g,' ').slice(400,1800)});
})()

(async()=>{
 const a=[...document.querySelectorAll('a,li')].filter(e=>/^Cross Selling$/i.test((e.innerText||'').trim()));
 const aEl=a.find(e=>e.tagName==='A')||a[0];
 if(!aEl) return JSON.stringify({err:'no tab'});
 aEl.click(); await new Promise(r=>setTimeout(r,3500));
 const btn=[...document.querySelectorAll('a.add-new-cross,button')].find(e=>/Add Cross-Sell/i.test(e.innerText||''));
 return JSON.stringify({url:location.href,tabTag:aEl.tagName,btnVis:btn?btn.offsetParent!==null:null,btnCls:btn?btn.className:null,txt:document.body.innerText.replace(/\s+/g,' ').slice(0,1200)});
})()

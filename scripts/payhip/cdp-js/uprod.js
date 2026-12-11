(async()=>{const s=ms=>new Promise(r=>setTimeout(r,ms));
 const w=document.querySelector('.js-url-picker-component');
 const cl=w.querySelector('.js-url-picker-clear-button');if(cl){cl.click();await s(1000)}
 const p=[...w.querySelectorAll('.url-picker-popover-list-item,button')].find(b=>/^Products$/i.test((b.innerText||'').trim()));
 if(!p)return 'NOP';p.click();await s(2500);
 const items=[...w.querySelectorAll('a,button,li,div')].filter(e=>e.offsetParent!==null&&/Free|Prompts|Templates|LoRA|Loops|Workflows|All Products/i.test(e.innerText||'')).map(e=>(e.innerText||'').replace(/\s+/g,' ').slice(0,40));
 return JSON.stringify(items.slice(0,14));
})()

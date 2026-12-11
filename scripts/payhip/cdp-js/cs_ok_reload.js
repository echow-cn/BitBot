(async()=>{
 const b=[...document.querySelectorAll('a,button')].find(e=>/^\s*OK\s*$/.test((e.innerText||'').trim())); if(b) b.click();
 await new Promise(r=>setTimeout(r,800));
 location.href='https://payhip.com/marketing?tab=cross-selling-section';
 return 'reloading';
})()

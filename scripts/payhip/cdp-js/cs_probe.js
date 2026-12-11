(()=>{
 const els=[...document.querySelectorAll('a,button,div.card,li')].filter(e=>/cross/i.test(e.innerText||''));
 return JSON.stringify({url:location.href,title:document.title,els:els.slice(0,10).map(e=>({tag:e.tagName,txt:(e.innerText||'').replace(/\s+/g,' ').slice(0,60),vis:e.offsetParent!==null,cls:(e.className||'').toString().slice(0,40)})),txt:document.body.innerText.replace(/\s+/g,' ').slice(0,600)});
})()

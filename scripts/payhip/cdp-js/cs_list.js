(async()=>{
 const tab=[...document.querySelectorAll('a,button,li,div')].find(e=>/^Cross Selling$/i.test((e.innerText||'').trim()) && e.offsetParent!==null && e.children.length<3);
 if(tab) tab.click();
 await new Promise(r=>setTimeout(r,3000));
 return JSON.stringify({url:location.href,tabFound:!!tab,txt:document.body.innerText.replace(/\s+/g,' ').slice(0,1600)});
})()

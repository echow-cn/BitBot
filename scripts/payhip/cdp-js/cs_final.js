(()=>{
 const t=document.body.innerText.replace(/\s+/g,' ');
 const i=t.indexOf('Cross Selling');
 return JSON.stringify({url:location.href,txt:t.slice(i,i+800)});
})()

(()=>{const b=document.body.innerText.replace(/\s+/g,' ');
 return JSON.stringify({btn:[...document.querySelectorAll('input[type=text]')].map(e=>e.value).filter(v=>v),top:b.slice(0,150)})})()

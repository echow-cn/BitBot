(()=>{const b=document.body.innerText.replace(/\s+/g,' ');
 const ifr=[...document.querySelectorAll('iframe')].map(f=>f.className+'|'+f.src.slice(0,70));
 return JSON.stringify({b:b.slice(0,220),ifr})})()

JSON.stringify([...document.querySelectorAll('a')].map(a=>({h:a.getAttribute('href'),t:(a.innerText||'').replace(/\s+/g,' ').trim().slice(0,30)})).filter(x=>x.h).slice(0,60))

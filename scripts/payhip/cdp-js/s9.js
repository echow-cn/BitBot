(()=>{const p=document.querySelector('.js-url-picker-popover');
 return JSON.stringify({ptxt:p?p.innerText.replace(/\s+/g,' ').slice(0,300):'nopop', links:p?[...p.querySelectorAll('a')].map(a=>(a.getAttribute('data-type')||'')+'|'+(a.innerText||'').trim().slice(0,30)):[], body:document.body.innerText.replace(/\s+/g,' ').slice(0,180)})})()

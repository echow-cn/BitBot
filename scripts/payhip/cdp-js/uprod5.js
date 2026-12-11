(()=>{const w=document.querySelector('.js-url-picker-component');
 return JSON.stringify({txt:(w.innerText||'').replace(/\s+/g,' ').slice(0,260),n:w.querySelectorAll('img').length,imgs:[...w.querySelectorAll('img')].slice(0,8).map(i=>i.src.slice(-18))})})()

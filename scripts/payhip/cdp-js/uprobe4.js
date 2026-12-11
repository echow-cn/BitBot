(()=>{const w=document.querySelector('.js-url-picker-component');
 const row=w.closest('.js-form-component-row')||w.parentElement;
 return JSON.stringify({txt:(row.innerText||'').replace(/\s+/g,' ').slice(0,400),btns:[...row.querySelectorAll('button,a')].map(b=>[(b.innerText||'').trim().slice(0,24),b.className.slice(0,26)])})})()

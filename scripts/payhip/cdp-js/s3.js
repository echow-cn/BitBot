(()=>{const w=document.querySelector('.js-url-picker-component');if(!w)return 'NOW';
 const h=w.querySelector('.url-picker-input-wrapper');if(!h)return 'NOWRAP';h.click();
 const p=document.querySelector('.url-picker-popover');
 if(!p)return 'NOPOP';
 return JSON.stringify({txt:p.innerText.replace(/\s+/g,' ').slice(0,120),items:[...p.querySelectorAll('a')].map(a=>(a.getAttribute('data-type')||'')+':'+(a.innerText||'').trim().slice(0,16))})})()

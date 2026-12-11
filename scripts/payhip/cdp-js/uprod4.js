(async()=>{const s=ms=>new Promise(r=>setTimeout(r,ms));
 const a=document.querySelector('.js-url-picker-popover-list-item-link[data-type="product"]');
 if(!a)return 'NOA';
 a.click();await s(3000);
 const wrap=document.querySelector('.js-url-picker-popover-list-wrapper');
 return JSON.stringify({txt:(wrap?wrap.innerText:'').replace(/\s+/g,' ').slice(0,300),links:[...document.querySelectorAll('.js-url-picker-popover-list-item-link')].map(x=>x.getAttribute('data-type')+':'+(x.innerText||'').trim().slice(0,20)).slice(0,12)});
})()

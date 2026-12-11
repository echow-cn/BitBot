(()=>{const a=document.querySelector('.js-url-picker-popover a[data-type="product"], .js-url-picker-popover a[data-type="products"]');
 if(!a)return JSON.stringify([...document.querySelectorAll('.js-url-picker-popover a')].map(x=>x.getAttribute('data-type')));
 a.click();return 'clicked '+a.getAttribute('data-type')+' '+(a.innerText||'').trim()})()

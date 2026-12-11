(()=>{const p=document.querySelector('.js-url-picker-popover');
 const a=[...p.querySelectorAll('a[data-type="product"]')].find(x=>/20 Free Commercial Prompts/i.test(x.innerText));
 if(!a)return 'NOFREE';
 a.click();
 const i=document.querySelector('.js-url-picker-input');
 return JSON.stringify({val:i?i.value:'-',txt:(document.querySelector('.js-url-picker-component')||{}).innerText})})()

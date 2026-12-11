(async()=>{const s=ms=>new Promise(r=>setTimeout(r,ms));
 const w=document.querySelector('.js-url-picker-component .url-picker-input-wrapper');
 if(!w)return 'NOW';
 w.click();await s(2500);
 const menus=[...document.querySelectorAll('ul.dropdown-menu,div.dropdown-menu,.url-picker-menu,.url-picker-suggestions,.js-url-picker-suggestions')].filter(e=>e.offsetParent!==null&&e.getBoundingClientRect().width>80);
 return JSON.stringify(menus.map(m=>({c:m.className.slice(0,30),n:m.querySelectorAll('li,a,div[class*=item]').length,t:(m.innerText||'').replace(/\s+/g,' ').slice(0,160)})));
})()

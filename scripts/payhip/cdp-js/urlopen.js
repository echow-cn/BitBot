(async()=>{const s=ms=>new Promise(r=>setTimeout(r,ms));
 const w=document.querySelector('.js-url-picker-component .url-picker-input-wrapper')||document.querySelector('.js-url-picker-component');
 if(!w)return 'NOWRAP';
 w.click();await s(2500);
 const dd=[...document.querySelectorAll('.dropdown-menu,.url-picker-menu,ul')].filter(e=>e.getBoundingClientRect().width>60&&e.offsetParent!==null);
 const last=dd[dd.length-1];
 return JSON.stringify({n:dd.length,html:last?last.innerHTML.replace(/\s+/g,' ').slice(0,700):'none'});
})()

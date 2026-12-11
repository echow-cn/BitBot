(async()=>{const s=ms=>new Promise(r=>setTimeout(r,ms));
 const w=document.querySelector('.js-url-picker-component');const inp=w.querySelector('.js-url-picker-input');
 inp.focus();const set=Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype,'value').set;
 set.call(inp,'https://payhip.com/WeeStore#page-section-collection');
 inp.dispatchEvent(new Event('input',{bubbles:true}));inp.dispatchEvent(new Event('change',{bubbles:true}));
 await s(2500);
 const vis=[...document.querySelectorAll('li,a,div')].filter(e=>e.offsetParent!==null&&/page-section-collection|Use this|Custom/i.test(e.innerText||'')).slice(0,6).map(e=>(e.innerText||'').replace(/\s+/g,' ').slice(0,40));
 return JSON.stringify({val:inp.value,vis});
})()

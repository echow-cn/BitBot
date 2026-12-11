(async()=>{const s=ms=>new Promise(r=>setTimeout(r,ms));
 const w=document.querySelector('.js-url-picker-component');const inp=w.querySelector('.js-url-picker-input');
 if(!inp.value){const set=Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype,'value').set;set.call(inp,'https://payhip.com/WeeStore#page-section-collection');inp.dispatchEvent(new Event('input',{bubbles:true}))}
 inp.focus();await s(300);
 const kd=(t,k,c)=>new Promise(r=>{window.__cdp=1;r()});
 // simulate Enter via keyboard events dispatched on element (may not trigger framework)
 ['keydown','keypress','keyup'].forEach(t=>inp.dispatchEvent(new KeyboardEvent(t,{key:'Enter',code:'Enter',keyCode:13,which:13,bubbles:true})));
 await s(1500);
 const txt=(w.querySelector('.js-url-picker-input-text')||{}).innerText||'';
 return JSON.stringify({val:inp.value,text:txt.replace(/\s+/g,' ').slice(0,60)});
})()

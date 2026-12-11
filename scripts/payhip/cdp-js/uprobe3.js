(async()=>{const s=ms=>new Promise(r=>setTimeout(r,ms));
 const w=document.querySelector('.js-url-picker-component');
 const cl=w.querySelector('.js-url-picker-clear-button');
 const inp=w.querySelector('.js-url-picker-input');
 if(cl){cl.click();await s(1200)}
 return JSON.stringify({disabled:inp.disabled,val:inp.value,text:(w.querySelector('.js-url-picker-input-text')||{}).innerText||'',ph:inp.placeholder});
})()

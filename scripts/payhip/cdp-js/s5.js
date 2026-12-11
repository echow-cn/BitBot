(()=>{const w=document.querySelector('.js-url-picker-component');if(!w)return 'NOW';
 const c=w.querySelector('.js-url-picker-clear-button');if(c)c.click();
 const i=w.querySelector('.js-url-picker-input');
 return JSON.stringify({dis:i?i.disabled:'-',val:i?i.value:'-',txt:w.innerText.replace(/\s+/g,' ').slice(0,40)})})()

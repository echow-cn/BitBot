(()=>{const p=document.querySelector('.js-url-picker-popover');if(!p)return 'NOPOP';
 const a=[...p.querySelectorAll('a,div,li')].find(e=>/^Products$/i.test((e.innerText||'').trim()));
 if(!a)return 'NOITEM';
 a.click();
 return JSON.stringify({after:p.innerText.replace(/\s+/g,' ').slice(0,200), links:[...p.querySelectorAll('a')].length})})()

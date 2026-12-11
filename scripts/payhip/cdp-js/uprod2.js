(async()=>{const s=ms=>new Promise(r=>setTimeout(r,ms));
 const w=document.querySelector('.js-url-picker-component');
 const pop=w.querySelector('.url-picker-popover,.js-url-picker-popover')||[...w.querySelectorAll('div')].find(d=>/url-picker-popover/.test(d.className));
 if(!pop)return 'NOPOP';
 const b=[...pop.querySelectorAll('button,a,li,div')].find(e=>/^Products$/i.test((e.innerText||'').trim()));
 if(b){b.click();await s(2500)}
 return JSON.stringify({pop:pop.className.slice(0,40),items:[...pop.querySelectorAll('button,a,li')].filter(e=>e.offsetParent!==null).map(e=>(e.innerText||'').replace(/\s+/g,' ').trim().slice(0,34)).filter(Boolean).slice(0,20)});
})()

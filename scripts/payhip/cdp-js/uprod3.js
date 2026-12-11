(async()=>{const s=ms=>new Promise(r=>setTimeout(r,ms));
 const pop=document.querySelector('.js-url-picker-popover');
 if(!pop)return 'NOPOP';
 const t0=(pop.innerText||'').replace(/\s+/g,' ').slice(0,300);
 const b=[...pop.querySelectorAll('button,a,li,div')].find(e=>/^Products$/i.test((e.innerText||'').trim()));
 if(b){b.click();await s(3000)}
 return JSON.stringify({before:t0,after:(pop.innerText||'').replace(/\s+/g,' ').slice(0,300),html:pop.innerHTML.replace(/\s+/g,' ').slice(0,500)});
})()

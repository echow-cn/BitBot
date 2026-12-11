(async()=>{const s=ms=>new Promise(r=>setTimeout(r,ms));
 const sec=[...document.querySelectorAll('.js-section')].find(e=>/Prompt packs that ship/i.test(e.innerText));
 if(sec){sec.click();await s(4500)}
 const w=document.querySelector('.js-url-picker-component');
 if(!w)return 'NOURL';
 return JSON.stringify({html:w.outerHTML.replace(/<!--[\s\S]*?-->/g,'').replace(/\s+/g,' ').slice(0,1800)});
})()

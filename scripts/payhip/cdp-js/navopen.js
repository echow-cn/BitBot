(async()=>{const s=ms=>new Promise(r=>setTimeout(r,ms));
 const c=document.querySelector('.js-navigation-menu-picker-component');
 if(!c)return 'NOCOMP';
 const b=c.querySelector('button');
 if(!b)return 'NOB';
 b.click();await s(3000);
 const html=c.innerHTML.replace(/<!--[\s\S]*?-->/g,'').replace(/\s+/g,' ');
 return JSON.stringify({cls:b.className.slice(0,50),len:html.length,html:html.slice(0,1200)});
})()

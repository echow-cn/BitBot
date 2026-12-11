(async()=>{const s=ms=>new Promise(r=>setTimeout(r,ms));
 const hdr=[...document.querySelectorAll('*')].find(e=>(e.innerText||'').trim()==='Header'&&e.children.length===0&&e.getBoundingClientRect().left>=0);
 if(!hdr)return 'NOHDR';hdr.click();await s(4000);
 const tab=document.querySelector('a[data-horizontal-tab-id="horizontal-tab-navigation-menu"]');
 if(!tab)return 'NOTAB';tab.click();await s(2500);
 const c=document.querySelector('.js-navigation-menu-picker-component');
 if(!c)return 'NOCOMP';
 const html=c.innerHTML.replace(/<!--[\s\S]*?-->/g,'').replace(/\s+/g,' ');
 return JSON.stringify({html:html.slice(0,1400)});
})()

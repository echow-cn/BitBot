(async()=>{const s=ms=>new Promise(r=>setTimeout(r,ms));
 const click=t=>{const e=[...document.querySelectorAll('*')].find(x=>(x.innerText||'').trim()===t&&x.children.length===0&&x.getBoundingClientRect().left>=0);if(e){e.click();return 1}return 0};
 click('HOME PAGE');await s(3000);
 const h=click('Header');await s(4000);
 const tab=document.querySelector('a[data-horizontal-tab-id="horizontal-tab-navigation-menu"]');
 if(tab){tab.click();await s(2500)}
 const c=document.querySelector('.js-navigation-menu-picker-component');
 if(!c)return JSON.stringify({h,tab:!!tab,txt:document.body.innerText.replace(/\n+/g,' | ').slice(0,180)});
 return JSON.stringify({h,html:c.innerHTML.replace(/<!--[\s\S]*?-->/g,'').replace(/\s+/g,' ').slice(0,1300)});
})()

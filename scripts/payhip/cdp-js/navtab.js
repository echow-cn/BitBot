(async()=>{const s=ms=>new Promise(r=>setTimeout(r,ms));
 const a=document.querySelector('a.js-horizontal-tab-link[data-horizontal-tab-id="horizontal-tab-navigation-menu"]');
 if(!a)return 'NOTAB';
 a.click();await s(2500);
 const pane=document.querySelector('#horizontal-tab-navigation-menu, .js-horizontal-tab-pane[id*=navigation]')||document.querySelector('[data-horizontal-tab-content="navigation-menu"]');
 const html=pane?pane.innerHTML:document.querySelector('.horizontal-tab-component').innerHTML;
 return (html||'').replace(/<!--[\s\S]*?-->/g,'').replace(/\s+/g,' ').slice(0,1100);
})()

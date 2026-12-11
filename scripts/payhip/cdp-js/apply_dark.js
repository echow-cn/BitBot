const {connect,openBuilder,clickByText,sleep}=require('./lib.js');
(async()=>{
 const p=await connect();await openBuilder(p);
 await clickByText(p,'Change store style');await sleep(2000);
 await clickByText(p,'Colors');await sleep(1500);
 await clickByText(p,'Switch default color scheme');await sleep(2000);
 const r1=await p.ev(`(()=>{const el=document.querySelector('.js-default-color-scheme-panel .js-color-scheme-list-item[data-color-scheme-id="darkPrimary"]');if(!el)return 'nofound';el.click();return el.className})()`);
 await sleep(1200);
 const r2=await p.ev(`(()=>{const panel=document.querySelector('.js-default-color-scheme-panel');const b=[...panel.querySelectorAll('button,a')].find(e=>/Save Changes/i.test(e.innerText||''));if(!b)return 'nosave';b.click();return 'saveclicked'})()`);
 await sleep(4000);
 const r3=await p.ev(`(()=>{const b=[...document.querySelectorAll('button,a')].filter(e=>/^Publish$/.test((e.innerText||'').trim()));if(!b.length)return 'nopub';b[b.length-1].click();return 'pubclicked'})()`);
 await sleep(6000);
 const body=await p.ev(`document.body.innerText.slice(-400)`);
 console.log(JSON.stringify({r1,r2,r3,body}));process.exit(0);
})();

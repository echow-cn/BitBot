const {connect,openBuilder,clickByText,sleep}=require('./lib.js');
(async()=>{
 const p=await connect();await openBuilder(p);
 await clickByText(p,'Add section');await sleep(3000);
 const info=await p.ev(`(()=>{const f=document.querySelector('.section-picker-iframe');const doc=f.contentDocument;
   const items=[...doc.querySelectorAll('[class*=picker],[class*=item],[class*=card]')].slice(0,25).map(e=>e.tagName+'|'+(e.className||'').toString().slice(0,60)+'|'+(e.innerText||'').replace(/\\s+/g,' ').slice(0,50));
   return JSON.stringify({items, html:doc.body.innerHTML.slice(0,1500)})
 })()`);
 p.save('picker',info);console.log(info.slice(0,3000));process.exit(0);
})();

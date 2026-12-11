const {connect,openBuilder,clickByText,sleep}=require('./lib.js');
(async()=>{
 const p=await connect();await openBuilder(p);
 console.log('style:',await clickByText(p,'Change store style'));await sleep(3000);
 console.log('themes:',await clickByText(p,'Themes'));await sleep(3000);
 const info=await p.ev(`JSON.stringify({
   panel:(document.querySelector('.js-theme-panel,.theme-panel,[class*=theme-panel]')||{}).innerText||'',
   imgs:[...document.querySelectorAll('[class*=theme] img')].map(i=>i.src.slice(0,120)).slice(0,20),
   holder:[...document.querySelectorAll('[class*=theme]')].map(e=>e.className.slice(0,50)+' :: '+(e.innerText||'').replace(/\\s+/g,' ').slice(0,150)).slice(0,25)
 })`);
 p.save('themes',info);await p.shot('themes');console.log('done');process.exit(0);
})();

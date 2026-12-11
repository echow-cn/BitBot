const {connect,openBuilder,clickByText,sleep}=require('./lib.js');
(async()=>{
 const p=await connect();await openBuilder(p);
 console.log('add:',await clickByText(p,'Add section'));await sleep(3000);
 const info=await p.ev(`JSON.stringify({
   text:document.body.innerText.slice(-2500),
   cards:[...document.querySelectorAll('[class*=section]')].map(e=>e.className.slice(0,40)+' :: '+(e.innerText||'').replace(/\\s+/g,' ').slice(0,120)).slice(0,40)
 })`);
 p.save('addsec',info);await p.shot('addsec');console.log('done');process.exit(0);
})();

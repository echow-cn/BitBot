const {connect,openBuilder,clickByText,sleep}=require('./lib.js');
(async()=>{
 const p=await connect();await openBuilder(p);
 const name=process.argv[2];
 console.log('sec:',await clickByText(p,name));await sleep(3000);
 const info=await p.ev(`JSON.stringify({
   text:document.body.innerText.slice(-2200),
   btns:[...document.querySelectorAll('button,a')].map(b=>(b.innerText||'').replace(/\\s+/g,' ').trim().slice(0,30)).filter(Boolean).slice(-50)
 })`);
 p.save('sec_'+name.replace(/\\s/g,''),info);await p.shot('sec_'+name.replace(/\\s/g,''));
 console.log('done');process.exit(0);
})();

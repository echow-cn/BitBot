const {connect,openBuilder,clickByText,sleep}=require('./lib.js');
(async()=>{
 const p=await connect();await openBuilder(p);
 await clickByText(p,'Add section');await sleep(3000);
 const info=await p.ev(`JSON.stringify({
   frames:[...document.querySelectorAll('iframe')].map(f=>({cls:f.className,src:(f.src||'').slice(0,100)})),
   inner:(()=>{const f=document.querySelector('.section-picker-iframe');try{return f.contentDocument.body.innerText.slice(0,2000)}catch(e){return 'ERR '+e.message}})()
 })`);
 p.save('addsec2',info);await p.shot('addsec2');console.log('done');process.exit(0);
})();

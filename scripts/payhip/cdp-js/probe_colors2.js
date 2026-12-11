const {connect,openBuilder,clickByText,sleep}=require('./lib.js');
(async()=>{
 const p=await connect();await openBuilder(p);
 await clickByText(p,'Change store style');await sleep(2000);
 await clickByText(p,'Colors');await sleep(2000);
 await clickByText(p,'Switch default color scheme');await sleep(2500);
 const info=await p.ev(`(()=>{const el=document.querySelector('.js-default-color-scheme-panel');return JSON.stringify({html:el?el.innerHTML.slice(0,2500):'none', frames:[...document.querySelectorAll('iframe')].map(f=>f.className)})})()`);
 p.save('pc2',info);console.log(info);process.exit(0);
})();

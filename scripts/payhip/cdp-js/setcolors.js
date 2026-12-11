const {connect,openBuilder,clickByText,sleep}=require('./lib.js');
(async()=>{
 const p=await connect();await openBuilder(p);
 await clickByText(p,'Change store style');await sleep(2000);
 await clickByText(p,'Colors');await sleep(2000);
 console.log('switch:',await clickByText(p,'Switch default color scheme'));await sleep(2500);
 const info=await p.ev(`JSON.stringify({text:document.body.innerText.slice(-800)})`);
 p.save('colorsw',info);await p.shot('colorsw');console.log(info);process.exit(0);
})();

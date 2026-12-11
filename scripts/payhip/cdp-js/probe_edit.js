const {connect,openBuilder,clickByText,sleep}=require('./lib.js');
(async()=>{
 const p=await connect();await openBuilder(p);
 await clickByText(p,'Change store style');await sleep(2000);
 await clickByText(p,'Colors');await sleep(1500);
 console.log(await clickByText(p,'Start Editing Your Colors'));await sleep(3500);
 const info=await p.ev(`(()=>{const el=document.querySelector('.js-color-scheme-editor-panel,[class*=color-scheme-editor]')||document.querySelector('#color-scheme-editor-panel');return JSON.stringify({exists:!!el,html:el?el.innerHTML.slice(0,3000):'',text:document.body.innerText.slice(-1200)})})()`);
 p.save('editcolors',info);await p.shot('editcolors');console.log(info.slice(0,3500));process.exit(0);
})();

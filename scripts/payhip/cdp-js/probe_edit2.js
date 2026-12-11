const {connect,openBuilder,clickByText,sleep}=require('./lib.js');
(async()=>{
 const p=await connect();await openBuilder(p);
 await clickByText(p,'Change store style');await sleep(2000);
 await clickByText(p,'Colors');await sleep(1500);
 await clickByText(p,'Start Editing Your Colors');await sleep(3500);
 const info=await p.ev(`(()=>{
   const labels=[...document.querySelectorAll('.js-color-setting,[class*=color-setting],li,a,div')].filter(e=>e.children.length<3 && /button|link|announcement|header/i.test((e.innerText||'')) && (e.innerText||'').length<40).slice(0,50).map(e=>e.tagName+'|'+(e.className||'').slice(0,50)+'|'+(e.innerText||'').replace(/\\s+/g,' ').slice(0,40));
   const inputs=[...document.querySelectorAll('input')].filter(i=>/color/i.test(i.type)||/color/i.test(i.className)).slice(0,20).map(i=>i.type+'|'+(i.className||'')+'|'+i.value);
   return JSON.stringify({labels,inputs,htmlHead:(document.querySelector('.js-color-scheme-edit-panel,[class*=color-scheme-editor]')||document.body).innerHTML.slice(0,1200)})
 })()`);
 p.save('ec2',info);console.log(info.slice(0,3000));process.exit(0);
})();

const {tab,evalJs}=require('./cdp.js');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const c=await tab(/builder\/public/);
 const expr=process.argv[2], file=process.argv[3];
 const r=await c.send('Runtime.evaluate',{expression:expr,returnByValue:false});
 if(!r.result||!r.result.objectId){console.log('NO_INPUT',JSON.stringify(r).slice(0,200));c.close();return;}
 try{
  await c.send('DOM.setFileInputFiles',{files:[file],objectId:r.result.objectId});
  console.log('SET_OK');
 }catch(e){console.log('ERR',JSON.stringify(e).slice(0,200));}
 await sleep(9000);
 const st=await evalJs(c,`(()=>{
  const p=document.getElementById('tab-pane-settings-advanced-background');
  const v=p?p.innerText.replace(/\\s+/g,' ').slice(0,200):'';
  const img=[...document.querySelectorAll('#tab-pane-settings-advanced-background img')].map(e=>e.src.slice(-40)+' '+e.naturalWidth+'x'+e.naturalHeight);
  return JSON.stringify({v,img});
 })()`);
 console.log('STATE',st);
 c.close();
})();

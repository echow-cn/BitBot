const {tab,evalJs}=require('./cdp.js');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const c=await tab(/builder\/public/);
 const sel=process.argv[2], file=process.argv[3];
 const r=await c.send('Runtime.evaluate',{expression:sel,returnByValue:false});
 if(!r.result||!r.result.objectId){console.log('NO_EL');c.close();return;}
 try{await c.send('DOM.setFileInputFiles',{files:[file],objectId:r.result.objectId});console.log('SET');}catch(e){console.log('ERR',JSON.stringify(e).slice(0,150));}
 await sleep(6000);
 console.log(await evalJs(c,`(()=>{
  const vis=e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0};
  const t=e=>((e.innerText||'')+'').trim().replace(/\\s+/g,' ');
  const prog=[...document.querySelectorAll('*')].filter(e=>vis(e)&&/upload|%|failed|error/i.test(t(e))&&t(e).length<80).map(t).slice(0,12);
  const imgs=[...document.querySelectorAll('img')].filter(e=>vis(e)&&/o_1k8/.test(e.src)).map(e=>e.src.slice(-38)+' '+e.naturalWidth+'x'+e.naturalHeight);
  return JSON.stringify({prog:[...new Set(prog)],imgs:imgs.slice(0,10)});
 })()`));
 c.close();
})();

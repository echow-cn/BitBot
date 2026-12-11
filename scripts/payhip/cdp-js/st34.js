const {tab,evalJs}=require('./cdp.js');
(async()=>{const c=await tab(/builder\/public/);
 await c.send('DOM.enable');await c.send('DOM.getDocument',{depth:-1,pierce:true});
 const q=await c.send('DOM.querySelectorAll',{nodeId:(await c.send('DOM.getDocument',{depth:0})).root.nodeId,selector:'input[type=file]'});
 console.log('inputs',JSON.stringify(q).slice(0,200));
 if(q.nodeIds&&q.nodeIds.length){
  const r=await c.send('DOM.setFileInputFiles',{nodeId:q.nodeIds[0],files:['C:\\Users\\We\\avatar_w.png']});
  console.log('set',JSON.stringify(r).slice(0,150));
 } else {
  // click Replace then find
  await evalJs(c,`(()=>{const b=[...document.querySelectorAll('button,a')].find(x=>(x.innerText||'').trim()==='Replace');if(b)b.click();return !!b})()`);
  await new Promise(r=>setTimeout(r,1500));
  const q2=await c.send('DOM.querySelectorAll',{nodeId:(await c.send('DOM.getDocument',{depth:0})).root.nodeId,selector:'input[type=file]'});
  console.log('after',JSON.stringify(q2).slice(0,200));
  if(q2.nodeIds&&q2.nodeIds.length){const r=await c.send('DOM.setFileInputFiles',{nodeId:q2.nodeIds[0],files:['C:\\Users\\We\\avatar_w.png']});console.log('set2',JSON.stringify(r).slice(0,150));}
 }
 await new Promise(r=>setTimeout(r,5000));
 console.log(await evalJs(c,`(()=>{const d=document.querySelectorAll('iframe')[0].contentDocument;const s=d.querySelectorAll('.section-wrapper')[2];return (s.querySelector('img').currentSrc||'').slice(-50)+' | '+document.body.innerText.replace(/\\s+/g,' ').slice(0,100)})()`));
 c.close();})();

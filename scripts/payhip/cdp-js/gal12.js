const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const BASE=process.env.CDPBASE||'http://127.0.0.1:9222';
const FILES=['C:\\Users\\We\\assets\\preview_prompt_1.png','C:\\Users\\We\\assets\\preview_prompt_2.png','C:\\Users\\We\\assets\\preview_prompt_3.png'];
(async()=>{
 const nt=await (await fetch(BASE+'/json/new?'+encodeURIComponent('https://payhip.com/builder/public'),{method:'PUT'})).json();
 await sleep(15000);
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};
 ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d.result);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async x=>{const r=await send('Runtime.evaluate',{expression:x,returnByValue:true,awaitPromise:true});return r&&r.result?r.result.value:null};
 await ev(`(()=>{const s=[...document.querySelectorAll('.js-section')].find(e=>/Inside the pack/i.test(e.innerText));s&&s.click()})()`);
 await sleep(3500);
 for(let i=0;i<3;i++){
  await ev(`(()=>{const g=document.querySelectorAll('.js-group-item')[${i}];const c=g.querySelector('.js-panel-collapse');if(c&&!c.className.includes('in'))g.querySelector('.js-panel-heading').click()})()`);
  await sleep(1200);
  await ev(`(()=>{const g=document.querySelectorAll('.js-group-item')[${i}];const b=[...g.querySelectorAll('button,a')].find(e=>(e.innerText||'').trim()==='Replace');b&&b.click()})()`);
  await sleep(3500);
  const before=await ev(`document.querySelectorAll('.media-panel-library img').length`);
  const doc=await send('DOM.getDocument',{depth:2});
  const q=await send('DOM.querySelector',{nodeId:doc.root.nodeId,selector:'.media-panel-library input[type=file]'});
  if(!q||!q.nodeId){console.log(i+' NOINPUT');continue}
  await send('DOM.setFileInputFiles',{files:[FILES[i]],nodeId:q.nodeId});
  await sleep(12000);
  console.log(i+' cnt '+before+'->'+await ev(`document.querySelectorAll('.media-panel-library img').length`));
  console.log(i+' pick '+await ev(`(()=>{const imgs=[...document.querySelectorAll('.media-panel-library img')];imgs[imgs.length-1].click();return imgs[imgs.length-1].src.slice(-20)})()`));
  await sleep(1500);
  console.log(i+' choose '+await ev(`(()=>{const b=[...document.querySelectorAll('button,a,div,span')].filter(e=>/choose this image/i.test((e.innerText||'').trim())&&e.offsetParent!==null);if(!b.length)return 'none';const t=b[b.length-1];t.scrollIntoView({block:'center'});t.click();return b.length})()`));
  await sleep(2500);
 }
 console.log('prev '+await ev(`(()=>{const f=document.querySelector('.js-preview-iframe');return JSON.stringify([...f.contentDocument.querySelectorAll('img')].filter(i=>/o_1/.test(i.src)).map(i=>i.src.split('/').pop().slice(0,14)+'|'+i.naturalWidth+'x'+i.naturalHeight))})()`));
 await fetch(BASE+'/json/close/'+nt.id);ws.close();process.exit(0);
})();

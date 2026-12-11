const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const BASE=process.env.CDPBASE||'http://127.0.0.1:9222';
const FILES=['C:\\Users\\We\\assets\\preview_prompt_1.png','C:\\Users\\We\\assets\\preview_prompt_2.png','C:\\Users\\We\\assets\\preview_prompt_3.png'];
(async()=>{
 const nt=await (await fetch(BASE+'/json/new?'+encodeURIComponent('https://payhip.com/builder/public'),{method:'PUT'})).json();
 await sleep(16000);
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};
 ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async x=>{const r=await send('Runtime.evaluate',{expression:x,returnByValue:true,awaitPromise:true});return r.result&&r.result.result&&r.result.result.value};
 const upload=async path=>{const doc=(await send('DOM.getDocument',{depth:-1,pierce:true})).result;
   const q=(await send('DOM.querySelectorAll',{nodeId:doc.root.nodeId,selector:'input[type=file]'})).result;
   for(const nid of q.nodeIds){await send('DOM.setFileInputFiles',{files:[path],nodeId:nid});}}
 await ev(`(()=>{const b=[...document.querySelectorAll('.swal2-confirm,button,a')].find(e=>/Continue editing/i.test(e.innerText||''));if(b)b.click();return 1})()`);
 await sleep(3000);
 console.log('sec '+await ev(`JSON.stringify([...document.querySelectorAll('.js-section')].map(e=>e.innerText.replace(/\\s+/g,' ').slice(0,30)))`));
 console.log('click '+await ev(`(()=>{const s=[...document.querySelectorAll('.js-section')].find(e=>/Inside the pack/i.test(e.innerText));if(!s)return 0;s.click();return 1})()`));
 await sleep(4000);
 console.log('items '+await ev(`document.querySelectorAll('.js-group-item').length`));
 for(let i=1;i<=3;i++){
  const g=`document.querySelectorAll('.js-group-item')[${i-1}]`;
  await ev(`(()=>{const g=${g};if(!g)return 0;const c=g.querySelector('.js-panel-collapse');if(c&&!c.className.includes('in'))g.querySelector('.js-panel-heading').click();return 1})()`);
  await sleep(1200);
  console.log(i+' rep '+await ev(`(()=>{const g=${g};const b=[...g.querySelectorAll('button,a')].find(e=>(e.innerText||'').trim()==='Replace');if(!b)return 0;b.click();return 1})()`));
  await sleep(3500);
  await upload(FILES[i-1]);
  await sleep(11000);
  console.log(i+' pick '+await ev(`(()=>{const imgs=[...document.querySelectorAll('.media-panel-library img')].filter(x=>/s3\\.amazonaws/.test(x.src));if(!imgs.length)return 'none';imgs[imgs.length-1].click();return imgs[imgs.length-1].src.slice(-26)})()`));
  await sleep(1800);
  console.log(i+' choose '+await ev(`(()=>{const b=[...document.querySelectorAll('button,a,div,span')].find(e=>(e.innerText||'').trim()==='Choose this image'&&e.offsetParent!==null);if(!b)return 0;b.click();return 1})()`));
  await sleep(2500);
 }
 console.log('save '+await ev(`(()=>{const b=[...document.querySelectorAll('button,a')].filter(e=>/^Save Changes$/.test((e.innerText||'').trim())&&e.offsetParent!==null);if(!b.length)return 0;b[b.length-1].click();return 1})()`));
 await sleep(6000);
 console.log('pub '+await ev(`(()=>{const b=[...document.querySelectorAll('button,a')].filter(e=>/^Publish$/.test((e.innerText||'').trim())&&e.offsetParent!==null);if(!b.length)return 0;b[0].click();return 1})()`));
 await sleep(6000);
 console.log('prev '+await ev(`(()=>{const f=document.querySelector('.js-preview-iframe');return JSON.stringify([...f.contentDocument.querySelectorAll('img')].filter(i=>/o_1/).map(i=>i.src.split('/').pop().slice(0,18)+'|'+i.naturalWidth+'x'+i.naturalHeight))})()`));
 await fetch(BASE+'/json/close/'+nt.id);ws.close();process.exit(0);
})();

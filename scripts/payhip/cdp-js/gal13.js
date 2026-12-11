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
 const click=async(x,y)=>{await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:Math.round(x),y:Math.round(y)});await sleep(300);await send('Input.dispatchMouseEvent',{type:'mousePressed',x:Math.round(x),y:Math.round(y),button:'left',clickCount:1});await send('Input.dispatchMouseEvent',{type:'mouseReleased',x:Math.round(x),y:Math.round(y),button:'left',clickCount:1});};
 const ids=async()=>JSON.parse(await ev(`JSON.stringify([...document.querySelectorAll('.media-panel-library img')].map(i=>i.src.split('/').pop()))`)||'[]');
 await ev(`(()=>{const s=[...document.querySelectorAll('.js-section')].find(e=>/Inside the pack/i.test(e.innerText));s&&s.click()})()`);
 await sleep(3500);
 for(let i=0;i<3;i++){
  await ev(`(()=>{const g=document.querySelectorAll('.js-group-item')[${i}];const c=g.querySelector('.js-panel-collapse');if(c&&!c.className.includes('in'))g.querySelector('.js-panel-heading').click()})()`);
  await sleep(1200);
  await ev(`(()=>{const g=document.querySelectorAll('.js-group-item')[${i}];const b=[...g.querySelectorAll('button,a')].find(e=>(e.innerText||'').trim()==='Replace');b&&b.click()})()`);
  await sleep(3500);
  const before=await ids();
  const doc=await send('DOM.getDocument',{depth:2});
  const q=await send('DOM.querySelector',{nodeId:doc.root.nodeId,selector:'.media-panel-library input[type=file]'});
  if(!q||!q.nodeId){console.log(i+' NOINPUT');continue}
  await send('DOM.setFileInputFiles',{files:[FILES[i]],nodeId:q.nodeId});
  let nid=null;
  for(let k=0;k<8;k++){await sleep(4000);const now=await ids();nid=now.find(x=>!before.includes(x));if(nid)break;}
  console.log(i+' new '+nid);
  if(!nid)continue;
  await ev(`(()=>{const p=document.querySelector('.media-panel-library');const it=[...p.querySelectorAll('.js-item')].find(e=>{const im=e.querySelector('img');return im&&im.src.includes('${nid}')});if(!it)return 0;it.scrollIntoView({block:'center'});return 1})()`);
  await sleep(1500);
  const pos=JSON.parse(await ev(`(()=>{const p=document.querySelector('.media-panel-library');const it=[...p.querySelectorAll('.js-item')].find(e=>{const im=e.querySelector('img');return im&&im.src.includes('${nid}')});if(!it)return 'null';const r=it.getBoundingClientRect();return JSON.stringify({x:r.left+r.width/2,y:r.top+r.height/2})})()`)||'null');
  if(!pos){console.log(i+' NOPOS');continue}
  await click(pos.x,pos.y);
  await sleep(2000);
  console.log(i+' choose '+await ev(`(()=>{const w=[...document.querySelectorAll('.js-choose-button-w')].find(e=>e.offsetParent!==null);const b=w?w.querySelector('button'):null;if(!b)return 'hidden';b.click();return 'ok'})()`));
  await sleep(3000);
 }
 console.log('save '+await ev(`(()=>{const b=[...document.querySelectorAll('button,a')].filter(e=>/^Save Changes$/.test((e.innerText||'').trim())&&e.offsetParent!==null);if(!b.length)return 0;b[b.length-1].click();return 1})()`));
 await sleep(7000);
 console.log('pub '+await ev(`(()=>{const b=[...document.querySelectorAll('button,a')].filter(e=>/^Publish$/.test((e.innerText||'').trim())&&e.offsetParent!==null);if(!b.length)return 0;b[0].click();return 1})()`));
 await sleep(9000);
 console.log('prev '+await ev(`(()=>{const f=document.querySelector('.js-preview-iframe');return JSON.stringify([...f.contentDocument.querySelectorAll('img')].filter(i=>/o_1/.test(i.src)).map(i=>i.src.split('/').pop().slice(0,14)+'|'+i.naturalWidth+'x'+i.naturalHeight))})()`));
 await fetch(BASE+'/json/close/'+nt.id);ws.close();process.exit(0);
})();

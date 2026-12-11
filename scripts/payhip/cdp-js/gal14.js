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
 const clickA=async(x,y)=>{await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:Math.round(x),y:Math.round(y)});await sleep(250);await send('Input.dispatchMouseEvent',{type:'mousePressed',x:Math.round(x),y:Math.round(y),button:'left',clickCount:1});await send('Input.dispatchMouseEvent',{type:'mouseReleased',x:Math.round(x),y:Math.round(y),button:'left',clickCount:1});};
 const ids=async()=>JSON.parse(await ev(`JSON.stringify([...document.querySelectorAll('.media-panel-library img')].map(i=>i.src.split('/').pop()))`)||'[]');
 const closePanel=async()=>{await send('Input.dispatchKeyEvent',{type:'keyDown',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});await send('Input.dispatchKeyEvent',{type:'keyUp',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});await sleep(1200);
   const open=await ev(`(()=>{const p=document.querySelector('.media-panel-library');return p?(p.className.includes('active')?1:0):0})()`);
   if(open){await ev(`(()=>{const p=document.querySelector('.media-panel-library');const c=p.querySelector('.js-panel-close,.js-close,.close');if(c){c.click();return 1}return 0})()`);await sleep(1200);}};
 await ev(`(()=>{const s=[...document.querySelectorAll('.js-section')].find(e=>/Inside the pack/i.test(e.innerText));s&&s.click()})()`);
 await sleep(3000);
 for(let i=0;i<3;i++){
  await ev(`(()=>{const g=document.querySelectorAll('.js-group-item')[${i}];const c=g.querySelector('.js-panel-collapse');if(c&&!c.className.includes('in'))g.querySelector('.js-panel-heading').click()})()`);
  await sleep(1000);
  await ev(`(()=>{const g=document.querySelectorAll('.js-group-item')[${i}];const b=[...g.querySelectorAll('button,a')].find(e=>(e.innerText||'').trim()==='Replace');b&&b.click()})()`);
  await sleep(4000);
  const before=await ids();
  const doc=await send('DOM.getDocument',{depth:2});
  const q=await send('DOM.querySelector',{nodeId:doc.root.nodeId,selector:'.media-panel-library input[type=file]'});
  if(!q||!q.nodeId){console.log(i+' NOINPUT');continue}
  await send('DOM.setFileInputFiles',{files:[FILES[i]],nodeId:q.nodeId});
  let nid=null;
  for(let k=0;k<8;k++){await sleep(4000);const now=await ids();nid=now.find(x=>!before.includes(x));if(nid)break;}
  if(!nid){console.log(i+' NOUPLOAD');continue}
  const pos=JSON.parse(await ev(`(()=>{const p=document.querySelector('.media-panel-library');const im=[...p.querySelectorAll('img')].find(x=>x.src.includes('${nid}'));if(!im)return 'null';im.scrollIntoView({block:'center'});const r=im.getBoundingClientRect();return JSON.stringify({x:r.left+r.width/2,y:r.top+r.height/2})})()`)||'null');
  if(!pos){console.log(i+' NOPOS');continue}
  await clickA(pos.x,pos.y);
  await sleep(2200);
  console.log(i+' ok '+nid.slice(0,16));
  await closePanel();
 }
 console.log('save '+await ev(`(()=>{const b=[...document.querySelectorAll('button,a')].filter(e=>/^Save Changes$/.test((e.innerText||'').trim())&&e.offsetParent!==null);if(!b.length)return 0;b[b.length-1].click();return 1})()`));
 await sleep(8000);
 console.log('pub '+await ev(`(()=>{const b=[...document.querySelectorAll('button,a')].filter(e=>/^Publish$/.test((e.innerText||'').trim())&&e.offsetParent!==null);if(!b.length)return 0;b[0].click();return 1})()`));
 await sleep(9000);
 console.log('prev '+await ev(`(()=>{const f=document.querySelector('.js-preview-iframe');return JSON.stringify([...f.contentDocument.querySelectorAll('img')].filter(i=>/o_1/.test(i.src)).slice(-3).map(i=>i.src.split('/').pop().slice(0,14)+'|'+i.naturalWidth+'x'+i.naturalHeight))})()`));
 await fetch(BASE+'/json/close/'+nt.id);ws.close();process.exit(0);
})();

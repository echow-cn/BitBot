const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const BASE=process.env.CDPBASE||'http://127.0.0.1:9222';
(async()=>{
 const code=process.argv[2], path=process.argv[3];
 const nt=await (await fetch(BASE+'/json/new?'+encodeURIComponent('https://payhip.com/product/edit/'+code),{method:'PUT'})).json();
 await sleep(11000);
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={},chooser=null;
 ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.method==='Page.fileChooserOpened'){chooser=d.params}if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async x=>{const r=await send('Runtime.evaluate',{expression:x,returnByValue:true,awaitPromise:true});return r.result&&r.result.result&&r.result.result.value};
 const ids=async()=>JSON.parse(await ev(`JSON.stringify([...document.querySelectorAll('.js-preview-image')].map(e=>{const im=[...e.querySelectorAll('img')].map(x=>x.src).find(s=>/o_1/.test(s));return im?im.slice(-16):'-'}))`)||'[]');
 for(let i=0;i<10;i++){await sleep(3000);if((await ids()).length)break;}
 const before=await ids(); console.log('BEFORE '+JSON.stringify(before));
 await send('Page.enable'); await send('DOM.enable');
 await send('Page.setInterceptFileChooserDialog',{enabled:true});
 const box=JSON.parse(await ev(`(()=>{const sh=[...document.querySelectorAll('.moxie-shim')][1];if(!sh)return 'null';sh.scrollIntoView({block:'center'});const r=sh.getBoundingClientRect();return JSON.stringify({x:r.left+r.width/2,y:r.top+r.height/2})})()`)||'null');
 if(!box){console.log('NOSHIM');process.exit(1)}
 await send('Input.dispatchMouseEvent',{type:'mousePressed',x:Math.round(box.x),y:Math.round(box.y),button:'left',clickCount:1});
 await send('Input.dispatchMouseEvent',{type:'mouseReleased',x:Math.round(box.x),y:Math.round(box.y),button:'left',clickCount:1});
 for(let i=0;i<10&&!chooser;i++)await sleep(1000);
 if(!chooser){console.log('NOCHOOSER');process.exit(1)}
 await send('DOM.setFileInputFiles',{files:[path],backendNodeId:chooser.backendNodeId});
 let after=[],newId=null;
 for(let i=0;i<15;i++){await sleep(4000);after=await ids();newId=after.find(x=>!before.includes(x));console.log('S'+(i+1)+' '+JSON.stringify(after));if(newId)break;}
 if(!newId){console.log('NOUPLOAD');process.exit(1)}
 // delete stale images (any != newId), high index first
 for(let i=after.length-1;i>=0;i--){
  const cur=await ids(); if(cur.length<=1)break;
  const idx=cur.findIndex(x=>x!==newId); if(idx<0)break;
  await ev(`(()=>{const e=document.querySelectorAll('.js-preview-image')[${idx}];e.scrollIntoView({block:'center'});return 1})()`);
  await sleep(900);
  const b=JSON.parse(await ev(`(()=>{const e=document.querySelectorAll('.js-preview-image')[${idx}];const c=e.querySelector('.js-image-cancel');c.style.display='block';const r=c.getBoundingClientRect();return JSON.stringify({x:r.left+r.width/2,y:r.top+r.height/2,w:r.width})})()`)||'null');
  if(!b||b.w<2){console.log('NOSIZE');break}
  await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:Math.round(b.x),y:Math.round(b.y)});
  await sleep(300);
  await send('Input.dispatchMouseEvent',{type:'mousePressed',x:Math.round(b.x),y:Math.round(b.y),button:'left',clickCount:1});
  await send('Input.dispatchMouseEvent',{type:'mouseReleased',x:Math.round(b.x),y:Math.round(b.y),button:'left',clickCount:1});
  await sleep(4000);
  console.log('DEL '+JSON.stringify(await ids()));
 }
 console.log('SAVE '+await ev(`(()=>{const b=[...document.querySelectorAll('button,input[type=submit]')].find(x=>/Save Changes/i.test((x.innerText||x.value||'')));if(!b)return 'NO';b.click();return 'ok'})()`));
 await sleep(14000);
 console.log('FINAL '+JSON.stringify(await ids()));
 await fetch(BASE+'/json/close/'+nt.id);ws.close();process.exit(0);
})();

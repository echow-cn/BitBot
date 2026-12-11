const {get}=require('./cdp.js');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
function conn(u){return new Promise(async res=>{const ws=new WebSocket(u);let id=0;const pend={};
 ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&pend[d.id]){pend[d.id](d.result||d.error);delete pend[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,p={})=>new Promise(r=>{const i=++id;pend[i]=r;ws.send(JSON.stringify({id:i,method:m,params:p}))});
 const ev=async x=>{const r=await send('Runtime.evaluate',{expression:x,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)return 'EXC '+JSON.stringify(r.exceptionDetails).slice(0,300);return r.result&&r.result.value};
 res({ws,send,ev});});}
async function realClick(w, expr){
  const box=await w.ev(`(()=>{const el=${expr};if(!el)return 'none';el.scrollIntoView({block:'center'});const r=el.getBoundingClientRect();return JSON.stringify({x:r.x+r.width/2,y:r.y+r.height/2})})()`);
  if(box==='none'||!box||box.startsWith('EXC'))return box;
  const b=JSON.parse(box);
  await w.send('Input.dispatchMouseEvent',{type:'mouseMoved',x:b.x,y:b.y});
  await w.send('Input.dispatchMouseEvent',{type:'mousePressed',x:b.x,y:b.y,button:'left',clickCount:1});
  await w.send('Input.dispatchMouseEvent',{type:'mouseReleased',x:b.x,y:b.y,button:'left',clickCount:1});
  return 'ok';
}
(async()=>{
 const code=process.argv[2], path=process.argv[3], submit=process.argv[4]==='1';
 const l=JSON.parse(await get('http://127.0.0.1:9222/json/list'));
 const t=l.find(x=>x.type==='page');const w=await conn(t.webSocketDebuggerUrl);
 await w.send('Page.navigate',{url:'https://payhip.com/product/edit/'+code});await sleep(9000);
 for(let i=0;i<4;i++){
   const has=await w.ev(`[...document.querySelectorAll('a.js-uploaddelete')].filter(e=>e.offsetParent!==null).length`);
   if(!has)break;
   await realClick(w,`[...document.querySelectorAll('a.js-uploaddelete')].filter(e=>e.offsetParent!==null)[0]`);
   await sleep(1800);
   const y=await realClick(w,`[...document.querySelectorAll('button,a,input')].filter(e=>e.offsetParent!==null&&/Yes, delete it/i.test((e.value||e.innerText||'')))[0]`);
   await sleep(2200);
   console.log('del',i,y);
 }
 console.log('ROWS_AFTER_DEL', await w.ev(`(()=>{const r=[...document.querySelectorAll('div,li')].filter(e=>/\\.zip|\\.pdf/i.test(e.innerText||'')&&(e.innerText||'').length<200);return r[0]?r[0].innerText.replace(/\\s+/g,' ').slice(0,120):'none'})()`));
 await w.send('DOM.enable');
 const doc=await w.send('DOM.getDocument',{depth:-1});
 const q=await w.send('DOM.querySelector',{nodeId:doc.root.nodeId,selector:'input[type=file]'});
 await w.send('DOM.setFileInputFiles',{files:[path],nodeId:q.nodeId});
 let seen='no';
 for(let i=0;i<20;i++){
   await sleep(3000);
   seen=await w.ev(`(()=>{const t=document.body.innerText;const f=t.match(/[\\w\\-]+_v[\\d\\.]+\\.zip/);return (f?f[0]:'no')+' busy:'+/uploading/i.test(t)})()`);
   if(seen.startsWith('no')===false && seen.includes('busy:false'))break;
 }
 console.log('UPLOADED', seen);
 if(submit){
   const s=await realClick(w,`document.querySelector('input[type=submit][name=edit]')`);
   await sleep(10000);
   console.log('URL2', await w.ev('location.href'));
   console.log('ROWS2', await w.ev(`(()=>{const r=[...document.querySelectorAll('div,li')].filter(e=>/\\.zip/i.test(e.innerText||'')&&(e.innerText||'').length<200);return r[0]?r[0].innerText.replace(/\\s+/g,' ').slice(0,160):'none'})()`));
 }
 w.ws.close();})();

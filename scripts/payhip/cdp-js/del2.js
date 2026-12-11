const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const code=process.argv[2], keepIdx=parseInt(process.argv[3]||'0',10);
 const nt=await (await fetch('http://127.0.0.1:9222/json/new?'+encodeURIComponent('https://payhip.com/product/edit/'+code),{method:'PUT'})).json();
 await sleep(11000);
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};
 ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async x=>{const r=await send('Runtime.evaluate',{expression:x,returnByValue:true,awaitPromise:true});return r.result&&r.result.result&&r.result.result.value};
 const list=()=>ev(`JSON.stringify([...document.querySelectorAll('.js-preview-image')].map(e=>{const im=[...e.querySelectorAll('img')].map(x=>x.src).find(s=>/o_1/.test(s));return e.className.match(/preview-show-(\\d+)/)[1]+':'+(im?im.slice(-14):'-')}))`);
 for(let i=0;i<12;i++){await sleep(4000);if((await ev(`document.querySelectorAll('.js-preview-image').length`))>=2)break;}
 console.log('BEFORE '+await list());
 const n=await ev(`document.querySelectorAll('.js-preview-image').length`);
 for(let i=n-1;i>=0;i--){
  if(i===keepIdx) continue;
  await ev(`(()=>{const e=document.querySelectorAll('.js-preview-image')[${i}];e.scrollIntoView({block:'center'});return 1})()`);
  await sleep(800);
  const b=JSON.parse(await ev(`(()=>{const e=document.querySelectorAll('.js-preview-image')[${i}];const c=e.querySelector('.js-image-cancel');c.style.display='block';const r=c.getBoundingClientRect();return JSON.stringify({x:r.left+r.width/2,y:r.top+r.height/2,w:r.width})})()`)||'null');
  if(!b||b.w<2){console.log('NOSIZE '+i);continue}
  await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:Math.round(b.x),y:Math.round(b.y)});
  await sleep(300);
  await send('Input.dispatchMouseEvent',{type:'mousePressed',x:Math.round(b.x),y:Math.round(b.y),button:'left',clickCount:1});
  await send('Input.dispatchMouseEvent',{type:'mouseReleased',x:Math.round(b.x),y:Math.round(b.y),button:'left',clickCount:1});
  await sleep(3500);
  console.log('DEL'+i+' -> '+await list());
 }
 console.log('SAVE '+await ev(`(()=>{const b=[...document.querySelectorAll('button,input[type=submit]')].find(x=>/Save Changes/i.test((x.innerText||x.value||'')));if(!b)return 'NO';b.click();return 'ok'})()`));
 await sleep(15000); await ev('location.reload()'); await sleep(8000);
 for(let i=0;i<8;i++){await sleep(5000);const l=await list();console.log('V '+l);if(JSON.parse(l).length)break;}
 await fetch('http://127.0.0.1:9222/json/close/'+nt.id);ws.close();})();

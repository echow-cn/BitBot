const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{
 const list=await (await fetch(BASE+'/json/list')).json();
 let t=list.find(z=>z.type==='page'&&/payhip\.com/.test(z.url));
 const ws=new WebSocket(t.webSocketDebuggerUrl);let id=0,p={},chooser=null;
 ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.method==='Page.fileChooserOpened')chooser=d.params;if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true,awaitPromise:true});return r&&r.result&&r.result.result?r.result.result.value:'ERR'};
 await ev(`location.href='https://payhip.com/product/edit/uT2rY'`);await sleep(13000);
 console.log('SHIMS '+await ev(`JSON.stringify([...document.querySelectorAll('.moxie-shim')].map((s,i)=>{const r=s.getBoundingClientRect();return i+':'+Math.round(r.width)+'x'+Math.round(r.height)+'@'+Math.round(r.top)}))`));
 console.log('PREVIEW '+await ev(`JSON.stringify([...document.querySelectorAll('.js-preview-image')].map(e=>{const im=[...e.querySelectorAll('img')].map(x=>x.src).find(s=>/o_1/.test(s));return im?im.slice(-14):'-'}))`));
 console.log('DESC '+await ev(`(()=>{const d=document.querySelector('input[name=description],textarea[name=description]');return d?d.value.slice(0,120):'NO'})()`));
 console.log('BTNS '+await ev(`[...document.querySelectorAll('button,input[type=submit]')].map(b=>((b.innerText||b.value||'').replace(/\\s+/g,' ').trim())).filter(Boolean).slice(-12).join(' | ')`));
 await send('Page.enable');await send('DOM.enable');await send('Page.setInterceptFileChooserDialog',{enabled:true});
 const box=JSON.parse(await ev(`(()=>{const ss=[...document.querySelectorAll('.moxie-shim')].filter(s=>{const r=s.getBoundingClientRect();return r.width>20&&r.height>20});const s=ss[0];if(!s)return 'null';s.scrollIntoView({block:'center'});const r=s.getBoundingClientRect();return JSON.stringify({x:r.left+r.width/2,y:r.top+r.height/2,w:r.width,h:r.height})})()`)||'null');
 console.log('BOX '+JSON.stringify(box));
 if(!box){ws.close();process.exit(0)}
 await send('Input.dispatchMouseEvent',{type:'mousePressed',x:Math.round(box.x),y:Math.round(box.y),button:'left',clickCount:1});
 await send('Input.dispatchMouseEvent',{type:'mouseReleased',x:Math.round(box.x),y:Math.round(box.y),button:'left',clickCount:1});
 for(let i=0;i<10&&!chooser;i++)await sleep(1000);
 console.log('CHOOSER '+(chooser?'yes':'no'));
 if(chooser){
  await send('DOM.setFileInputFiles',{files:['C:\\Users\\We\\physical-cover.png'],backendNodeId:chooser.backendNodeId});
  for(let i=0;i<12;i++){await sleep(4000);const pv=await ev(`JSON.stringify([...document.querySelectorAll('.js-preview-image')].map(e=>{const im=[...e.querySelectorAll('img')].map(x=>x.src).find(s=>/o_1/.test(s));return im?im.slice(-14):'-'}))`);console.log('P'+(i+1)+' '+pv);if(!/^\\["-\\"]$/.test(pv))break;}
 }
 ws.close();process.exit(0)})();

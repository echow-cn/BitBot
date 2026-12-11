const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const code=process.argv[2], path=process.argv[3];
 const nt=await (await fetch('http://127.0.0.1:9222/json/new?'+encodeURIComponent('https://payhip.com/product/edit/'+code),{method:'PUT'})).json();
 await sleep(8500);
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={},chooser=null;
 ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.method==='Page.fileChooserOpened'){chooser=d.params;console.log('EVT chooser')} if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async x=>{const r=await send('Runtime.evaluate',{expression:x,returnByValue:true,awaitPromise:true});return r.result&&r.result.result&&r.result.result.value};
 const st=()=>ev(`(()=>{const z=[...document.querySelectorAll('.js-preview-image img')];return JSON.stringify(z.map(i=>i.src.replace('https://pe56d.s3.amazonaws.com/','').slice(0,24)))})()`);
 await send('Page.enable'); await send('DOM.enable');
 await send('Page.setInterceptFileChooserDialog',{enabled:true});
 console.log('S0 '+await st());
 // click the moxie shim overlay for image input (index1)
 const box=JSON.parse(await ev(`(()=>{const sh=[...document.querySelectorAll('.moxie-shim')][1];if(!sh)return 'null';sh.scrollIntoView({block:'center'});const r=sh.getBoundingClientRect();return JSON.stringify({x:r.left+r.width/2,y:r.top+r.height/2})})()`)||'null');
 if(!box){console.log('NOSHIM');process.exit(1)}
 await send('Input.dispatchMouseEvent',{type:'mousePressed',x:Math.round(box.x),y:Math.round(box.y),button:'left',clickCount:1});
 await send('Input.dispatchMouseEvent',{type:'mouseReleased',x:Math.round(box.x),y:Math.round(box.y),button:'left',clickCount:1});
 for(let i=0;i<8&&!chooser;i++)await sleep(1000);
 if(!chooser){console.log('NOCHOOSER');process.exit(1)}
 await send('DOM.setFileInputFiles',{files:[path],backendNodeId:chooser.backendNodeId});
 for(let i=0;i<12;i++){await sleep(4000);console.log('S'+(i+1)+' '+await st());}
 console.log('SAVE '+await ev(`(()=>{const b=[...document.querySelectorAll('button,input[type=submit]')].find(x=>/Save Changes/i.test((x.innerText||x.value||'')));if(!b)return 'NO';b.scrollIntoView({block:'center'});b.click();return 'clicked'})()`));
 await sleep(15000);
 await ev('location.reload()'); await sleep(10000);
 console.log('FINAL '+await st());
 await fetch('http://127.0.0.1:9222/json/close/'+nt.id);ws.close();})();

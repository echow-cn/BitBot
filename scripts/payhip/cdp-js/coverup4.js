const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const code=process.argv[2], path=process.argv[3];
 const nt=await (await fetch('http://127.0.0.1:9222/json/new?'+encodeURIComponent('https://payhip.com/product/edit/'+code),{method:'PUT'})).json();
 await sleep(8500);
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};
 ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async x=>{const r=await send('Runtime.evaluate',{expression:x,returnByValue:true,awaitPromise:true});return r.result&&r.result.result&&r.result.result.value};
 const st=()=>ev(`(()=>{const z=document.querySelectorAll('.js-preview-image');return JSON.stringify({zone:z.length,ids:[...z].map(e=>{const i=e.querySelector('img');return (i?i.src:'?').replace('https://pe56d.s3.amazonaws.com/','').slice(0,20)})})})()`);
 console.log('S0 '+await st());
 await send('DOM.enable');
 const doc=await send('DOM.getDocument',{depth:-1});
 const all=await send('DOM.querySelectorAll',{nodeId:doc.result.root.nodeId,selector:'input[type=file]'});
 console.log('NINPUT '+all.result.nodeIds.length);
 await send('DOM.setFileInputFiles',{files:[path],nodeId:all.result.nodeIds[1]});
 for(let i=0;i<12;i++){await sleep(4000);const s=await st();console.log('S'+(i+1)+' '+s);if(/"zone":1/.test(s)&&!/blob|base64/.test(s)){if(i>=1)break;}}
 console.log('SAVE '+await ev(`(()=>{const b=[...document.querySelectorAll('button,input[type=submit]')].find(x=>/Save Changes/i.test((x.innerText||x.value||'')));if(!b)return 'NO';b.scrollIntoView({block:'center'});b.click();return 'clicked'})()`));
 await sleep(15000);
 await ev('location.reload()'); await sleep(10000);
 console.log('FINAL '+await st());
 await fetch('http://127.0.0.1:9222/json/close/'+nt.id);ws.close();})();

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
 const imgs=()=>ev(`JSON.stringify([...document.images].filter(i=>/o_1|assets|product/i.test(i.src)&&i.width>120).map(i=>i.src.slice(-40)+' '+i.width))`);
 console.log('BEFORE '+await imgs());
 await send('DOM.enable');
 const doc=await send('DOM.getDocument',{depth:-1});
 const all=await send('DOM.querySelectorAll',{nodeId:doc.result.root.nodeId,selector:'input[type=file]'});
 const nodeId=all.result.nodeIds[1];
 await send('DOM.setFileInputFiles',{files:[path],nodeId});
 for(let i=0;i<10;i++){await sleep(3000);const s=await imgs();if(/o_1/.test(s)){console.log('AFTER '+s);break;} if(i===9)console.log('AFTER '+s);}
 console.log('SAVE '+await ev(`(()=>{const b=document.querySelector('input[type=submit][name=edit]');if(!b)return 'NOBTN';b.scrollIntoView({block:'center'});b.click();return 'clicked'})()`));
 await sleep(13000);
 console.log('CHECK '+await imgs());
 await fetch('http://127.0.0.1:9222/json/close/'+nt.id);ws.close();})();

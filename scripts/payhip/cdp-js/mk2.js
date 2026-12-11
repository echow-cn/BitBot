const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{
 const list=await (await fetch(BASE+'/json/list')).json();
 let t=list.find(z=>z.type==='page'&&/payhip\.com/.test(z.url));
 const ws=new WebSocket(t.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d.result);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true,awaitPromise:true});return r&&r.result?r.result.value:'ERR:'+(r&&r.exceptionDetails&&r.exceptionDetails.text)};
 await ev(`location.href='https://payhip.com/product/add/physical'`);await sleep(11000);
 console.log('B2 '+await ev(`[...document.querySelectorAll('button,input[type=submit],a,div[role=button]')].map(b=>{const tx=(b.innerText||b.value||'').replace(/\\s+/g,' ').trim();return tx===''?null:b.tagName+'#'+(b.id||'')+'.'+(b.className||'').toString().slice(0,30)+'='+tx.slice(0,22)}).filter(Boolean).slice(0,40).join(' ~ ')`));
 // set file
 const doc=await send('DOM.getDocument',{depth:-1});
 const q=await send('DOM.querySelector',{nodeId:doc.root.nodeId,selector:'input[type=file]'});
 console.log('NODE '+(q&&q.nodeId));
 const sf=await send('DOM.setFileInputFiles',{files:['C:\\Users\\We\\physical-cover.png'],nodeId:q.nodeId});
 console.log('SETFILE '+JSON.stringify(sf));
 await sleep(9000);
 console.log('AFTER '+await ev(`(()=>{const imgs=[...document.querySelectorAll('img')].map(i=>i.src).filter(s=>/upload|cdn|payhip/i.test(s));return imgs.slice(0,5).join(' | ')})()`));
 console.log('UPLOADTXT '+await ev(`document.body.innerText.replace(/\\s+/g,' ').match(/upload/gi)?'has-upload':'no'`));
 ws.close();process.exit(0)})();

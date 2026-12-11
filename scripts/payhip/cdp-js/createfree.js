const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const NAME='20 Free Commercial Prompts — E-commerce, Portrait & Architecture Sampler';
 const DESC='Twenty ready-to-copy prompts pulled from my 160-prompt Vertical Prompt Library: 12 e-commerce scenes, 4 portrait lighting setups and 4 architectural spaces. Every prompt ships with lens, aperture and lighting notes, so you can drop it into Midjourney, SDXL, Flux or ComfyUI and get a usable frame on the first try.\n\nInside the zip: prompts-sampler.md (20 prompts), a negative-prompt excerpt, and a commercial-use license. Free to use in client work and paid projects. No resale or redistribution.\n\nWant the full set of 160? Use code EARLY40 at checkout on the full library.';
 const Z='C:\\Users\\We\\dist\\prompt-sampler-free_v1.0.zip';
 const nt=await (await fetch('http://127.0.0.1:9222/json/new?'+encodeURIComponent('https://payhip.com/product/add/digital'),{method:'PUT'})).json();
 await sleep(12000);
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};
 ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async x=>{const r=await send('Runtime.evaluate',{expression:x,returnByValue:true,awaitPromise:true});return r.result&&r.result.result&&r.result.result.value};
 const setv=async(sel,val)=>ev(`(()=>{const e=document.querySelector('${sel}');if(!e)return 'no';const s=Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype,'value').set;s.call(e,${JSON.stringify(val)});e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}));e.dispatchEvent(new Event('blur',{bubbles:true}));return e.value})()`);
 console.log('NAME '+await setv('input[name=p_name]',NAME));
 console.log('PRICE '+await setv('input[name=p_price]','0'));
 // description via quill
 await ev(`(()=>{const q=document.querySelector('.ql-editor');q.scrollIntoView({block:'center'});const r=q.getBoundingClientRect();window.__q={x:r.left+20,y:r.top+20};return 1})()`);
 const q=JSON.parse(await ev('JSON.stringify(window.__q)'));
 await send('Input.dispatchMouseEvent',{type:'mousePressed',x:Math.round(q.x),y:Math.round(q.y),button:'left',clickCount:1});
 await send('Input.dispatchMouseEvent',{type:'mouseReleased',x:Math.round(q.x),y:Math.round(q.y),button:'left',clickCount:1});
 await sleep(800);
 await send('Input.insertText',{text:DESC});
 await sleep(1200);
 console.log('DESCLEN '+await ev(`(document.querySelector('input[name=p_desc]')||{}).value.length||0`));
 // zip upload
 await send('DOM.enable');
 const doc=await send('DOM.getDocument',{depth:-1});
 const all=await send('DOM.querySelectorAll',{nodeId:doc.result.root.nodeId,selector:'input[type=file]'});
 console.log('FILES '+all.result.nodeIds.length);
 await send('DOM.setFileInputFiles',{files:[Z],nodeId:all.result.nodeIds[0]});
 await sleep(16000);
 // visible radio
 const box=JSON.parse(await ev(`(()=>{const el=[...document.querySelectorAll('input[name=product_status]')].find(x=>x.value==='visible'||/Visible —/.test(x.labels&&x.labels[0]?x.labels[0].innerText:''));if(!el)return 'null';el.scrollIntoView({block:'center'});const r=el.getBoundingClientRect();return JSON.stringify({x:r.left+r.width/2,y:r.top+r.height/2})})()`)||'null');
 await send('Input.dispatchMouseEvent',{type:'mousePressed',x:Math.round(box.x),y:Math.round(box.y),button:'left',clickCount:1});
 await send('Input.dispatchMouseEvent',{type:'mouseReleased',x:Math.round(box.x),y:Math.round(box.y),button:'left',clickCount:1});
 await sleep(1200);
 console.log('STATUS '+await ev(`(()=>{const c=[...document.querySelectorAll('input[name=product_status]')].find(x=>x.checked);return c?c.value:'none'})()`));
 console.log('SUBMIT '+await ev(`(()=>{const b=document.querySelector('input[name=add]');if(!b)return 'no';b.click();return 'ok'})()`));
 await sleep(14000);
 console.log('URL '+await ev('location.href'));
 console.log('ERR '+await ev(`JSON.stringify([...document.querySelectorAll('.error,.alert-danger,.has-error label,.field_with_errors')].map(e=>e.innerText.trim().slice(0,80)).slice(0,8))`));
 await fetch('http://127.0.0.1:9222/json/close/'+nt.id);ws.close();})();

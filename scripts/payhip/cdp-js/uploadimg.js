const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const code=process.argv[2], path=process.argv[3];
 const nt=await (await fetch('http://127.0.0.1:9222/json/new?'+encodeURIComponent('https://payhip.com/product/edit/'+code),{method:'PUT'})).json();
 await sleep(9000);
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};
 ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async x=>{const r=await send('Runtime.evaluate',{expression:x,returnByValue:true,awaitPromise:true});return r.result&&r.result.result&&r.result.result.value};
 const ids=()=>ev(`JSON.stringify([...document.querySelectorAll('.js-preview-image img')].map(i=>i.src.replace('https://pe56d.s3.amazonaws.com/','').slice(0,20)).filter(s=>s.startsWith('o_')))`);
 await send('Page.bringToFront');
 const box=JSON.parse(await ev(`(()=>{const sh=[...document.querySelectorAll('.moxie-shim')][1];if(!sh)return 'null';sh.scrollIntoView({block:'center'});const r=sh.getBoundingClientRect();return JSON.stringify({x:r.left+r.width/2,y:r.top+r.height/2})})()`)||'null');
 await send('Input.dispatchMouseEvent',{type:'mousePressed',x:Math.round(box.x),y:Math.round(box.y),button:'left',clickCount:1});
 await send('Input.dispatchMouseEvent',{type:'mouseReleased',x:Math.round(box.x),y:Math.round(box.y),button:'left',clickCount:1});
 console.log('CLICKED_WAIT_DIALOG');
 let last='[]';
 for(let i=0;i<25;i++){await sleep(3000);last=await ids();if(JSON.parse(last).length){console.log('GOT '+last);break;}}
 console.log('IDS '+last);
 console.log('SAVE '+await ev(`(()=>{const b=[...document.querySelectorAll('button,input[type=submit]')].find(x=>/Save Changes/i.test((x.innerText||x.value||'')));if(!b)return 'NO';b.click();return 'clicked'})()`));
 await sleep(16000);
 console.log('ERRCHK '+await ev(`(()=>{const t=document.body.innerText;const e=[...document.querySelectorAll('.error,.alert,.js-error')].map(x=>x.innerText.slice(0,60));return JSON.stringify({errs:e,tail:t.slice(-160).replace(/\\s+/g,' ')})})()`));
 await fetch('http://127.0.0.1:9222/json/close/'+nt.id);ws.close();})();

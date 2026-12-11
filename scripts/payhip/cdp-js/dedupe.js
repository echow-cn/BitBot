const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const code=process.argv[2], keep=parseInt(process.argv[3]||'1',10);
 const nt=await (await fetch('http://127.0.0.1:9222/json/new?'+encodeURIComponent('https://payhip.com/product/edit/'+code),{method:'PUT'})).json();
 await sleep(9000);
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};
 ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async x=>{const r=await send('Runtime.evaluate',{expression:x,returnByValue:true,awaitPromise:true});return r.result&&r.result.result&&r.result.result.value};
 const ids=()=>ev(`JSON.stringify([...document.querySelectorAll('.js-preview-image')].map(e=>{const i=e.querySelector('img');return (i?i.src:'').replace('https://pe56d.s3.amazonaws.com/','').slice(0,22)}))`);
 console.log('START '+await ids());
 let guard=0;
 while(true){
   const n=await ev(`(()=>{const z=[...document.querySelectorAll('.js-preview-image')].filter(e=>{const i=e.querySelector('img');return i&&/o_1/.test(i.src)});return z.length})()`);
   if(n<=keep||guard++>4)break;
   await ev(`(()=>{const z=[...document.querySelectorAll('.js-preview-image')].filter(e=>{const i=e.querySelector('img');return i&&/o_1/.test(i.src)});const last=z[z.length-1];const c=last.querySelector('.js-image-cancel');c.style.display='block';c.click();return 1})()`);
   await sleep(2500);
 }
 console.log('AFTER_DEL '+await ids());
 console.log('SAVE '+await ev(`(()=>{const b=[...document.querySelectorAll('button,input[type=submit]')].find(x=>/Save Changes/i.test((x.innerText||x.value||'')));if(!b)return 'NO';b.click();return 'clicked'})()`));
 await sleep(16000);
 await ev('location.reload()'); await sleep(6000);
 for(let i=0;i<6;i++){await sleep(4000);const s=await ids();console.log('V'+i+' '+s);if(JSON.parse(s).filter(x=>x.startsWith('o_1')).length>=keep)break;}
 await fetch('http://127.0.0.1:9222/json/close/'+nt.id);ws.close();})();

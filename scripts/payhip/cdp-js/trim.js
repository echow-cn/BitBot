const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const code=process.argv[2], keepId=process.argv[3];
 const nt=await (await fetch('http://127.0.0.1:9222/json/new?'+encodeURIComponent('https://payhip.com/product/edit/'+code),{method:'PUT'})).json();
 await sleep(10000);
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};
 ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async x=>{const r=await send('Runtime.evaluate',{expression:x,returnByValue:true,awaitPromise:true});return r.result&&r.result.result&&r.result.result.value};
 const ids=()=>ev(`JSON.stringify([...document.querySelectorAll('.js-preview-image img')].map(i=>i.src.replace('https://pe56d.s3.amazonaws.com/','').slice(0,16)).filter(s=>s.startsWith('o_')))`);
 for(let i=0;i<12;i++){await sleep(4000);const s=await ids();if(JSON.parse(s).length>=2)break;}
 console.log('BEFORE '+await ids());
 let g=0;
 while(g++<4){
  const r=await ev(`(()=>{const z=[...document.querySelectorAll('.js-preview-image')].filter(e=>{const i=e.querySelector('img');return i&&/o_1/.test(i.src)&&!i.src.includes('${keepId}')});if(!z.length)return 'none';const c=z[0].querySelector('.js-image-cancel');c.style.display='block';c.click();return 'rm'})()`);
  await sleep(3500);console.log('STEP '+r+' '+await ids());
  if(r==='none')break;
 }
 console.log('SAVE '+await ev(`(()=>{const b=[...document.querySelectorAll('button,input[type=submit]')].find(x=>/Save Changes/i.test((x.innerText||x.value||'')));if(!b)return 'NO';b.click();return 'ok'})()`));
 await sleep(15000); await ev('location.reload()'); await sleep(12000);
 for(let i=0;i<5;i++){await sleep(5000);const s=await ids();console.log('V '+s);if(JSON.parse(s).length)break;}
 await fetch('http://127.0.0.1:9222/json/close/'+nt.id);ws.close();})();

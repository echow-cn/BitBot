const fs=require('fs');const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
const NEW=JSON.parse(fs.readFileSync('C:/Users/We/newdesc.json','utf8'));
(async()=>{
 const list=await (await fetch(BASE+'/json/list')).json();
 const t=list.find(z=>z.type==='page'&&/product\/edit/.test(z.url));
 const ws=new WebSocket(t.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d.result);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});return r&&r.result?r.result.value:'ERR:'+(r&&r.exceptionDetails&&r.exceptionDetails.text)};
 for(const c of Object.keys(NEW)){
  await ev(`location.href='https://payhip.com/product/edit/${c}'`);await sleep(7000);
  const html=JSON.stringify(NEW[c]);
  const set=await ev(`(()=>{const d=document.querySelector('input[name=p_desc]');const q=document.querySelector('.ql-editor');if(!d)return 'NODESC';d.value=${html};if(q){q.innerHTML=${html};}return d.value.length})()`);
  await sleep(800);
  const sub=await ev(`(()=>{const b=document.querySelector("input[type=submit][name=edit]")||document.querySelector('input[name=edit]');if(!b)return 'NOSUB';b.click();return 'clicked'})()`);
  await sleep(8000);
  console.log('SAVE '+c+' set='+set+' sub='+sub+' url='+await ev('location.href'));
 }
 ws.close();process.exit(0)})();

const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const BASE='http://127.0.0.1:9222';
const url=process.argv[2], imgPath=process.argv[3];
(async()=>{
 const nt=await (await fetch(BASE+'/json/new?'+encodeURIComponent(url),{method:'PUT'})).json();
 await sleep(4000);
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};
 ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async(z,obj=false)=>{const r=await send('Runtime.evaluate',{expression:z,returnByValue:!obj,awaitPromise:true});return obj?r:(r&&r.result&&r.result.result?r.result.result.value:undefined)};
 // wait for form
 for(let k=0;k<20;k++){ const s=await ev('!!document.querySelector("input[name=blog_post_name]")'); if(s) break; await sleep(1500); }
 await send('DOM.enable');await send('Runtime.enable');
 const o=await ev('document.querySelector("input[type=file]")',true);
 const objectId=o.result.result.objectId;
 const up=await send('DOM.setFileInputFiles',{files:[imgPath],objectId});
 await sleep(12000);
 const st=await ev('JSON.stringify({img:(document.querySelector("input[name=hidden_upload_blog_post_image]")||{}).value||"",submits:[...document.querySelectorAll("input[type=submit],button[type=submit]")].map(b=>(b.value||b.innerText||"").trim())})');
 console.log('UPLOAD '+JSON.stringify(up&&up.error||'ok')+' '+st);
 const c=await ev(`(async()=>{let b=document.querySelector('input[type=submit][value*="Update"],input[type=submit][value*="Save"]');if(!b)b=[...document.querySelectorAll('input[type=submit]')].find(x=>x.offsetParent!==null);if(!b)return 'NOBTN';b.click();return 'clicked:'+(b.value||'');})()`);
 await sleep(9000);
 const r3=await ev('JSON.stringify({url:location.href,txt:document.body.innerText.replace(/\\s+/g," ").slice(0,250)})');
 console.log('SAVE '+c+' '+r3);
 try{await fetch(BASE+'/json/close/'+nt.id)}catch(e){}
 ws.close();process.exit(0);
})();

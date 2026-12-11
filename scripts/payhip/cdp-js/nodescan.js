const http=require('http');
const get=p=>new Promise((res,rej)=>{const r=http.request({host:'127.0.0.1',port:9097,path:p,headers:{Authorization:'Bearer set-your-secret'}},s=>{let b='';s.on('data',d=>b+=d);s.on('end',()=>res(b))});r.on('error',rej);r.end()});
const put=(p,body)=>new Promise((res,rej)=>{const r=http.request({host:'127.0.0.1',port:9097,path:p,method:'PUT',headers:{Authorization:'Bearer set-your-secret','Content-Type':'application/json','Content-Length':Buffer.byteLength(body)}},s=>{res(s.statusCode)});r.on('error',rej);r.write(body);r.end()});
const test=async()=>{const c=new AbortController();const t=setTimeout(()=>c.abort(),15000);try{const r=await fetch('https://payhip.com/builder/public',{signal:c.signal,redirect:'manual'});return r.status}catch(e){return 'ERR'}finally{clearTimeout(t)}};
(async()=>{
 const d=JSON.parse(await get('/proxies'));const g='🚀 优享节点';
 const list=d.proxies[g].all.filter(n=>!/DIRECT|REJECT|CN/.test(n));
 for(const n of list.slice(0,14)){
  await put('/proxies/'+encodeURIComponent(g),JSON.stringify({name:n}));
  await new Promise(r=>setTimeout(r,1200));
  const s=await test();
  console.log(n+' => '+s);
  if(s===200||s===302) {console.log('PICK '+n);break}
 }
})();

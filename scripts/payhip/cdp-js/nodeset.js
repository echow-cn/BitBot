const http=require('http');
const get=p=>new Promise((res,rej)=>{const r=http.request({host:'127.0.0.1',port:9097,path:p,headers:{Authorization:'Bearer set-your-secret'}},s=>{let b='';s.on('data',d=>b+=d);s.on('end',()=>res(b))});r.on('error',rej);r.end()});
const put=(p,body)=>new Promise((res,rej)=>{const r=http.request({host:'127.0.0.1',port:9097,path:p,method:'PUT',headers:{Authorization:'Bearer set-your-secret','Content-Type':'application/json','Content-Length':Buffer.byteLength(body)}},s=>{res(s.statusCode)});r.on('error',rej);r.write(body);r.end()});
(async()=>{
 const d=JSON.parse(await get('/proxies'));const g='🚀 优享节点';
 const t=d.proxies[g].all.find(n=>/香港 01/.test(n));
 console.log('T '+t+' '+await put('/proxies/'+encodeURIComponent(g),JSON.stringify({name:t})));
})();

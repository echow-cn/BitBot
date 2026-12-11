const http=require('http');
const fs=require('fs');
const put=(p,b)=>new Promise((res,rej)=>{const r=http.request({host:'127.0.0.1',port:9097,path:p,method:'PUT',headers:{Authorization:'Bearer set-your-secret','Content-Type':'application/json','Content-Length':Buffer.byteLength(b)}},s=>res(s.statusCode));r.on('error',rej);r.write(b);r.end()});
const get=p=>new Promise((res,rej)=>{const r=http.request({host:'127.0.0.1',port:9097,path:p,headers:{Authorization:'Bearer set-your-secret'}},s=>{let b='';s.on('data',d=>b+=d);s.on('end',()=>res(b))});r.on('error',rej);r.end()});
(async()=>{
 const cfg=JSON.parse(fs.readFileSync('C:/Users/We/node.json','utf8'));
 console.log('NOW '+(JSON.parse(await get('/proxies'))).proxies['🚀 优享节点'].now);
 const st=await put('/proxies/'+encodeURIComponent('🚀 优享节点'),JSON.stringify({name:cfg.name}));
 console.log('SET '+cfg.name+' '+st);
})();

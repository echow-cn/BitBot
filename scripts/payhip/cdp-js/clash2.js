const http=require('http');
function req(path,method,body,headers){return new Promise((res,rej)=>{const d=body?JSON.stringify(body):null;const r=http.request({host:'127.0.0.1',port:9097,path,method:method||'GET',headers:Object.assign(d?{'Content-Type':'application/json','Content-Length':Buffer.byteLength(d)}:{},headers||{})},x=>{let s='';x.on('data',c=>s+=c);x.on('end',()=>res({code:x.statusCode,body:s}))});r.on('error',rej);if(d)r.write(d);r.end();});}
(async()=>{const a=await req('/proxies');console.log(a.code,a.body.slice(0,200));
 const b=await req('/proxies','GET',null,{'Authorization':'Bearer '});console.log(b.code,b.body.slice(0,120));})();

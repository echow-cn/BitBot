const http=require('http');
function req(path,method,body,hdrs){return new Promise((res,rej)=>{const d=body?JSON.stringify(body):null;const h=Object.assign(d?{'Content-Type':'application/json','Content-Length':Buffer.byteLength(d)}:{},hdrs||{});const r=http.request({host:'127.0.0.1',port:9097,path,method:method||'GET',headers:h},x=>{let s='';x.on('data',c=>s+=c);x.on('end',()=>res({code:x.statusCode,body:s}))});r.on('error',rej);if(d)r.write(d);r.end();});}
(async()=>{
 const a=await req('/proxies');
 console.log('CODE='+a.code);
 console.log('BODY='+String(a.body).slice(0,220));
})().catch(e=>console.log('ERR='+e.message));

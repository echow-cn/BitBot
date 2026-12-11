const http=require('http');
const H={'Authorization':'Bearer set-your-secret'};
function req(path,method,body){return new Promise((res,rej)=>{const d=body?JSON.stringify(body):null;const r=http.request({host:'127.0.0.1',port:9097,path,method:method||'GET',headers:d?Object.assign({'Content-Type':'application/json','Content-Length':Buffer.byteLength(d)},H):H},x=>{let s='';x.on('data',c=>s+=c);x.on('end',()=>res({code:x.statusCode,body:s}))});r.on('error',rej);if(d)r.write(d);r.end();});}
(async()=>{
 const p=JSON.parse((await req('/proxies')).body).proxies;
 const g=Object.keys(p).filter(k=>p[k].type==='Selector');
 for(const k of g){console.log('G|'+k+'|'+p[k].now);}
})();

const http=require('http');
const H={'Authorization':'Bearer set-your-secret'};
function req(path,method,body){return new Promise((res,rej)=>{const d=body?JSON.stringify(body):null;const r=http.request({host:'127.0.0.1',port:9097,path,method:method||'GET',headers:d?Object.assign({'Content-Type':'application/json','Content-Length':Buffer.byteLength(d)},H):H},x=>{let s='';x.on('data',c=>s+=c);x.on('end',()=>res({code:x.statusCode,body:s}))});r.on('error',rej);if(d)r.write(d);r.end();});}
(async()=>{const r=await req('/proxies/'+encodeURIComponent('🚀 优享节点'),'PUT',{name:'🇭🇰 香港 01'});console.log('switch',r.code);
 await new Promise(x=>setTimeout(x,2000));
 const q=JSON.parse((await req('/proxies')).body).proxies;console.log('now',q['🚀 优享节点'].now);})();

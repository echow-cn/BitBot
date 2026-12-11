const http=require('http');const name=process.argv[2];
const req=(p,m)=>new Promise((res,rej)=>{const r=http.request({host:'127.0.0.1',port:9097,path:p,method:m||'GET',headers:{Authorization:'Bearer set-your-secret'}},s=>{let b='';s.on('data',d=>b+=d);s.on('end',()=>res(b))});r.on('error',rej);r.end()});
(async()=>{await req('/proxies/'+encodeURIComponent('🚀 优享节点'),'PUT');})();

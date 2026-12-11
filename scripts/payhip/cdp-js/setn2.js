const http=require('http');const name=process.argv[2];
const call=(p,m,body)=>new Promise((res,rej)=>{const r=http.request({host:'127.0.0.1',port:9097,path:p,method:m,headers:{Authorization:'Bearer set-your-secret','Content-Type':'application/json'}},s=>{let b='';s.on('data',d=>b+=d);s.on('end',()=>res(s.statusCode+' '+b))});r.on('error',rej);if(body)r.write(JSON.stringify(body));r.end()});
(async()=>{console.log(await call('/proxies/'+encodeURIComponent('🚀 优享节点'),'PUT',{name}));})();

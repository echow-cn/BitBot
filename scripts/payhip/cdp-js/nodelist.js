const http=require('http');
const get=p=>new Promise((res,rej)=>{const r=http.request({host:'127.0.0.1',port:9097,path:p,headers:{Authorization:'Bearer set-your-secret'}},s=>{let b='';s.on('data',d=>b+=d);s.on('end',()=>res(b))});r.on('error',rej);r.end()});
(async()=>{
 const d=JSON.parse(await get('/proxies'));
 const g=d.proxies['🚀 优享节点'];
 console.log('NOW '+g.now);
 console.log('ALL '+JSON.stringify(g.all));
})();

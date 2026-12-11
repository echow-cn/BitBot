const http=require('http');const idx=parseInt(process.argv[2],10);
const call=(p,m,body)=>new Promise((res,rej)=>{const r=http.request({host:'127.0.0.1',port:9097,path:p,method:m,headers:{Authorization:'Bearer set-your-secret','Content-Type':'application/json'}},s=>{let b='';s.on('data',d=>b+=d);s.on('end',()=>res(s.statusCode+' '+b))});r.on('error',rej);if(body)r.write(JSON.stringify(body));r.end()});
(async()=>{const J=b=>JSON.parse(String(b).replace(/^\d+\s/,''));const d=J(await call('/proxies','GET'));const g=d.proxies['🚀 优享节点'];const name=g.all[idx];
 console.log('TARGET '+idx+' '+name);
 console.log(await call('/proxies/'+encodeURIComponent('🚀 优享节点'),'PUT',{name}));
 await new Promise(r=>setTimeout(r,3000));
 const d2=J(await call('/proxies','GET'));console.log('NOW '+d2.proxies['🚀 优享节点'].now);})();

const http=require('http');const H='127.0.0.1',P=9097,S='set-your-secret';
(async()=>{const get=u=>new Promise(r=>{http.get({host:H,port:P,path:u,headers:{Authorization:'Bearer '+S}},x=>{let d='';x.on('data',c=>d+=c);x.on('end',()=>r(d))})});
 const j=JSON.parse(await get('/proxies'));const a=j.proxies['🚀 优享节点'].all;
 console.log(a.map((n,i)=>i+':'+n).join(' | '));})()

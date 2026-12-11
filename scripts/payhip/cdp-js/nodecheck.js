const http=require('http');
const get=p=>new Promise((res,rej)=>{const r=http.request({host:'127.0.0.1',port:9097,path:p,headers:{Authorization:'Bearer set-your-secret'}},s=>{let b='';s.on('data',d=>b+=d);s.on('end',()=>res(b))});r.on('error',rej);r.end()});
const put=(p,body)=>new Promise((res,rej)=>{const r=http.request({host:'127.0.0.1',port:9097,path:p,method:'PUT',headers:{Authorization:'Bearer set-your-secret','Content-Type':'application/json','Content-Length':Buffer.byteLength(body)}},s=>{res(s.statusCode)});r.on('error',rej);r.write(body);r.end()});
(async()=>{
 const d=JSON.parse(await get('/proxies'));
 const grp=Object.entries(d.proxies).find(([k,v])=>v.type==='Selector'&&/优享|节点|Proxy|GLOBAL/.test(k));
 console.log('GRP '+grp[0]+' NOW '+grp[1].now);
 console.log('ALL '+JSON.stringify(grp[1].all.slice(0,12)));
 const target=grp[1].all.find(n=>/香港 03|香港 01|圣荷西 01|聖荷西 01/.test(n));
 if(target)console.log('SET '+await put('/proxies/'+encodeURIComponent(grp[0]),JSON.stringify({name:target})));
})();

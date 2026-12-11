const http=require('http');
const get=p=>new Promise((res,rej)=>{const r=http.request({host:'127.0.0.1',port:9097,path:p,headers:{Authorization:'Bearer set-your-secret'}},s=>{let b='';s.on('data',d=>b+=d);s.on('end',()=>res(b))});r.on('error',rej);r.end()});
const put=(p,body)=>new Promise((res,rej)=>{const r=http.request({host:'127.0.0.1',port:9097,path:p,method:'PUT',headers:{Authorization:'Bearer set-your-secret','Content-Type':'application/json','Content-Length':Buffer.byteLength(body)}},s=>{res(s.statusCode)});r.on('error',rej);r.write(body);r.end()});
(async()=>{
 console.log('MODE '+JSON.parse(await get('/configs')).mode);
 const d=JSON.parse(await get('/proxies'));
 const sels=Object.entries(d.proxies).filter(([k,v])=>v.type==='Selector').map(([k,v])=>k+' => '+v.now);
 console.log('SELS '+JSON.stringify(sels));
 const k=Object.keys(d.proxies).find(k=>/优享|優享/.test(k));
 if(k){const t=d.proxies[k].all.find(n=>/香港 03/.test(n));console.log('TGT '+k+' '+t+' '+await put('/proxies/'+encodeURIComponent(k),JSON.stringify({name:t})));}
})();

const http=require('http');
const SEC=process.env.CK||'set-your-secret';
function req(path,method,body){return new Promise((res,rej)=>{const d=body?JSON.stringify(body):null;const h={Authorization:'Bearer '+SEC};if(d){h['Content-Type']='application/json';h['Content-Length']=Buffer.byteLength(d);}const r=http.request({host:'127.0.0.1',port:9097,path,method:method||'GET',headers:h},x=>{let s='';x.on('data',c=>s+=c);x.on('end',()=>res({code:x.statusCode,body:s}))});r.on('error',rej);if(d)r.write(d);r.end();});}
const G='🚀 优享节点';
const TARGET=process.env.NODE_PICK||'🇺🇸 美国 · 舊金山 02';
(async()=>{
 const r=await req('/proxies/'+encodeURIComponent(G),'PUT',{name:TARGET});
 console.log('SET='+r.code);
 const d=await req('/proxies/'+encodeURIComponent(G));
 try{console.log('NOW='+JSON.parse(d.body).now)}catch(e){}
 const url=encodeURIComponent('https://payhip.com');
 const t=await req('/proxies/'+encodeURIComponent(TARGET)+'/delay?timeout=8000&url='+url);
 console.log('DELAY='+String(t.body).slice(0,80));
})().catch(e=>console.log('ERR='+e.message));

const http=require('http');
const SEC=process.env.CK||'set-your-secret';
function req(path,method,body){return new Promise((res,rej)=>{const d=body?JSON.stringify(body):null;const h={Authorization:'Bearer '+SEC};if(d){h['Content-Type']='application/json';h['Content-Length']=Buffer.byteLength(d);}const r=http.request({host:'127.0.0.1',port:9097,path,method:method||'GET',headers:h},x=>{let s='';x.on('data',c=>s+=c);x.on('end',()=>res({code:x.statusCode,body:s}))});r.on('error',rej);if(d)r.write(d);r.end();});}
(async()=>{
 const a=await req('/proxies');
 if(a.code!==200){console.log('CODE='+a.code+' '+String(a.body).slice(0,80));return}
 const p=JSON.parse(a.body).proxies||{};
 const groups=Object.keys(p).filter(k=>p[k].type==='Selector'&&p[k].all&&p[k].all.length>1);
 groups.slice(0,6).forEach(k=>console.log('G|'+k+'|now='+p[k].now+'|n='+p[k].all.length));
 const mode=await req('/configs');
 try{const c=JSON.parse(mode.body);console.log('MODE='+c.mode)}catch(e){}
})().catch(e=>console.log('ERR='+e.message));

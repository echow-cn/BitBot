const http=require('http');
const SEC=process.env.CK||'set-your-secret';
function req(path){return new Promise((res,rej)=>{const r=http.request({host:'127.0.0.1',port:9097,path,headers:{Authorization:'Bearer '+SEC}},x=>{let s='';x.on('data',c=>s+=c);x.on('end',()=>res({code:x.statusCode,body:s}))});r.on('error',rej);r.end();});}
const G='🚀 优享节点';
(async()=>{
 const d=await req('/proxies/'+encodeURIComponent(G));
 if(d.code!==200){console.log('GERR='+d.code);return}
 const g=JSON.parse(d.body);
 const all=(g.all||[]).filter(n=>!/DIRECT|REJECT|PASS|自动|故障/.test(n));
 console.log('CAND='+all.length);
 const url=encodeURIComponent('https://payhip.com');
 const out=[];
 const chunk=(arr,n)=>arr.reduce((a,_,i)=>i%n?a:a.concat([arr.slice(i,i+n)]),[]);
 for(const part of chunk(all.slice(0,20),4)){
   const rs=await Promise.all(part.map(n=>req('/proxies/'+encodeURIComponent(n)+'/delay?timeout=6000&url='+url).then(r=>{
      try{const j=JSON.parse(r.body);return n+'='+(j.delay||('E'+(j.message||'').slice(0,18)))}catch(e){return n+'=PX'}
   }).catch(()=>n+'=REQERR')));
   rs.forEach(x=>out.push(x));
 }
 console.log(out.join(' | '));
})().catch(e=>console.log('ERR='+e.message));

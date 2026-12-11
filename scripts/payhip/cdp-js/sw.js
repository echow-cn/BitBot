const http=require('http'),https=require('https');
function api(path,method='GET',body){return new Promise(res=>{
 const data=body?JSON.stringify(body):null;
 const r=http.request({host:'127.0.0.1',port:9097,path:encodeURI(path),method,timeout:8000,headers:Object.assign({Authorization:'Bearer set-your-secret'},data?{'content-type':'application/json','content-length':Buffer.byteLength(data)}:{})},rr=>{let d='';rr.on('data',c=>d+=c);rr.on('end',()=>res(rr.statusCode+' '+d))});
 r.on('error',e=>res('err '+e.code));r.on('timeout',()=>{res('to');r.destroy()});if(data)r.write(data);r.end();});}
function probe(host,path){return new Promise(res=>{
 const c=http.request({host:'127.0.0.1',port:7897,method:'CONNECT',path:host+':443',timeout:8000});
 c.on('connect',(r,sock)=>{
   const rq=https.request({host,path,socket:sock,servername:host,method:'GET',headers:{'user-agent':'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36'}},rr=>{res('HTTP '+rr.statusCode);sock.destroy()});
   rq.on('error',e=>{res('tls:'+e.code);sock.destroy()});rq.end();});
 c.on('error',e=>res('conn:'+e.code));c.on('timeout',()=>{res('to');c.destroy()});c.end();});}
(async()=>{
 const r=await api('/proxies');const j=JSON.parse(r.slice(4));
 const g=j.proxies['🚀 优享节点'];
 const cands=g.all.filter(n=>!/DIRECT|REJECT|自动|⚡|♻️/.test(n));
 console.log('cands',cands.length);
 for(const n of cands.slice(0,8)){
  const sel=await api('/proxies/'+encodeURIComponent('🚀 优享节点'),'PUT',{name:n});
  await new Promise(r=>setTimeout(r,1200));
  const g1=await probe('www.google.com','/generate_204');
  const p1=await probe('payhip.com','/WeeStore');
  console.log([n,sel.slice(0,25),'google:'+g1,'payhip:'+p1].join(' | '));
 }
})();

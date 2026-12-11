const http=require('http');
function api(path,method='GET',body){return new Promise(res=>{
 const data=body?JSON.stringify(body):null;
 const r=http.request({host:'127.0.0.1',port:9097,path:encodeURI(path),method,timeout:8000,headers:Object.assign({Authorization:'Bearer set-your-secret'},data?{'content-type':'application/json','content-length':Buffer.byteLength(data)}:{})},rr=>{let d='';rr.on('data',c=>d+=c);rr.on('end',()=>res(rr.statusCode+' '+d))});
 r.on('error',e=>res('err '+e.code));if(data)r.write(data);r.end();});}
(async()=>{
 const t=process.argv[2];
 console.log(await api('/proxies/'+encodeURIComponent('🚀 优享节点'),'PUT',{name:t}));
 const j=JSON.parse((await api('/proxies')).slice(4));
 console.log('now=',j.proxies['🚀 优享节点'].now);
})();

const http=require('http');
function api(path,method='GET',body){return new Promise(res=>{
 const data=body?JSON.stringify(body):null;
 const r=http.request({host:'127.0.0.1',port:9097,path:encodeURI(path),method,timeout:8000,headers:Object.assign({Authorization:'Bearer set-your-secret'},data?{'content-type':'application/json','content-length':Buffer.byteLength(data)}:{})},rr=>{let d='';rr.on('data',c=>d+=c);rr.on('end',()=>res(rr.statusCode+' '+d))});
 r.on('error',e=>res('err '+e.code));if(data)r.write(data);r.end();});}
function cdp(path,method){return new Promise(res=>{const r=http.request({host:'127.0.0.1',port:9222,path,method,timeout:15000},rr=>{let d='';rr.on('data',c=>d+=c);rr.on('end',()=>res(d))});r.on('error',e=>res(''));r.end();});}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const nodes=process.argv.slice(2);
 for(const n of nodes){
  await api('/proxies/'+encodeURIComponent('🚀 优享节点'),'PUT',{name:n});
  await sleep(800);
  const raw=await cdp('/json/new?'+encodeURIComponent('https://payhip.com/WeeStore'),'PUT');
  let id='';try{id=JSON.parse(raw).id}catch(e){}
  await sleep(6000);
  const list=JSON.parse(await cdp('/json/list','GET')||'[]');
  const t=list.find(x=>x.id===id);
  const title=t?t.title:'(closed)';const url=t?t.url:'';
  console.log([n,'TITLE='+title,'URL='+url].join(' | '));
  if(id)await cdp('/json/close/'+id,'GET');
 }
})();

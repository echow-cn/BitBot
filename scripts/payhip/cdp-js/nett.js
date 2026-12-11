const https=require('https');
function get(url,proxy){
 return new Promise(res=>{
  try{
   const u=new URL(url);
   const opts={host:u.hostname,path:u.pathname,method:'GET',timeout:12000,headers:{'user-agent':'Mozilla/5.0'}};
   let req;
   if(proxy){
     const http=require('http');
     req=http.request({host:'127.0.0.1',port:7897,method:'CONNECT',path:u.hostname+':443',timeout:12000});
     req.on('connect',(r,sock)=>{const r2=https.request({host:u.hostname,path:u.pathname,socket:sock,servername:u.hostname,method:'GET',headers:{'user-agent':'Mozilla/5.0'}},rr=>{res('proxy:'+rr.statusCode);sock.destroy()});r2.on('error',e=>res('proxyerr:'+e.code));r2.end();});
     req.on('error',e=>res('proxyconn:'+e.code));req.end();return;
   }
   req=https.request(opts,rr=>{res('direct:'+rr.statusCode);rr.destroy()});
   req.on('error',e=>res('errdirect:'+e.code));req.on('timeout',()=>{res('timeout');req.destroy()});req.end();
  }catch(e){res('exc:'+e.message)}
 });
}
(async()=>{
 console.log(await get('https://payhip.com/WeeStore',false));
 console.log(await get('https://payhip.com/WeeStore',true));
})();

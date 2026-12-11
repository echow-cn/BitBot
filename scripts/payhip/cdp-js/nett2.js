const http=require('http'),https=require('https');
function conn(host){return new Promise(res=>{
 const r=http.request({host:'127.0.0.1',port:7897,method:'CONNECT',path:host+':443',timeout:10000});
 r.on('connect',(resp,sock)=>{res('ok '+resp.statusCode);sock.destroy()});
 r.on('error',e=>res('err '+e.code));r.on('timeout',()=>{res('timeout');r.destroy()});r.end();});}
(async()=>{
 for(const h of ['payhip.com','www.google.com','api.payhip.com','gumroad.com']) console.log(h,await conn(h));
})();

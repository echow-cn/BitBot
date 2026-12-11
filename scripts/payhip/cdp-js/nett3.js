const http=require('http'),https=require('https');
function getOnce(host,path){return new Promise(res=>{
 const c=http.request({host:'127.0.0.1',port:7897,method:'CONNECT',path:host+':443',timeout:10000});
 c.on('connect',(r,sock)=>{
   const rq=https.request({host,path,socket:sock,servername:host,method:'GET',headers:{'user-agent':'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36','accept':'text/html'}},rr=>{res(rr.statusCode+' len='+(rr.headers['content-length']||'?'));sock.destroy()});
   rq.on('error',e=>{res('tls '+e.code);sock.destroy()});rq.end();
 });
 c.on('error',e=>res('c '+e.code));c.on('timeout',()=>{res('to');c.destroy()});c.end();});}
(async()=>{
 console.log('google',await getOnce('www.google.com','/'));console.log('payhip',await getOnce('payhip.com','/WeeStore'));console.log('cf',await getOnce('payhip.com','/cdn-cgi/trace'));
})();

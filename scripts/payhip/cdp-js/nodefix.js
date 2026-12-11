const http=require('http');
const put=(p,body)=>new Promise((res,rej)=>{const r=http.request({host:'127.0.0.1',port:9097,path:p,method:'PUT',headers:{Authorization:'Bearer set-your-secret','Content-Type':'application/json','Content-Length':Buffer.byteLength(body)}},s=>{res(s.statusCode)});r.on('error',rej);r.write(body);r.end()});
(async()=>{console.log('GLOBAL->DIRECT '+await put('/proxies/GLOBAL',JSON.stringify({name:'DIRECT'})));})();

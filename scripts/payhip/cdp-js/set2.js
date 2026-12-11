const http=require('http');
function api(path,method='GET',body){return new Promise(res=>{
 const data=body?JSON.stringify(body):null;
 const r=http.request({host:'127.0.0.1',port:9097,path:encodeURI(path),method,timeout:8000,headers:Object.assign({Authorization:'Bearer set-your-secret'},data?{'content-type':'application/json','content-length':Buffer.byteLength(data)}:{})},rr=>{let d='';rr.on('data',c=>d+=c);rr.on('end',()=>res(rr.statusCode+' '+d))});
 r.on('error',e=>res('err '+e.code));if(data)r.write(data);r.end();});}
const {tab,evalJs}=require('./cdp.js');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const n=process.argv[2];
 await api('/proxies/'+encodeURIComponent('🚀 优享节点'),'PUT',{name:n});
 console.log('SET',n);
 await sleep(3000);
 const c=await tab(/builder\/public/);
 await c.send('Page.navigate',{url:'https://payhip.com/builder/public'});
 await sleep(14000);
 console.log(await evalJs(c,`JSON.stringify({t:document.title,ifr:document.querySelectorAll('iframe').length,b:document.body.innerText.replace(/\\s+/g,' ').slice(0,100)})`));
 c.close();
})();

const s=ms=>new Promise(r=>setTimeout(r,ms)),B='http://127.0.0.1:9222';
const URLS=['https://payhip.com/WeeStore','https://payhip.com/WeeStore/collection/all','https://payhip.com/WeeStore/contact','https://payhip.com/WeeStore/privacy-policy','https://payhip.com/WeeStore/terms-of-service','https://payhip.com/WeeStore/refund-return-policy','https://payhip.com/b/JzTcD','https://payhip.com/b/AXECD','https://payhip.com/b/oMmHk','https://payhip.com/b/ay7KG','https://payhip.com/b/joFw8','https://payhip.com/b/UxyYv'];
(async()=>{
const t=await (await fetch(B+'/json/new?https://payhip.com/WeeStore',{method:'PUT'})).json();
await s(3500);
const list=await (await fetch(B+'/json/list')).json();
const pg=list.find(x=>x.id===t.id);
if(!pg){console.log('NO_TAB');process.exit(0)}
const w=new WebSocket(pg.webSocketDebuggerUrl);let i=0,p={};w.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
await new Promise(r=>w.onopen=r);
const sd=(m,a={})=>new Promise(r=>{const k=++i;p[k]=r;w.send(JSON.stringify({id:k,method:m,params:a}))});
const ev=async z=>{try{const r=await sd('Runtime.evaluate',{expression:z,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)return 'EXC';return r.result.result.value}catch(e){return 'X:'+e.message}};
const out=await ev("(async function(){var us="+JSON.stringify(URLS)+";var o=[];for(var u of us){try{var r=await fetch(u,{credentials:'omit'});var x=await r.text();o.push(u.replace('https://payhip.com','')+'='+r.status+'/len'+x.length)}catch(e){o.push(u+'=ERR')}}return o.join(' ; ')})()");
console.log('CHK='+JSON.stringify(out).slice(0,1600));
await sd('Target.closeTarget',{targetId:t.id}).catch(()=>{});
await w.close();process.exit(0)})();

const s=ms=>new Promise(r=>setTimeout(r,ms)),B='http://127.0.0.1:9222';
(async()=>{
const nt=await (await fetch(B+'/json/new?'+encodeURIComponent('about:blank'),{method:'PUT'})).json();
const w=new WebSocket(nt.webSocketDebuggerUrl);let i=0,p={};w.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
await new Promise(r=>w.onopen=r);
const sd=(m,a={})=>new Promise(r=>{const k=++i;p[k]=r;w.send(JSON.stringify({id:k,method:m,params:a}))});
const ev=async z=>{try{const r=await sd('Runtime.evaluate',{expression:z,returnByValue:true});if(r.exceptionDetails)return 'EXC';return r.result.result.value}catch(e){return 'X'}};
const urls=['https://payhip.com/WeeStore/privacy-policy','https://payhip.com/WeeStore/terms-of-service','https://payhip.com/WeeStore/refund-return-policy','https://payhip.com/WeeStore'];
for(const u of urls){
 await sd('Page.navigate',{url:u});await s(9000);
 const t=await ev('document.title');
 const n=await ev("(document.body.innerText||'').replace(/\\s+/g,' ').length");
 const h=await ev("(document.body.innerText||'').replace(/\\s+/g,' ').slice(0,160)");
 console.log('P|'+u+'|'+t+'|len='+n+'|'+h);
}
await fetch(B+'/json/close/'+nt.id);w.close();process.exit(0)})();

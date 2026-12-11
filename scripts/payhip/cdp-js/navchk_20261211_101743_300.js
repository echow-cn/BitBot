const s=ms=>new Promise(r=>setTimeout(r,ms)),B='http://127.0.0.1:9222';
const URLS=['https://payhip.com/WeeStore','https://payhip.com/WeeStore/collection/all','https://payhip.com/WeeStore/contact','https://payhip.com/WeeStore/privacy-policy','https://payhip.com/WeeStore/terms-of-service','https://payhip.com/WeeStore/refund-return-policy','https://payhip.com/b/JzTcD','https://payhip.com/b/AXECD','https://payhip.com/b/oMmHk','https://payhip.com/b/ay7KG','https://payhip.com/b/joFw8','https://payhip.com/b/UxyYv'];
(async()=>{
const t=await (await fetch(B+'/json/new?about:blank',{method:'PUT'})).json();
await s(1200);
const w=new WebSocket(t.webSocketDebuggerUrl);let i=0,p={};w.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
await new Promise(r=>w.onopen=r);
const sd=(m,a={})=>new Promise(r=>{const k=++i;p[k]=r;w.send(JSON.stringify({id:k,method:m,params:a}))});
const ev=async z=>{try{const r=await sd('Runtime.evaluate',{expression:z,returnByValue:true});if(r.exceptionDetails)return 'EXC';return r.result.result.value}catch(e){return 'X'}};
const o=[];
for(const u of URLS){
  try{await sd('Page.navigate',{url:u})}catch(e){}
  await s(2600);
  const info=String(await ev("document.title+'|'+(document.body?document.body.innerText.length:0)+'|'+(document.body?document.body.innerText.replace(/\\s+/g,' ').slice(0,45):'')"));
  o.push(u.replace('https://payhip.com','')+' => '+info);
}
console.log('NAVCHK='+o.join(' ;; ').slice(0,2400));
await sd('Target.closeTarget',{targetId:t.id}).catch(()=>{});
await w.close();process.exit(0)})();

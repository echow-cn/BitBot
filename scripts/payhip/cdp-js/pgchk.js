const s=ms=>new Promise(r=>setTimeout(r,ms)),B='http://127.0.0.1:9222';
const URLS=['https://payhip.com/WeeStore/collection/all','https://payhip.com/WeeStore/contact'];
(async()=>{
const t=await (await fetch(B+'/json/new?about:blank',{method:'PUT'})).json();
await s(1000);
const w=new WebSocket(t.webSocketDebuggerUrl);let i=0,p={};w.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
await new Promise(r=>w.onopen=r);
const sd=(m,a={})=>new Promise(r=>{const k=++i;p[k]=r;w.send(JSON.stringify({id:k,method:m,params:a}))});
const ev=async z=>{try{const r=await sd('Runtime.evaluate',{expression:z,returnByValue:true});if(r.exceptionDetails)return 'EXC';return r.result.result.value}catch(e){return 'X'}};
for(const u of URLS){
  await sd('Page.navigate',{url:u});await s(2600);
  const b=String(await ev("(document.body?document.body.innerText.replace(/\\s+/g,' '):'')"));
  console.log('PAGE '+u.replace('https://payhip.com','')+' :: '+b.slice(0,650));
}
await sd('Target.closeTarget',{targetId:t.id}).catch(()=>{});
await w.close();process.exit(0)})();

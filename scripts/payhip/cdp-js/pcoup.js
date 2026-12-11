const s=ms=>new Promise(r=>setTimeout(r,ms)),B='http://127.0.0.1:9222';
(async()=>{
const nt=await (await fetch(B+'/json/new?'+encodeURIComponent('about:blank'),{method:'PUT'})).json();
const w=new WebSocket(nt.webSocketDebuggerUrl);let i=0,p={};w.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
await new Promise(r=>w.onopen=r);
const sd=(m,a={})=>new Promise(r=>{const k=++i;p[k]=r;w.send(JSON.stringify({id:k,method:m,params:a}))});
const ev=async z=>{try{const r=await sd('Runtime.evaluate',{expression:z,returnByValue:true});if(r.exceptionDetails)return 'EXC';const v=r.result.result.value;return typeof v==='string'?v:JSON.stringify(v)}catch(e){return 'X'}};
for(const u of ['https://payhip.com/account/coupons','https://payhip.com/account/webhooks','https://payhip.com/account/settings/webhooks']){
 await sd('Page.navigate',{url:u});await s(9000);
 console.log('U|'+u+'|'+String(await ev("location.href"))+'|T|'+String(await ev("document.title"))+'|B|'+String(await ev("document.body.innerText.replace(/\\s+/g,' ').slice(0,600)")));
}
await fetch(B+'/json/close/'+nt.id);w.close();process.exit(0)})();

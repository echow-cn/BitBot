const s=ms=>new Promise(r=>setTimeout(r,ms)),B='http://127.0.0.1:9222';
(async()=>{
const nt=await (await fetch(B+'/json/new?'+encodeURIComponent('about:blank'),{method:'PUT'})).json();
const w=new WebSocket(nt.webSocketDebuggerUrl);let i=0,p={};w.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
await new Promise(r=>w.onopen=r);
const sd=(m,a={})=>new Promise(r=>{const k=++i;p[k]=r;w.send(JSON.stringify({id:k,method:m,params:a}))});
const ev=async z=>{try{const r=await sd('Runtime.evaluate',{expression:z,returnByValue:true});if(r.exceptionDetails)return 'EXC';const v=r.result.result.value;return typeof v==='string'?v:JSON.stringify(v)}catch(e){return 'X'}};
for(const u of ['https://payhip.com/settings/developer','https://payhip.com/marketing']){
 await sd('Page.navigate',{url:u});await s(9000);
 console.log('U|'+u+'|'+String(await ev("location.href"))+'|'+String(await ev("document.title")));
 console.log('B|'+String(await ev("document.body.innerText.replace(/\\s+/g,' ').slice(0,900)")));
 console.log('H|'+String(await ev("(function(){var s=[];[...document.querySelectorAll('a[href]')].forEach(function(a){var h=a.getAttribute('href');if(/webhook|coupon|discount/i.test(h+(a.innerText||'')))s.push(h+'::'+(a.innerText||'').trim().slice(0,20))});return s.join(' || ').slice(0,500)})()")));
}
await fetch(B+'/json/close/'+nt.id);w.close();process.exit(0)})();

const s=ms=>new Promise(r=>setTimeout(r,ms)),B='http://127.0.0.1:9222';
(async()=>{
const nt=await (await fetch(B+'/json/new?'+encodeURIComponent('https://payhip.com/marketing?tab=coupon-section'),{method:'PUT'})).json();
const w=new WebSocket(nt.webSocketDebuggerUrl);let i=0,p={};w.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
await new Promise(r=>w.onopen=r);
const sd=(m,a={})=>new Promise(r=>{const k=++i;p[k]=r;w.send(JSON.stringify({id:k,method:m,params:a}))});
const ev=async z=>{try{const r=await sd('Runtime.evaluate',{expression:z,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)return 'EXC';const v=r.result.result.value;return typeof v==='string'?v:JSON.stringify(v)}catch(e){return 'X'}};
await s(10000);
console.log('SRC='+String(await ev("[...document.querySelectorAll('script[src]')].map(function(x){return x.src}).join(' | ').slice(0,900)")));
console.log('FIND='+String(await ev("(async function(){var srcs=[...document.querySelectorAll('script[src]')].map(function(x){return x.src}).filter(function(u){return u.indexOf('payhip.com')>=0});for(var u of srcs){try{var t=await (await fetch(u)).text();var i=t.indexOf('delete-coupon');if(i>=0)return u.split('/').pop()+' :: '+t.slice(Math.max(0,i-450),i+350).replace(/\\s+/g,' ')}catch(e){}}return 'NF'})()")).slice(0,900));
await fetch(B+'/json/close/'+nt.id);w.close();process.exit(0)})();

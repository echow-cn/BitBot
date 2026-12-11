const s=ms=>new Promise(r=>setTimeout(r,ms)),B='http://127.0.0.1:9222';
(async()=>{
const nt=await (await fetch(B+'/json/new?'+encodeURIComponent('https://payhip.com/marketing?tab=coupon-section'),{method:'PUT'})).json();
const w=new WebSocket(nt.webSocketDebuggerUrl);let i=0,p={};w.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
await new Promise(r=>w.onopen=r);
const sd=(m,a={})=>new Promise(r=>{const k=++i;p[k]=r;w.send(JSON.stringify({id:k,method:m,params:a}))});
const ev=async z=>{try{const r=await sd('Runtime.evaluate',{expression:z,returnByValue:true});if(r.exceptionDetails)return 'EXC';const v=r.result.result.value;return typeof v==='string'?v:JSON.stringify(v)}catch(e){return 'X'}};
await s(10000);
console.log('ROW='+String(await ev("(function(){var e=[...document.querySelectorAll('*')].filter(function(x){return x.children.length===0&&(x.innerText||'').trim()==='EARLY25'})[0];if(!e)return 'NO';var y=e;for(var i=0;i<4;i++)y=y.parentElement;return y.outerHTML.replace(/\\s+/g,' ').slice(0,1100)})()")));
await fetch(B+'/json/close/'+nt.id);w.close();process.exit(0)})();

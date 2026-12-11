const s=ms=>new Promise(r=>setTimeout(r,ms)),B='http://127.0.0.1:9222';
(async()=>{
const nt=await (await fetch(B+'/json/new?'+encodeURIComponent('https://payhip.com/builder/public'),{method:'PUT'})).json();
const w=new WebSocket(nt.webSocketDebuggerUrl);let i=0,p={};w.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
await new Promise(r=>w.onopen=r);
const sd=(m,a={})=>new Promise(r=>{const k=++i;p[k]=r;w.send(JSON.stringify({id:k,method:m,params:a}))});
const ev=async z=>{try{const r=await sd('Runtime.evaluate',{expression:z,returnByValue:true});if(r.exceptionDetails)return 'EXC';const v=r.result.result.value;return typeof v==='string'?v:JSON.stringify(v)}catch(e){return 'X'}};
await s(11000);
console.log('T='+String(await ev("location.href+' | '+document.title")));
console.log('BODY='+String(await ev("document.body.innerText.replace(/\\s+/g,' ').slice(0,1200)")));
console.log('CTRL='+String(await ev("(function(){var b=[].slice.call(document.querySelectorAll('button,a,li,div[role=button]'));var o=[];b.forEach(function(x){var t=(x.innerText||'').replace(/\\s+/g,' ').trim();if(t&&t.length<30&&o.indexOf(t)<0)o.push(t)});return o.slice(0,80).join(' | ')})()")));
await fetch(B+'/json/close/'+nt.id);w.close();process.exit(0)})();

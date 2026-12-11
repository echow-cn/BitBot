const s=ms=>new Promise(r=>setTimeout(r,ms)),B='http://127.0.0.1:9222';
(async()=>{
const nt=await (await fetch(B+'/json/new?'+encodeURIComponent('https://payhip.com/WeeStore'),{method:'PUT'})).json();
const w=new WebSocket(nt.webSocketDebuggerUrl);let i=0,p={};w.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
await new Promise(r=>w.onopen=r);
const sd=(m,a={})=>new Promise(r=>{const k=++i;p[k]=r;w.send(JSON.stringify({id:k,method:m,params:a}))});
const ev=async z=>{try{const r=await sd('Runtime.evaluate',{expression:z,returnByValue:true});return r.result.result.value}catch(e){return 'X'}};
await s(12000);
console.log('URL='+await ev('location.href'));
console.log('TITLE='+await ev('document.title'));
console.log('LINKS='+await ev("[...document.querySelectorAll('a')].map(a=>((a.innerText||'').replace(/\\s+/g,' ').trim()+'='+a.href)).filter(t=>t.length<90).slice(0,40).join(' | ')"));
console.log('FOOT='+await ev("(document.querySelector('footer')||{}).innerText"));
await fetch(B+'/json/close/'+nt.id);w.close();process.exit(0)})();

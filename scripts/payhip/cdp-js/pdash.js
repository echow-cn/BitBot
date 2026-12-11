const s=ms=>new Promise(r=>setTimeout(r,ms)),B='http://127.0.0.1:9222';
(async()=>{
const nt=await (await fetch(B+'/json/new?'+encodeURIComponent('https://payhip.com/dashboard'),{method:'PUT'})).json();
const w=new WebSocket(nt.webSocketDebuggerUrl);let i=0,p={};w.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
await new Promise(r=>w.onopen=r);
const sd=(m,a={})=>new Promise(r=>{const k=++i;p[k]=r;w.send(JSON.stringify({id:k,method:m,params:a}))});
const ev=async z=>{try{const r=await sd('Runtime.evaluate',{expression:z,returnByValue:true});if(r.exceptionDetails)return 'EXC';const v=r.result.result.value;return typeof v==='string'?v:JSON.stringify(v)}catch(e){return 'X'}};
await s(9000);
console.log('U='+String(await ev("location.href")));
console.log('T='+String(await ev("document.title")));
console.log('HREF='+String(await ev("(function(){var s={};[...document.querySelectorAll('a[href]')].forEach(function(a){var h=a.getAttribute('href');var t=(a.innerText||'').trim().slice(0,24);if(h.indexOf('dashboard')>=0||h.indexOf('account')>=0)s[h]=t});return Object.keys(s).map(function(k){return k+' :: '+s[k]}).join(' || ').slice(0,1200)})()")));
console.log('NAV='+String(await ev("document.body.innerText.replace(/\\s+/g,' ').slice(0,500)")));
await fetch(B+'/json/close/'+nt.id);w.close();process.exit(0)})();

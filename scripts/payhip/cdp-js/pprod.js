const s=ms=>new Promise(r=>setTimeout(r,ms)),B='http://127.0.0.1:9222';
(async()=>{
const nt=await (await fetch(B+'/json/new?'+encodeURIComponent('https://payhip.com/WeeStore/collection/a'),{method:'PUT'})).json();
const w=new WebSocket(nt.webSocketDebuggerUrl);let i=0,p={};w.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
await new Promise(r=>w.onopen=r);
const sd=(m,a={})=>new Promise(r=>{const k=++i;p[k]=r;w.send(JSON.stringify({id:k,method:m,params:a}))});
const ev=async z=>{try{const r=await sd('Runtime.evaluate',{expression:z,returnByValue:true});if(r.exceptionDetails)return 'EXC';const v=r.result.result.value;return typeof v==='string'?v:JSON.stringify(v)}catch(e){return 'X'}};
await s(7000);
for(let k=0;k<4;k++){await ev("window.scrollBy(0,600)");await s(1200)}
console.log('N='+String(await ev("document.querySelectorAll('a[href^=\"/b/\"]').length")));
console.log('PL='+String(await ev("(function(){var m={};[...document.querySelectorAll('a[href^=\"/b/\"]')].forEach(function(a){var h=a.getAttribute('href');if(!m[h])m[h]=(a.innerText||'').replace(/\\s+/g,' ').trim().slice(0,60)});return Object.keys(m).map(function(k){return k+' :: '+m[k]}).join(' ~~ ').slice(0,900)})()"));
await fetch(B+'/json/close/'+nt.id);w.close();process.exit(0)})();

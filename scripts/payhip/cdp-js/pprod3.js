const s=ms=>new Promise(r=>setTimeout(r,ms)),B='http://127.0.0.1:9222';
(async()=>{
const nt=await (await fetch(B+'/json/new?'+encodeURIComponent('https://payhip.com/WeeStore/collection/a'),{method:'PUT'})).json();
const w=new WebSocket(nt.webSocketDebuggerUrl);let i=0,p={};w.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
await new Promise(r=>w.onopen=r);
const sd=(m,a={})=>new Promise(r=>{const k=++i;p[k]=r;w.send(JSON.stringify({id:k,method:m,params:a}))});
const ev=async z=>{try{const r=await sd('Runtime.evaluate',{expression:z,returnByValue:true});if(r.exceptionDetails)return 'EXC';const v=r.result.result.value;return typeof v==='string'?v:JSON.stringify(v)}catch(e){return 'X'}};
await s(8000);
for(let k=0;k<4;k++){await ev('window.scrollBy(0,700)');await s(1300)}
const q="(function(){var as=[].slice.call(document.querySelectorAll('a'));var hs=as.map(function(a){return a.getAttribute('href')||''}).filter(function(x){return x.length>2});var u=[];hs.forEach(function(x){if(u.indexOf(x)<0)u.push(x)});return 'URLS='+u.slice(0,22).join(' | ')+' BODY='+document.body.innerText.replace(/\\s+/g,' ').slice(0,350)})()";
console.log('R='+String(await ev(q)).slice(0,1400));
await fetch(B+'/json/close/'+nt.id);w.close();process.exit(0)})();

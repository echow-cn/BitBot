const s=ms=>new Promise(r=>setTimeout(r,ms)),B='http://127.0.0.1:9222';
(async()=>{
const nt=await (await fetch(B+'/json/new?'+encodeURIComponent('https://payhip.com/WeeStore'),{method:'PUT'})).json();
const w=new WebSocket(nt.webSocketDebuggerUrl);let i=0,p={};w.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
await new Promise(r=>w.onopen=r);
const sd=(m,a={})=>new Promise(r=>{const k=++i;p[k]=r;w.send(JSON.stringify({id:k,method:m,params:a}))});
const ev=async z=>{try{const r=await sd('Runtime.evaluate',{expression:z,returnByValue:true});if(r.exceptionDetails)return 'EXC';const v=r.result.result.value;return typeof v==='string'?v:JSON.stringify(v)}catch(e){return 'X'}};
await s(8000);
for(let k=0;k<6;k++){await ev('window.scrollBy(0,700)');await s(1200)}
const q="(function(){var as=[].slice.call(document.querySelectorAll('a'));var out=[];as.forEach(function(a){var h=a.getAttribute('href')||'';var t=(a.innerText||'').replace(/\\s+/g,' ').trim().slice(0,30);if(h&&h!=='#'&&out.indexOf(h+'=>'+t)<0)out.push(h+'=>'+t)});return 'L='+out.slice(0,30).join(' | ').slice(0,1200)+' T='+document.title})()";
console.log(String(await ev(q)).slice(0,1400));
await fetch(B+'/json/close/'+nt.id);w.close();process.exit(0)})();

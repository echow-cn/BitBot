const s=ms=>new Promise(r=>setTimeout(r,ms)),B='http://127.0.0.1:9222';
(async()=>{
const t=await (await fetch(B+'/json/new?https://payhip.com/dashboard/products',{method:'PUT'})).json();
await s(5000);
const list=await (await fetch(B+'/json/list')).json();
const pg=list.find(x=>x.id===t.id);
if(!pg){console.log('NO_TAB');process.exit(0)}
const w=new WebSocket(pg.webSocketDebuggerUrl);let i=0,p={};w.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
await new Promise(r=>w.onopen=r);
const sd=(m,a={})=>new Promise(r=>{const k=++i;p[k]=r;w.send(JSON.stringify({id:k,method:m,params:a}))});
const ev=async z=>{try{const r=await sd('Runtime.evaluate',{expression:z,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)return 'EXC:'+JSON.stringify(r.exceptionDetails).slice(0,200);return r.result.result.value}catch(e){return 'X:'+e.message}};
console.log('URL='+String(await ev("location.href")));
console.log('ROWS='+JSON.stringify(await ev("(function(){var o=[];[].slice.call(document.querySelectorAll('a')).forEach(function(a){var h=a.getAttribute('href')||'';if(h.indexOf('/products/')<0||h.indexOf('/edit')<0)return;var r=a.getBoundingClientRect();if(r.width<5)return;o.push((a.innerText||'').replace(/\\s+/g,' ').slice(0,40)+' => '+h)});return Array.from(new Set(o)).slice(0,20)})()")).slice(0,1200));
console.log('BODY='+String(await ev("document.body.innerText.replace(/\\s+/g,' ').slice(0,400)")));
await w.close();process.exit(0)})();

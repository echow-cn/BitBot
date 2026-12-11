const s=ms=>new Promise(r=>setTimeout(r,ms)),B='http://127.0.0.1:9222';
(async()=>{
const t=await (await fetch(B+'/json/new?https://payhip.com/WeeStore',{method:'PUT'})).json();
const id=t.id;
await s(5000);
const list=await (await fetch(B+'/json/list')).json();
const pg=list.find(x=>x.id===id)||list.find(x=>x.url.indexOf('payhip.com/WeeStore')>=0&&x.type==='page');
if(!pg){console.log('NO_TAB');process.exit(0)}
const w=new WebSocket(pg.webSocketDebuggerUrl);let i=0,p={};w.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
await new Promise(r=>w.onopen=r);
const sd=(m,a={})=>new Promise(r=>{const k=++i;p[k]=r;w.send(JSON.stringify({id:k,method:m,params:a}))});
const ev=async z=>{try{const r=await sd('Runtime.evaluate',{expression:z,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)return 'EXC:'+JSON.stringify(r.exceptionDetails).slice(0,200);const v=r.result.result.value;return typeof v==='string'?v:JSON.stringify(v)}catch(e){return 'X:'+e.message}};
console.log('URL='+String(await ev("location.href")));
console.log('NAV='+String(await ev("(function(){var o=[];[].slice.call(document.querySelectorAll('a')).forEach(function(a){var t=(a.innerText||'').replace(/\\s+/g,' ').trim();var b=a.getBoundingClientRect();if(!t||t.length>28||b.y<0||b.y>260||b.width<8)return;o.push(t+'|'+(a.getAttribute('href')||'').slice(0,60))});return Array.from(new Set(o)).join(' ; ').slice(0,700)})()")));
await sd('Target.closeTarget',{targetId:id}).catch(()=>{});
await w.close();process.exit(0)})();

const s=ms=>new Promise(r=>setTimeout(r,ms)),B='http://127.0.0.1:9222';
(async()=>{
const list=await (await fetch(B+'/json/list')).json();
const pg=list.find(x=>x.type==='page'&&x.url.indexOf('/builder/public')>=0);
if(!pg){console.log('NO_TAB');process.exit(0)}
const w=new WebSocket(pg.webSocketDebuggerUrl);let i=0,p={};w.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
await new Promise(r=>w.onopen=r);
const sd=(m,a={})=>new Promise(r=>{const k=++i;p[k]=r;w.send(JSON.stringify({id:k,method:m,params:a}))});
const ev=async z=>{try{const r=await sd('Runtime.evaluate',{expression:z,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)return 'EXC:'+JSON.stringify(r.exceptionDetails).slice(0,200);const v=r.result.result.value;return typeof v==='string'?v:JSON.stringify(v)}catch(e){return 'X:'+e.message}};
console.log('C1='+String(await ev("(function(){var m=document.querySelector('.sidebar-menu');var b=[].slice.call(m.querySelectorAll('a.js-horizontal-tab-link')).filter(function(x){return /^Navigation Links$/.test((x.innerText||'').trim())});if(!b.length)return 'NO';b[0].click();var r=b[0].getBoundingClientRect();return 'CLK h='+Math.round(r.height)+' y='+Math.round(r.y)})()")));
await s(2000);
console.log('LEN='+String(await ev("(document.querySelector('.sidebar-menu')||document.body).innerText.length")));
console.log('TAIL='+String(await ev("(function(){var m=document.querySelector('.sidebar-menu');var t=m?m.innerText:'';return t.replace(/\\s+/g,' ').slice(0,1600)})()")));
await w.close();process.exit(0)})();

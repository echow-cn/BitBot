const s=ms=>new Promise(r=>setTimeout(r,ms)),B='http://127.0.0.1:9222';
(async()=>{
const list=await (await fetch(B+'/json/list')).json();
const pg=list.find(x=>x.type==='page'&&x.url.indexOf('/builder/public')>=0);
if(!pg){console.log('NO_TAB');process.exit(0)}
const w=new WebSocket(pg.webSocketDebuggerUrl);let i=0,p={};w.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
await new Promise(r=>w.onopen=r);
const sd=(m,a={})=>new Promise(r=>{const k=++i;p[k]=r;w.send(JSON.stringify({id:k,method:m,params:a}))});
const ev=async z=>{try{const r=await sd('Runtime.evaluate',{expression:z,returnByValue:true});if(r.exceptionDetails)return 'EXC:'+JSON.stringify(r.exceptionDetails).slice(0,200);const v=r.result.result.value;return typeof v==='string'?v:JSON.stringify(v)}catch(e){return 'X:'+e.message}};
console.log('A='+String(await ev("(function(){var els=[].slice.call(document.querySelectorAll('*')).filter(function(e){return e.children.length===0 && /Navigation Links/.test(e.innerText||'')});return els.map(function(e){var p=e.parentElement;return e.tagName+'.'+e.className+' <= '+p.tagName+'.'+p.className+' <= '+p.parentElement.tagName+'.'+p.parentElement.className}).join(' @@ ').slice(0,600)})()")));
console.log('B='+String(await ev("(function(){var h=document.querySelector('header');return h? h.className+' || '+(h.innerText||'').replace(/\\s+/g,' ').slice(0,200):'NOHEADER'})()")));
await w.close();process.exit(0)})();

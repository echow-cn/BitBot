const s=ms=>new Promise(r=>setTimeout(r,ms)),B='http://127.0.0.1:9222';
(async()=>{
const list=await (await fetch(B+'/json/list')).json();
const pg=list.find(x=>x.type==='page'&&x.url.indexOf('/builder/public')>=0);
if(!pg){console.log('NO_TAB');process.exit(0)}
const w=new WebSocket(pg.webSocketDebuggerUrl);let i=0,p={};w.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
await new Promise(r=>w.onopen=r);
const sd=(m,a={})=>new Promise(r=>{const k=++i;p[k]=r;w.send(JSON.stringify({id:k,method:m,params:a}))});
const ev=async z=>{try{const r=await sd('Runtime.evaluate',{expression:z,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)return 'EXC:'+JSON.stringify(r.exceptionDetails).slice(0,200);const v=r.result.result.value;return typeof v==='string'?v:JSON.stringify(v)}catch(e){return 'X:'+e.message}};
console.log('INS='+String(await ev("(function(){var o=[];[].slice.call(document.querySelectorAll('input')).forEach(function(e,i){var r=e.getBoundingClientRect();if(r.width<20&&r.height<20&&r.x===0)return;o.push(i+':'+e.type+' ph='+(e.placeholder||'').slice(0,30)+' cls='+(e.className||'').toString().slice(0,40)+' vis='+(r.width>10)+'@'+Math.round(r.x)+','+Math.round(r.y))});return o.join(' ; ').slice(0,900)})()")));
console.log('WRAP='+String(await ev("(function(){var e=document.querySelector(\"input[placeholder='eg. About us']\");if(!e)return 'NO';var o=[],n=e;for(var i=0;i<6&&n;i++){o.push(n.tagName+'.'+(n.className||'').toString().slice(0,30));n=n.parentElement}return o.join(' > ')})()")));
console.log('DLGHTML='+String(await ev("(function(){var e=document.querySelector(\"input[placeholder='eg. About us']\");if(!e)return 'NO';var n=e;for(var i=0;i<8;i++){n=n.parentElement;if(!n)break;if(/nav/i.test(n.className||'')||n.querySelectorAll('input').length>=2)break}return (n.outerHTML||'').replace(/\\s+/g,' ').slice(0,1000)})()")));
await w.close();process.exit(0)})();

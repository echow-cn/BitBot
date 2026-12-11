const s=ms=>new Promise(r=>setTimeout(r,ms)),B='http://127.0.0.1:9222';
(async()=>{
const list=await (await fetch(B+'/json/list')).json();
const pg=list.find(x=>x.type==='page'&&x.url.indexOf('/builder/public')>=0);
if(!pg){console.log('NO_TAB');process.exit(0)}
const w=new WebSocket(pg.webSocketDebuggerUrl);let i=0,p={};w.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
await new Promise(r=>w.onopen=r);
const sd=(m,a={})=>new Promise(r=>{const k=++i;p[k]=r;w.send(JSON.stringify({id:k,method:m,params:a}))});
const ev=async z=>{try{const r=await sd('Runtime.evaluate',{expression:z,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)return 'EXC:'+JSON.stringify(r.exceptionDetails).slice(0,300);const v=r.result.result.value;return typeof v==='string'?v:JSON.stringify(v)}catch(e){return 'X:'+e.message}};
console.log('NAV='+String(await ev("(function(){var o=[];[].slice.call(document.querySelectorAll('.js-navigation-menu-item')).forEach(function(e){var b=e.getBoundingClientRect();if(b.width<30)return;o.push((e.innerText||'').replace(/\\s+/g,' ').trim().slice(0,30))});return o.join(' / ')})()")));
console.log('NAMES='+String(await ev("(function(){var o=[];[].slice.call(document.querySelectorAll('input')).forEach(function(e){if(/navigation-menu-item-name/.test(e.className)&&e.value)o.push(e.value)});return o.join(' / ')})()")));
console.log('SIDE='+String(await ev("(function(){var m=document.querySelector('.sidebar-menu');return m?m.innerText.replace(/\\s+/g,' ').slice(0,500):'NO'})()")));
await w.close();process.exit(0)})();

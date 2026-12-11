const s=ms=>new Promise(r=>setTimeout(r,ms)),B='http://127.0.0.1:9222';
(async()=>{
const list=await (await fetch(B+'/json/list')).json();
const pg=list.find(x=>x.type==='page'&&x.url.indexOf('/builder/public')>=0);
if(!pg){console.log('NO_TAB');process.exit(0)}
const w=new WebSocket(pg.webSocketDebuggerUrl);let i=0,p={};w.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
await new Promise(r=>w.onopen=r);
const sd=(m,a={})=>new Promise(r=>{const k=++i;p[k]=r;w.send(JSON.stringify({id:k,method:m,params:a}))});
const ev=async z=>{try{const r=await sd('Runtime.evaluate',{expression:z,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)return 'EXC:'+JSON.stringify(r.exceptionDetails).slice(0,250);const v=r.result.result.value;return typeof v==='string'?v:JSON.stringify(v)}catch(e){return 'X:'+e.message}};
console.log('MODAL='+String(await ev("(function(){var m=[].slice.call(document.querySelectorAll('.modal')).filter(function(e){return e.getBoundingClientRect().width>100&&getComputedStyle(e).display!=='none'});return m.length+' '+m.map(function(e){return (e.innerText||'').replace(/\\s+/g,' ').slice(0,120)}).join('|')})()")));
console.log('NAVLIST='+String(await ev("(function(){var o=[];[].slice.call(document.querySelectorAll('.js-navigation-menu-item, [class*=navigation-menu-item]')).forEach(function(e){var b=e.getBoundingClientRect();if(b.width<20)return;o.push(e.className.toString().slice(0,30)+'='+(e.innerText||'').replace(/\\s+/g,' ').trim().slice(0,40)+'@'+Math.round(b.y))});return o.slice(0,20).join(' ; ').slice(0,800)})()")));
console.log('SIDE='+String(await ev("(function(){var m=document.querySelector('.sidebar-menu');return m?m.innerText.replace(/\\s+/g,' ').slice(0,700):'NO'})()")));
console.log('HDRLINKS='+String(await ev("(function(){var o=[];[].slice.call(document.querySelectorAll('a')).forEach(function(a){var t=(a.innerText||'').replace(/\\s+/g,' ').trim();var b=a.getBoundingClientRect();if(!t||t.length>25||b.width<5||b.y<0||b.y>200)return;o.push(t+'->'+(a.getAttribute('href')||''))});return Array.from(new Set(o)).slice(0,20).join(' ; ').slice(0,700)})()")));
await w.close();process.exit(0)})();

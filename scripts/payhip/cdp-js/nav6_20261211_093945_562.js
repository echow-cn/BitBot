const s=ms=>new Promise(r=>setTimeout(r,ms)),B='http://127.0.0.1:9222';
(async()=>{
const list=await (await fetch(B+'/json/list')).json();
const pg=list.find(x=>x.type==='page'&&x.url.indexOf('/builder/public')>=0);
if(!pg){console.log('NO_TAB');process.exit(0)}
const w=new WebSocket(pg.webSocketDebuggerUrl);let i=0,p={};w.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
await new Promise(r=>w.onopen=r);
const sd=(m,a={})=>new Promise(r=>{const k=++i;p[k]=r;w.send(JSON.stringify({id:k,method:m,params:a}))});
const ev=async z=>{try{const r=await sd('Runtime.evaluate',{expression:z,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)return 'EXC:'+JSON.stringify(r.exceptionDetails).slice(0,200);const v=r.result.result.value;return typeof v==='string'?v:JSON.stringify(v)}catch(e){return 'X:'+e.message}};
console.log('ROWS='+String(await ev("(function(){var m=document.querySelector('.sidebar-menu');if(!m)return 'NOSIDE';var ins=[].slice.call(m.querySelectorAll('input'));return ins.map(function(e,i){var r=e.getBoundingClientRect();return i+':'+e.type+'='+(e.value||'').slice(0,40)+'@'+Math.round(r.x)+','+Math.round(r.y)}).join(' ; ').slice(0,900)})()")));
const box=await ev("(function(){var m=document.querySelector('.sidebar-menu');var b=[].slice.call(m.querySelectorAll('button,a')).filter(function(x){return /^Add Link$/.test((x.innerText||'').trim())&&x.getBoundingClientRect().width>0});if(!b.length)return 'NOBTN';var r=b[0].getBoundingClientRect();return JSON.stringify({x:Math.round(r.x+r.width/2),y:Math.round(r.y+r.height/2)})})()");
console.log('BOX='+String(box));
try{const b=JSON.parse(String(box));for(const ty of ['mousePressed','mouseReleased']){await sd('Input.dispatchMouseEvent',{type:ty,x:b.x,y:b.y,button:'left',clickCount:1})}}catch(e){console.log('CLICKFAIL')}
await s(2000);
console.log('AFTER='+String(await ev("(function(){var m=document.querySelector('.sidebar-menu');if(!m)return 'NOSIDE';var ins=[].slice.call(m.querySelectorAll('input'));var t=m.innerText.replace(/\\s+/g,' ').slice(0,400);return 'N='+ins.length+' :: '+ins.map(function(e,i){return i+':'+e.type+'='+(e.value||'').slice(0,30)}).join(' ; ')+' TEXT='+t})()")));
await w.close();process.exit(0)})();

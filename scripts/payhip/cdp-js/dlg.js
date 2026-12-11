const s=ms=>new Promise(r=>setTimeout(r,ms)),B='http://127.0.0.1:9222';
const VM="(function(){var ms=[].slice.call(document.querySelectorAll('.modal')).filter(function(e){var b=e.getBoundingClientRect();return b.width>200&&b.height>100&&getComputedStyle(e).display!=='none'});return ms.length?ms[0]:null})()";
(async()=>{
const list=await (await fetch(B+'/json/list')).json();
const pg=list.find(x=>x.type==='page'&&x.url.indexOf('/builder/public')>=0);
if(!pg){console.log('NO_TAB');process.exit(0)}
const w=new WebSocket(pg.webSocketDebuggerUrl);let i=0,p={};w.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
await new Promise(r=>w.onopen=r);
const sd=(m,a={})=>new Promise(r=>{const k=++i;p[k]=r;w.send(JSON.stringify({id:k,method:m,params:a}))});
const ev=async z=>{try{const r=await sd('Runtime.evaluate',{expression:z,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)return 'EXC:'+JSON.stringify(r.exceptionDetails).slice(0,300);const v=r.result.result.value;return typeof v==='string'?v:JSON.stringify(v)}catch(e){return 'X:'+e.message}};
console.log('BTNS='+String(await ev("(function(){var m="+VM+";if(!m)return 'NOMODAL';var o=[];[].slice.call(m.querySelectorAll('button')).forEach(function(b){var r=b.getBoundingClientRect();o.push('['+(b.innerText||'').replace(/\\s+/g,' ').trim().slice(0,20)+']@'+Math.round(r.x)+','+Math.round(r.y)+' w='+Math.round(r.width)+' dis='+b.disabled+' cls='+(b.className||'').toString().slice(0,30))});return o.join(' ; ').slice(0,700)})()")));
console.log('PICK='+String(await ev("(function(){var m="+VM+";if(!m)return 'NOMODAL';var o=[];[].slice.call(m.querySelectorAll('.js-url-picker-component')).forEach(function(c){var r=c.getBoundingClientRect();o.push('has-url='+c.getAttribute('data-has-url')+' ctx='+c.getAttribute('data-context-is-navigation-menu-picker')+' w='+Math.round(r.width)+' src='+((c.getAttribute('data-url-object-src-json')||'').slice(0,100))+' txt='+(c.innerText||'').replace(/\\s+/g,' ').slice(0,40))});return o.join(' ;; ').slice(0,700)})()")));
await w.close();process.exit(0)})();

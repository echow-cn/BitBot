const s=ms=>new Promise(r=>setTimeout(r,ms)),B='http://127.0.0.1:9222';
(async()=>{
const list=await (await fetch(B+'/json/list')).json();
const pg=list.find(x=>x.type==='page'&&x.url.indexOf('/builder/public')>=0);
if(!pg){console.log('NO_TAB');process.exit(0)}
const w=new WebSocket(pg.webSocketDebuggerUrl);let i=0,p={};w.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
await new Promise(r=>w.onopen=r);
const sd=(m,a={})=>new Promise(r=>{const k=++i;p[k]=r;w.send(JSON.stringify({id:k,method:m,params:a}))});
const ev=async z=>{try{const r=await sd('Runtime.evaluate',{expression:z,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)return 'EXC:'+JSON.stringify(r.exceptionDetails).slice(0,250);const v=r.result.result.value;return typeof v==='string'?v:JSON.stringify(v)}catch(e){return 'X:'+e.message}};
console.log('W='+String(await ev("(function(){var w=document.querySelector('.js-url-picker-component');if(!w)return 'NO';var c=w.cloneNode(true);[].slice.call(c.querySelectorAll('script,style')).forEach(function(x){x.remove()});return c.outerHTML.replace(/\\s+/g,' ').slice(0,1600)})()")));
console.log('ERR='+String(await ev("(function(){var m=document.querySelector('.modal');if(!m)return 'NOMODAL';var o=[];[].slice.call(m.querySelectorAll('.error,.alert,.help-block,.text-danger,.has-error,input,button')).forEach(function(e){if(!e.innerText&&e.tagName!=='INPUT')return;var b=e.getBoundingClientRect();o.push(e.tagName+'.'+(e.className||'').toString().slice(0,28)+'@'+Math.round(b.x)+','+Math.round(b.y)+'='+((e.innerText||e.value||'').replace(/\\s+/g,' ').trim().slice(0,40)))});return o.slice(0,25).join(' ; ').slice(0,1200)})()")));
await w.close();process.exit(0)})();

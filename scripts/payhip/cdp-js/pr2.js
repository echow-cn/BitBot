const s=ms=>new Promise(r=>setTimeout(r,ms)),B='http://127.0.0.1:9222';
(async()=>{
const list=await (await fetch(B+'/json/list')).json();
const pg=list.find(x=>x.type==='page'&&x.url.indexOf('/builder/public')>=0);
if(!pg){console.log('NO_TAB');process.exit(0)}
const w=new WebSocket(pg.webSocketDebuggerUrl);let i=0,p={};w.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
await new Promise(r=>w.onopen=r);
const sd=(m,a={})=>new Promise(r=>{const k=++i;p[k]=r;w.send(JSON.stringify({id:k,method:m,params:a}))});
const ev=async z=>{try{const r=await sd('Runtime.evaluate',{expression:z,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)return 'EXC:'+JSON.stringify(r.exceptionDetails).slice(0,250);const v=r.result.result.value;return typeof v==='string'?v:JSON.stringify(v)}catch(e){return 'X:'+e.message}};
console.log('U='+String(await ev("(function(){var o=[];[].slice.call(document.querySelectorAll('.js-url-picker-input')).forEach(function(e,i){var b=e.getBoundingClientRect();o.push(i+' w='+Math.round(b.width)+' h='+Math.round(b.height)+' x='+Math.round(b.x)+' y='+Math.round(b.y)+' val='+(e.value||'')+' disp='+getComputedStyle(e).display+' vis='+getComputedStyle(e).visibility)});return o.join(' ; ')})()")));
console.log('M='+String(await ev("(function(){var m=[].slice.call(document.querySelectorAll('.modal')).filter(function(e){return e.getBoundingClientRect().width>100});if(!m.length)return 'NOMODAL';var mm=m[0];var o=[];[].slice.call(mm.querySelectorAll('input')).forEach(function(e,i){var b=e.getBoundingClientRect();o.push(i+':'+e.type+' w='+Math.round(b.width)+' val='+(e.value||'').slice(0,40))});return 'n='+m.length+' '+o.join(' ; ')})()")));
console.log('ACT='+String(await ev("(function(){var a=document.activeElement;return a? a.tagName+'.'+(a.className||'').toString().slice(0,40):'NONE'})()")));
await w.close();process.exit(0)})();

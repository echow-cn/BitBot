const s=ms=>new Promise(r=>setTimeout(r,ms)),B='http://127.0.0.1:9222';
(async()=>{
const list=await (await fetch(B+'/json/list')).json();
const pg=list.find(x=>x.type==='page'&&x.url.indexOf('/builder/public')>=0);
if(!pg){console.log('NO_TAB');process.exit(0)}
const w=new WebSocket(pg.webSocketDebuggerUrl);let i=0,p={};w.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
await new Promise(r=>w.onopen=r);
const sd=(m,a={})=>new Promise(r=>{const k=++i;p[k]=r;w.send(JSON.stringify({id:k,method:m,params:a}))});
const ev=async z=>{try{const r=await sd('Runtime.evaluate',{expression:z,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)return 'EXC:'+JSON.stringify(r.exceptionDetails).slice(0,300);const v=r.result.result.value;return typeof v==='string'?v:JSON.stringify(v)}catch(e){return 'X:'+e.message}};
const click=async(x,y)=>{for(const ty of ['mousePressed','mouseReleased'])await sd('Input.dispatchMouseEvent',{type:ty,x,y,button:'left',clickCount:1})};
console.log('BTNS='+String(await ev("(function(){var o=[];[].slice.call(document.querySelectorAll('button,a')).forEach(function(b){var t=(b.innerText||'').replace(/\\s+/g,' ').trim();if(!/save|publish|discard|changes/i.test(t))return;var r=b.getBoundingClientRect();if(r.width<10)return;o.push('['+t.slice(0,22)+']@'+Math.round(r.x)+','+Math.round(r.y)+' w='+Math.round(r.width)+' dis='+b.disabled+' cls='+(b.className||'').toString().slice(0,26))});return o.join(' ; ').slice(0,900)})()")));
await w.close();process.exit(0)})();

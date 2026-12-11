const s=ms=>new Promise(r=>setTimeout(r,ms)),B='http://127.0.0.1:9222';
(async()=>{
const list=await (await fetch(B+'/json/list')).json();
const pg=list.find(x=>x.type==='page'&&x.url.indexOf('/builder/public')>=0);
if(!pg){console.log('NO_TAB');process.exit(0)}
const w=new WebSocket(pg.webSocketDebuggerUrl);let i=0,p={};w.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
await new Promise(r=>w.onopen=r);
const sd=(m,a={})=>new Promise(r=>{const k=++i;p[k]=r;w.send(JSON.stringify({id:k,method:m,params:a}))});
const ev=async z=>{try{const r=await sd('Runtime.evaluate',{expression:z,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)return 'EXC:'+JSON.stringify(r.exceptionDetails).slice(0,200);const v=r.result.result.value;return typeof v==='string'?v:JSON.stringify(v)}catch(e){return 'X:'+e.message}};
const box=await ev("(function(){var b=[].slice.call(document.querySelectorAll('button')).filter(function(x){return /Edit Navigation Links/.test(x.innerText||'')&&x.getBoundingClientRect().width>0});if(!b.length)return 'NOBTN';var r=b[0].getBoundingClientRect();return JSON.stringify({x:Math.round(r.x+r.width/2),y:Math.round(r.y+r.height/2),w:Math.round(r.width)})})()");
console.log('BOX='+String(box));
try{
 const b=JSON.parse(String(box));
 for(const ty of ['mousePressed','mouseReleased']){await sd('Input.dispatchMouseEvent',{type:ty,x:b.x,y:b.y,button:'left',clickCount:1})}
}catch(e){}
await s(3000);
console.log('SIDE='+String(await ev("(function(){var m=document.querySelector('.sidebar-menu');return m? m.innerText.replace(/\\s+/g,' ').slice(0,900):'NOSIDE'})()")));
console.log('V='+String(await ev("(function(){var o=[];[].slice.call(document.querySelectorAll('input,select,button,a')).forEach(function(e){var r=e.getBoundingClientRect();if(r.width<=2||r.height<=2)return;if(r.x>360)return;var t=(e.tagName==='INPUT'||e.tagName==='SELECT')?('#'+(e.type||'')+' val='+(e.value||'')):'<'+((e.innerText||'').replace(/\\s+/g,' ').trim().slice(0,26))+'>';o.push(t)});return o.slice(0,40).join(' ; ').slice(0,1200)})()")));
await w.close();process.exit(0)})();

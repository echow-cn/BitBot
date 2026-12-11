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
const c=String(await ev("(function(){var b=[].slice.call(document.querySelectorAll('button,a')).filter(function(x){return /^Save Changes$/i.test((x.innerText||'').trim())&&x.getBoundingClientRect().width>40});if(!b.length)return 'NOBTN';var r=b[0].getBoundingClientRect();return Math.round(r.x+r.width/2)+','+Math.round(r.y+r.height/2)})()"));
console.log('SAVE='+c);
if(c.indexOf(',')>0){const xy=c.split(',');await click(+xy[0],+xy[1])}
await s(4000);
console.log('AFTER='+String(await ev("(function(){var t=document.body.innerText.replace(/\\s+/g,' ');var m=t.match(/Saved[^.]{0,30}|Saving[^.]{0,20}|error[^.]{0,40}/i);return 'SAVEBTN='+([].slice.call(document.querySelectorAll('button')).filter(function(x){return /^Save Changes$/i.test((x.innerText||'').trim())}).length)+' HINT='+(m?m[0]:'none')})()")));
await w.close();process.exit(0)})();

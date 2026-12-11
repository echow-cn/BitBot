const s=ms=>new Promise(r=>setTimeout(r,ms)),B='http://127.0.0.1:9222';
const LABEL=process.argv[2], URLV=process.argv[3];
(async()=>{
const list=await (await fetch(B+'/json/list')).json();
const pg=list.find(x=>x.type==='page'&&x.url.indexOf('/builder/public')>=0);
if(!pg){console.log('NO_TAB');process.exit(0)}
const w=new WebSocket(pg.webSocketDebuggerUrl);let i=0,p={};w.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
await new Promise(r=>w.onopen=r);
const sd=(m,a={})=>new Promise(r=>{const k=++i;p[k]=r;w.send(JSON.stringify({id:k,method:m,params:a}))});
const ev=async z=>{try{const r=await sd('Runtime.evaluate',{expression:z,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)return 'EXC:'+JSON.stringify(r.exceptionDetails).slice(0,200);const v=r.result.result.value;return typeof v==='string'?v:JSON.stringify(v)}catch(e){return 'X:'+e.message}};
const click=async(x,y)=>{for(const ty of ['mousePressed','mouseReleased'])await sd('Input.dispatchMouseEvent',{type:ty,x,y,button:'left',clickCount:1})};
const pos=async(sel)=>String(await ev("(function(){var e=document.querySelector("+JSON.stringify(sel)+");if(!e)return 'NO';var r=e.getBoundingClientRect();return Math.round(r.x+r.width/2)+','+Math.round(r.y+r.height/2)})()"));
const lp=await pos("input[placeholder='eg. About us']");
const up=await pos("input[placeholder='Paste your link (or type to search)']");
console.log('POS='+lp+' | '+up);
if(lp==='NO'||up==='NO'){console.log('NOPANEL');await w.close();process.exit(0)}
let a=lp.split(','),b=up.split(',');
await click(+a[0],+a[1]);await s(300);
await sd('Input.insertText',{text:LABEL});await s(400);
await click(+b[0],+b[1]);await s(300);
await sd('Input.insertText',{text:URLV});await s(1200);
console.log('VALS='+String(await ev("(function(){var l=document.querySelector(\"input[placeholder='eg. About us']\").value;var u=document.querySelector(\"input[placeholder='Paste your link (or type to search)']\").value;return 'L='+l+' U='+u})()")));
const bp=await ev("(function(){var b=[].slice.call(document.querySelectorAll('button')).filter(function(x){return /^Add Navigation Link$/.test((x.innerText||'').trim())});if(!b.length)return 'NO';var r=b[0].getBoundingClientRect();return Math.round(r.x+r.width/2)+','+Math.round(r.y+r.height/2)+','+Math.round(r.width)})()");
console.log('BTN='+String(bp));
try{const c=String(bp).split(',');if(c[0]!=='NO')await click(+c[0],+c[1])}catch(e){}
await s(2000);
console.log('AFTER='+String(await ev("(function(){var m=document.querySelector('.sidebar-menu');var t=m?m.innerText.replace(/\\s+/g,' '):'';return 'TXT='+t.slice(0,600)+' || HASDLG='+(document.querySelector(\"input[placeholder='eg. About us']\")?'YES':'NO')})()")));
await w.close();process.exit(0)})();

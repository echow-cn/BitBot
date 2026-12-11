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
const clickBtn=async re=>{const c=String(await ev("(function(){var b=[].slice.call(document.querySelectorAll('button')).filter(function(x){var t=(x.innerText||'').trim();return new RegExp("+JSON.stringify(re)+").test(t)&&x.getBoundingClientRect().width>40&&x.getBoundingClientRect().y>-5&&x.getBoundingClientRect().y<120});if(!b.length)return 'NO';var r=b[0].getBoundingClientRect();return Math.round(r.x+r.width/2)+','+Math.round(r.y+r.height/2)})()"));if(c==='NO')return c;const xy=c.split(',');await click(+xy[0],+xy[1]);return c};
console.log('SAVE='+await clickBtn('^Save Changes$'));
await s(3500);
console.log('S1='+String(await ev("(function(){var t=document.body.innerText.replace(/\\s+/g,' ');var m=t.match(/[Ss]aved[^.]{0,40}|[Pp]ublished[^.]{0,40}|[Ss]aving[^.]{0,20}/);return m?m[0]:'none'})()")));
console.log('PUB='+await clickBtn('^Publish$'));
await s(3000);
console.log('MODAL='+String(await ev("(function(){var ms=[].slice.call(document.querySelectorAll('.modal')).filter(function(e){return e.getBoundingClientRect().width>150&&getComputedStyle(e).display!=='none'});if(!ms.length)return 'NO';return ms[0].innerText.replace(/\\s+/g,' ').slice(0,400)})()")));
await w.close();process.exit(0)})();

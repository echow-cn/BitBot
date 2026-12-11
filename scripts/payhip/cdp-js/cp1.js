const s=ms=>new Promise(r=>setTimeout(r,ms)),B='http://127.0.0.1:9222';
const VM="(function(){var ms=[].slice.call(document.querySelectorAll('.modal')).filter(function(e){var b=e.getBoundingClientRect();return b.width>200&&b.height>100&&getComputedStyle(e).display!=='none'});return ms.length?ms[0]:null})()";
(async()=>{
const list=await (await fetch(B+'/json/list')).json();
const pg=list.find(x=>x.type==='page'&&x.url.indexOf('/builder/public')>=0);
if(!pg){console.log('NO_TAB');process.exit(0)}
const w=new WebSocket(pg.webSocketDebuggerUrl);let i=0,p={};w.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
await new Promise(r=>w.onopen=r);
const sd=(m,a={})=>new Promise(r=>{const k=++i;p[k]=r;w.send(JSON.stringify({id:k,method:m,params:a}))});
const ev=async z=>{try{const r=await sd('Runtime.evaluate',{expression:z,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)return 'EXC:'+JSON.stringify(r.exceptionDetails).slice(0,250);const v=r.result.result.value;return typeof v==='string'?v:JSON.stringify(v)}catch(e){return 'X:'+e.message}};
const click=async(x,y)=>{for(const ty of ['mousePressed','mouseReleased'])await sd('Input.dispatchMouseEvent',{type:ty,x,y,button:'left',clickCount:1})};
const c=String(await ev("(function(){var m="+VM+";if(!m)return 'NOMODAL';var p=m.querySelector('.js-url-picker-popover');if(!p)return 'NOPOP';var it=[].slice.call(p.querySelectorAll('a')).filter(function(a){return /^Custom Pages$/.test((a.innerText||'').trim())});if(!it.length)return 'NOITEM';var b=it[0].getBoundingClientRect();return Math.round(b.x+b.width/2)+','+Math.round(b.y+b.height/2)})()"));
console.log('CP='+c);
if(c.indexOf(',')>0){const xy=c.split(',');await click(+xy[0],+xy[1])}
await s(3000);
console.log('POP2='+String(await ev("(function(){var m="+VM+";if(!m)return 'NOMODAL';var p=m.querySelector('.js-url-picker-popover');if(!p)return 'NOPOP';return 'disp='+getComputedStyle(p).display+' TXT='+p.innerText.replace(/\\s+/g,' ').slice(0,500)})()")));
console.log('ITEMS2='+String(await ev("(function(){var m="+VM+";var p=m?m.querySelector('.js-url-picker-popover'):null;if(!p)return 'NOPOP';var o=[];[].slice.call(p.querySelectorAll('a')).forEach(function(a){var b=a.getBoundingClientRect();if(b.width<40||b.height<8)return;var t=(a.innerText||'').replace(/\\s+/g,' ').trim();if(!t)return;o.push(t.slice(0,50)+'@'+Math.round(b.x)+','+Math.round(b.y))});return o.slice(0,15).join(' ; ').slice(0,800)})()")));
await w.close();process.exit(0)})();

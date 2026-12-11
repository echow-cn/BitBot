const s=ms=>new Promise(r=>setTimeout(r,ms)),B='http://127.0.0.1:9222';
const KW=decodeURIComponent(process.argv[2]||'privacy');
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
const c=String(await ev("(function(){var m="+VM+";if(!m)return 'NOMODAL';var e=[].slice.call(m.querySelectorAll('.js-url-picker-input')).filter(function(x){return x.getBoundingClientRect().width>100})[0];if(!e)return 'NOINPUT';var st=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set;st.call(e,'');e.focus();var b=e.getBoundingClientRect();return Math.round(b.x+b.width/2)+','+Math.round(b.y+b.height/2)})()"));
console.log('CPOS='+c);
if(c.indexOf(',')>0){const xy=c.split(',');await click(+xy[0],+xy[1]);await s(400);
for(const ch of KW){await sd('Input.dispatchKeyEvent',{type:'char',text:ch,key:ch});await s(70)}}
await s(3500);
console.log('SUG='+String(await ev("(function(){var m="+VM+";if(!m)return 'NOMODAL';var p=m.querySelector('.js-url-picker-popover');if(!p)return 'NOPOP';var o=[];[].slice.call(p.querySelectorAll('*')).forEach(function(e){if(e.children.length)return;var b=e.getBoundingClientRect();if(b.width<30||b.height<6)return;var t=(e.innerText||'').replace(/\\s+/g,' ').trim();if(!t)return;o.push(e.tagName+'|'+t.slice(0,50)+'@'+Math.round(b.x)+','+Math.round(b.y))});return 'disp='+getComputedStyle(p).display+' :: '+o.slice(0,25).join(' ; ').slice(0,1000)})()")));
console.log('IN='+String(await ev("(function(){var m="+VM+";if(!m)return 'NOMODAL';var e=[].slice.call(m.querySelectorAll('.js-url-picker-input')).filter(function(x){return x.getBoundingClientRect().width>100})[0];return e?e.value:'NO'})()")));
await w.close();process.exit(0)})();

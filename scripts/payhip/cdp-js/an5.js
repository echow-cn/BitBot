const s=ms=>new Promise(r=>setTimeout(r,ms)),B='http://127.0.0.1:9222';
const URLV=decodeURIComponent(process.argv[2]||'');
(async()=>{
const list=await (await fetch(B+'/json/list')).json();
const pg=list.find(x=>x.type==='page'&&x.url.indexOf('/builder/public')>=0);
if(!pg){console.log('NO_TAB');process.exit(0)}
const w=new WebSocket(pg.webSocketDebuggerUrl);let i=0,p={};w.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
await new Promise(r=>w.onopen=r);
const sd=(m,a={})=>new Promise(r=>{const k=++i;p[k]=r;w.send(JSON.stringify({id:k,method:m,params:a}))});
const ev=async z=>{try{const r=await sd('Runtime.evaluate',{expression:z,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)return 'EXC:'+JSON.stringify(r.exceptionDetails).slice(0,250);const v=r.result.result.value;return typeof v==='string'?v:JSON.stringify(v)}catch(e){return 'X:'+e.message}};
const click=async(x,y)=>{for(const ty of ['mousePressed','mouseReleased'])await sd('Input.dispatchMouseEvent',{type:ty,x,y,button:'left',clickCount:1})};
// clear visible url input
console.log('CLR='+String(await ev("(function(){var e=[].slice.call(document.querySelectorAll('.js-url-picker-input')).filter(function(x){return x.getBoundingClientRect().width>100})[0];if(!e)return 'NO';var st=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set;st.call(e,'');e.dispatchEvent(new Event('input',{bubbles:true}));var b=e.getBoundingClientRect();return Math.round(b.x+b.width/2)+','+Math.round(b.y+b.height/2)})()")));
const c=String(await ev("(function(){var e=[].slice.call(document.querySelectorAll('.js-url-picker-input')).filter(function(x){return x.getBoundingClientRect().width>100})[0];if(!e)return 'NO';var b=e.getBoundingClientRect();return Math.round(b.x+b.width/2)+','+Math.round(b.y+b.height/2)})()"));
if(c==='NO'){console.log('NOINPUT');await w.close();process.exit(0)}
const xy=c.split(',');await click(+xy[0],+xy[1]);await s(500);
for(const ch of URLV){await sd('Input.dispatchKeyEvent',{type:'char',text:ch,key:ch});await s(55)}
await s(2500);
console.log('V2='+String(await ev("(function(){var e=[].slice.call(document.querySelectorAll('.js-url-picker-input')).filter(function(x){return x.getBoundingClientRect().width>100})[0];return e?e.value:'NO'})()")));
console.log('HU='+String(await ev("(function(){var c=[].slice.call(document.querySelectorAll('.js-url-picker-component')).filter(function(x){return x.getBoundingClientRect().width>100})[0];return c?c.getAttribute('data-has-url')+' src='+((c.getAttribute('data-url-object-src-json')||'').slice(0,200)):'NO'})()")));
const addp=String(await ev("(function(){var b=[].slice.call(document.querySelectorAll('.modal button')).filter(function(x){return /Add Navigation Link/i.test(x.innerText||'')});if(!b.length)return 'NO';var r=b[0].getBoundingClientRect();return Math.round(r.x+r.width/2)+','+Math.round(r.y+r.height/2)+','+(b[0].disabled?1:0)})()"));
console.log('ADD='+addp);
const ap=addp.split(','); if(ap[0]!=='NO'&&ap[2]==='0'){await click(+ap[0],+ap[1]);await s(2500)}
console.log('AFTER='+String(await ev("(function(){var m=document.querySelector('.sidebar-menu');var dlg=document.querySelector('.modal.in')||document.querySelector('.modal[style*=block]');var mk=document.querySelector('input.js-navigation-menu-item-name-input');return 'DLG='+(mk?'OPEN':'CLOSED')+' TXT='+(m?m.innerText.replace(/\\s+/g,' ').slice(0,500):'')})()")));
await w.close();process.exit(0)})();

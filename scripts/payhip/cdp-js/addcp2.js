const s=ms=>new Promise(r=>setTimeout(r,ms)),B='http://127.0.0.1:9222';
const PAGE=decodeURIComponent(process.argv[2]||'');
const VM="(function(){var ms=[].slice.call(document.querySelectorAll('.modal')).filter(function(e){var b=e.getBoundingClientRect();return b.width>200&&b.height>100&&getComputedStyle(e).display!=='none'});return ms.length?ms[0]:null})()";
(async()=>{
const list=await (await fetch(B+'/json/list')).json();
const pg=list.find(x=>x.type==='page'&&x.url.indexOf('/builder/public')>=0);
if(!pg){console.log('NO_TAB');process.exit(0)}
const w=new WebSocket(pg.webSocketDebuggerUrl);let i=0,p={};w.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
await new Promise(r=>w.onopen=r);
const sd=(m,a={})=>new Promise(r=>{const k=++i;p[k]=r;w.send(JSON.stringify({id:k,method:m,params:a}))});
const ev=async z=>{try{const r=await sd('Runtime.evaluate',{expression:z,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)return 'EXC:'+JSON.stringify(r.exceptionDetails).slice(0,300);const v=r.result.result.value;return typeof v==='string'?v:JSON.stringify(v)}catch(e){return 'X:'+e.message}};
const click=async(x,y)=>{for(const ty of ['mousePressed','mouseReleased'])await sd('Input.dispatchMouseEvent',{type:ty,x,y,button:'left',clickCount:1})};
const clickEl=async js=>{const r=String(await ev(js));if(r.indexOf(',')<0)return r;const xy=r.split(',');await click(+xy[0],+xy[1]);return 'OK'};

if(String(await ev("("+VM+")?1:0"))!=='1'){
  console.log('OPEN='+await clickEl("(function(){var b=[].slice.call(document.querySelectorAll('button,a')).filter(function(x){return /^Add Link$/.test((x.innerText||'').trim())&&x.getBoundingClientRect().height>5});if(!b.length)return 'NOBTN';var r=b[0].getBoundingClientRect();return Math.round(r.x+r.width/2)+','+Math.round(r.y+r.height/2)})()"));
  await s(2500);
}
const ip=String(await ev("(function(){var m="+VM+";if(!m)return 'NOMODAL';var e=[].slice.call(m.querySelectorAll('.js-url-picker-input')).filter(function(x){return x.getBoundingClientRect().width>100})[0];if(!e)return 'NOINPUT';var st=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set;st.call(e,'');e.dispatchEvent(new Event('input',{bubbles:true}));var b=e.getBoundingClientRect();return Math.round(b.x+b.width/2)+','+Math.round(b.y+b.height/2)})()"));
if(ip.indexOf(',')>0){const xy=ip.split(',');await click(+xy[0],+xy[1])}
await s(400);
await sd('Input.dispatchKeyEvent',{type:'keyDown',windowsVirtualKeyCode:8,key:'Backspace'});
await sd('Input.dispatchKeyEvent',{type:'keyUp',windowsVirtualKeyCode:8,key:'Backspace'});
await s(2500);
console.log('CAT='+await clickEl("(function(){var m="+VM+";var p=m?m.querySelector('.js-url-picker-popover'):null;if(!p)return 'NOPOP';var it=[].slice.call(p.querySelectorAll('a')).filter(function(a){return /^Custom Pages$/.test((a.innerText||'').trim())});if(!it.length)return 'NOITEM';var b=it[0].getBoundingClientRect();return Math.round(b.x+b.width/2)+','+Math.round(b.y+b.height/2)})()"));
await s(2800);
console.log('PG='+await clickEl("(function(){var m="+VM+";var p=m?m.querySelector('.js-url-picker-popover'):null;if(!p)return 'NOPOP';var t="+JSON.stringify(PAGE)+";var it=[].slice.call(p.querySelectorAll('a')).filter(function(a){return (a.innerText||'').replace(/\\s+/g,' ').trim()===t});if(!it.length)return 'NOITEM';var b=it[0].getBoundingClientRect();return Math.round(b.x+b.width/2)+','+Math.round(b.y+b.height/2)})()"));
await s(2000);
console.log('NM='+String(await ev("(function(){var m="+VM+";var e=m?m.querySelector('input.js-navigation-menu-item-name-input'):null;if(!e)return 'NONAME';var st=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set;st.call(e,"+JSON.stringify(PAGE)+");e.dispatchEvent(new Event('input',{bubbles:true}));return e.value})()")));
await s(600);
console.log('SUB='+await clickEl("(function(){var m="+VM+";var b=m?[].slice.call(m.querySelectorAll('button.js-submit-butt,button.btn-primary')).filter(function(x){return /Add Navigation Link/i.test(x.innerText||'')}):[];if(!b.length)return 'NOBTN';var r=b[0].getBoundingClientRect();return Math.round(r.x+r.width/2)+','+Math.round(r.y+r.height/2)})()"));
await s(3000);
console.log('RES='+String(await ev("(function(){var m="+VM+";var items=[].slice.call(document.querySelectorAll('.js-navigation-menu-item')).map(function(e){var b=e.getBoundingClientRect();return b.width<30?'':(e.innerText||'').replace(/\\s+/g,' ').trim().slice(0,30)}).filter(Boolean);var err=m?((m.querySelector('.has-error .help-block,.text-danger,.alert')||{}).innerText||''):'';return 'DLG='+(m?'OPEN':'CLOSED')+' ERR='+err.replace(/\\s+/g,' ').slice(0,80)+' NAV='+items.join(' / ')})()")));
await w.close();process.exit(0)})();

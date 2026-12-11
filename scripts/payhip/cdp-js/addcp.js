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
const ev=async z=>{try{const r=await sd('Runtime.evaluate',{expression:z,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)return 'EXC:'+JSON.stringify(r.exceptionDetails).slice(0,250);const v=r.result.result.value;return typeof v==='string'?v:JSON.stringify(v)}catch(e){return 'X:'+e.message}};
const click=async(x,y)=>{for(const ty of ['mousePressed','mouseReleased'])await sd('Input.dispatchMouseEvent',{type:ty,x,y,button:'left',clickCount:1})};
const clickEl=async js=>{const r=String(await ev(js));if(r.indexOf(',')<0)return r;const xy=r.split(',');await click(+xy[0],+xy[1]);return 'CLICKED'};

// 1. open modal if needed
let open=String(await ev("("+VM+")?1:0"));
if(open!=='1'){
  console.log('OPEN='+await clickEl("(function(){var b=[].slice.call(document.querySelectorAll('button,a')).filter(function(x){return /^Add Link$/.test((x.innerText||'').trim())&&x.getBoundingClientRect().height>5});if(!b.length)return 'NOBTN';var r=b[0].getBoundingClientRect();return Math.round(r.x+r.width/2)+','+Math.round(r.y+r.height/2)})()"));
  await s(2500);
}
// 2. clear url input & open category list
console.log('CLR='+String(await ev("(function(){var m="+VM+";if(!m)return 'NOMODAL';var e=[].slice.call(m.querySelectorAll('.js-url-picker-input')).filter(function(x){return x.getBoundingClientRect().width>100})[0];if(!e)return 'NOINPUT';var st=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set;st.call(e,'');e.dispatchEvent(new Event('input',{bubbles:true}));e.focus();return 'OK'})()")));
await s(300);
await sd('Input.dispatchKeyEvent',{type:'keyDown',windowsVirtualKeyCode:8,key:'Backspace'});
await sd('Input.dispatchKeyEvent',{type:'keyUp',windowsVirtualKeyCode:8,key:'Backspace'});
await s(2500);
// 3. click Custom Pages
console.log('CAT='+await clickEl("(function(){var m="+VM+";if(!m)return 'NOMODAL';var p=m.querySelector('.js-url-picker-popover');if(!p)return 'NOPOP';var it=[].slice.call(p.querySelectorAll('a')).filter(function(a){return /^Custom Pages$/.test((a.innerText||'').trim())});if(!it.length)return 'NOITEM';var b=it[0].getBoundingClientRect();return Math.round(b.x+b.width/2)+','+Math.round(b.y+b.height/2)})()"));
await s(2800);
// 4. click page item
console.log('PG='+await clickEl("(function(){var m="+VM+";if(!m)return 'NOMODAL';var p=m.querySelector('.js-url-picker-popover');if(!p)return 'NOPOP';var it=[].slice.call(p.querySelectorAll('a')).filter(function(a){return (a.innerText||'').replace(/\\s+/g,' ').trim()==="+JSON.stringify(PAGE+"")+ "});if(!it.length)return 'NOITEM';var b=it[0].getBoundingClientRect();return Math.round(b.x+b.width/2)+','+Math.round(b.y+b.height/2)})()"));
await s(2000);
console.log('HU='+String(await ev("(function(){var m="+VM+";if(!m)return 'NOMODAL';var c=[].slice.call(m.querySelectorAll('.js-url-picker-component')).filter(function(x){return x.getBoundingClientRect().width>100})[0];return c?c.getAttribute('data-has-url')+' src='+((c.getAttribute('data-url-object-src-json')||'').slice(0,180)):'NO'})()")));
// 5. set name
console.log('NM='+String(await ev("(function(){var m="+VM+";if(!m)return 'NOMODAL';var e=m.querySelector('input.js-navigation-menu-item-name-input');if(!e)return 'NONAME';var st=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set;st.call(e,"+JSON.stringify(PAGE)+");e.dispatchEvent(new Event('input',{bubbles:true}));return e.value})()")));
await s(700);
// 6. click Add
console.log('ADD='+await clickEl("(function(){var m="+VM+";if(!m)return 'NOMODAL';var b=[].slice.call(m.querySelectorAll('button')).filter(function(x){return /^Add$/i.test((x.innerText||'').trim())});if(!b.length)return 'NOBTN';var r=b[0].getBoundingClientRect();return Math.round(r.x+r.width/2)+','+Math.round(r.y+r.height/2)})()"));
await s(2500);
console.log('RES='+String(await ev("(function(){var m="+VM+";var err=m?((m.querySelector('.error,.alert,.text-danger,.has-error')||{}).innerText||''):'';var items=[].slice.call(document.querySelectorAll('.js-navigation-menu-item-name')).map(function(e){return (e.innerText||'').replace(/\\s+/g,' ').trim()});return 'DLG='+(m?'OPEN':'CLOSED')+' ERR='+err.replace(/\\s+/g,' ').slice(0,80)+' NAV='+items.join('/')})()")));
await w.close();process.exit(0)})();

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
const center=async sel=>{const r=String(await ev("(function(){var e=document.querySelector("+JSON.stringify(sel)+");if(!e)return 'NO';var b=e.getBoundingClientRect();if(b.width<5)return 'NO';return Math.round(b.x+b.width/2)+','+Math.round(b.y+b.height/2)})()"));return r};
const typeInto=async(sel,text)=>{
  const c=await center(sel); if(c==='NO')return 'NOSEL';
  const xy=c.split(','); await click(+xy[0],+xy[1]); await s(250);
  await sd('Input.dispatchKeyEvent',{type:'keyDown',windowsVirtualKeyCode:65,modifiers:2,key:'a'});
  await sd('Input.dispatchKeyEvent',{type:'keyUp',windowsVirtualKeyCode:65,modifiers:2,key:'a'});
  await sd('Input.dispatchKeyEvent',{type:'keyDown',windowsVirtualKeyCode:8,key:'Backspace'});
  await sd('Input.dispatchKeyEvent',{type:'keyUp',windowsVirtualKeyCode:8,key:'Backspace'});
  await s(200);
  await sd('Input.insertText',{text});
  await s(600);
  return 'OK';
};
console.log('N1='+await typeInto("input.js-navigation-menu-item-name-input",LABEL));
console.log('N2='+await typeInto("input.js-url-picker-input",URLV));
await s(2000);
console.log('V1='+String(await ev("document.querySelector('input.js-navigation-menu-item-name-input').value")));
console.log('V2='+String(await ev("document.querySelector('input.js-url-picker-input').value")));
console.log('HU='+String(await ev("(function(){var c=document.querySelector('.js-url-picker-component');return c? c.getAttribute('data-has-url')+' src='+((c.getAttribute('data-url-object-src-json')||'').slice(0,120)):'NO'})()")));
console.log('ADD='+String(await ev("(function(){var b=[].slice.call(document.querySelectorAll('.modal button')).filter(function(x){return /Add Navigation Link/i.test(x.innerText||'')});if(!b.length)return 'NO';var r=b[0].getBoundingClientRect();return Math.round(r.x+r.width/2)+','+Math.round(r.y+r.height/2)+' dis='+b[0].disabled})()")));
await w.close();process.exit(0)})();

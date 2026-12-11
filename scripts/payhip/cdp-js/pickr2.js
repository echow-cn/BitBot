const {get}=require('./cdp.js');
function conn(u){return new Promise(async res=>{const ws=new WebSocket(u);let id=0;const pend={};
 ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&pend[d.id]){pend[d.id](d.result||d.error);delete pend[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,p={})=>new Promise(r=>{const i=++id;pend[i]=r;ws.send(JSON.stringify({id:i,method:m,params:p}))});
 const ev=async x=>{const r=await send('Runtime.evaluate',{expression:x,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)return 'EXC '+JSON.stringify(r.exceptionDetails).slice(0,180);return r.result&&r.result.value};
 res({ws,send,ev});});}
const targets={'primaryButtonNormalState.background.value':'#00D99B','primaryButtonNormalState.text.value':'#07130E','primaryButtonNormalState.border.value':'#00D99B','primaryButtonHoverState.background.value':'#00F2B3','primaryButtonHoverState.text.value':'#07130E','primaryButtonHoverState.border.value':'#00F2B3'};
(async()=>{const l=JSON.parse(await get('http://127.0.0.1:9222/json/list'));
 const tabs=l.filter(x=>x.type==='page'&&/builder\/public/.test(x.url));
 const w=await conn(tabs[tabs.length-1].webSocketDebuggerUrl);
 for(const k in targets){
  const expr=`(function(){var key='color.colorSchemes[0].${k}';var rows=[].slice.call(document.querySelectorAll('li.js-color-picker-row'));var r=rows.filter(function(x){return x.getAttribute('data-property')===key})[0];if(!r)return Promise.resolve('nf');r.querySelector('.js-color-picker-trigger').click();return new Promise(function(res){setTimeout(function(){var app=r.querySelector('.pcr-app');if(!app){return res('noapp')}var p=app._pickr;if(p&&p.setColor){p.setColor('${targets[k]}',true);}else{var inp=r.querySelector('.pcr-result');var s=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set;s.call(inp,'${targets[k]}');inp.dispatchEvent(new Event('input',{bubbles:true}));inp.dispatchEvent(new Event('change',{bubbles:true}));}setTimeout(function(){res('set '+r.querySelector('.js-color-picker-trigger').getAttribute('data-color'))},600)},700)})})()`;
  console.log(k, await w.ev(expr));
 }
 console.log('after', await w.ev(`JSON.stringify([].slice.call(document.querySelectorAll('li.js-color-picker-row')).slice(8,14).map(function(r){return r.getAttribute('data-property').replace('color.colorSchemes[0].','')+'='+r.querySelector('.js-color-picker-trigger').getAttribute('data-color')}))`));
 w.ws.close();})();

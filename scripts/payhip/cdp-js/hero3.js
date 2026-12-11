const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{
 const nt=await (await fetch(BASE+'/json/new?'+encodeURIComponent('https://payhip.com/builder/public'),{method:'PUT'})).json();
 await sleep(18000);
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};
 ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});return r&&r.result&&r.result.result?r.result.result.value:undefined};
 await ev("(function(){var m=document.querySelector('.modal.fade');if(m&&m.getBoundingClientRect().width>0){var b=[...m.querySelectorAll('button,a')].find(function(x){return /Continue editing/i.test(x.innerText)});if(b)b.click()}return 1})()");
 await sleep(2500);
 await ev("(function(){var s=document.querySelectorAll('.section.js-section')[1];(s.querySelector('.inner-wrapper')||s).click();return 1})()");
 await sleep(6000);
 // H1
 console.log('H1SET='+await ev("(function(){var i=[...document.querySelectorAll('input[type=text]')].filter(function(x){return x.getBoundingClientRect().width>200})[0];if(!i)return 'NO';var d=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value');d.set.call(i,'USB-C GaN chargers & power accessories');i.dispatchEvent(new Event('input',{bubbles:true}));i.dispatchEvent(new Event('change',{bubbles:true}));return i.value})()"));
 await sleep(1500);
 // subtitle contenteditable
 await ev("(function(){var c=[...document.querySelectorAll('[contenteditable=true]')].filter(function(x){return x.getBoundingClientRect().width>150})[0];if(!c)return 0;c.focus();return 1})()");
 await sleep(500);
 await send('Input.dispatchKeyEvent',{type:'keyDown',modifiers:2,key:'a',code:'KeyA',windowsVirtualKeyCode:65});
 await send('Input.dispatchKeyEvent',{type:'keyUp',modifiers:2,key:'a',code:'KeyA',windowsVirtualKeyCode:65});
 await sleep(400);
 await send('Input.insertText',{text:'GaN fast chargers and USB-C power essentials — in stock, ships from the EU, 24-month warranty.'});
 await sleep(1800);
 console.log('SUB='+await ev("[].map.call(document.querySelectorAll('[contenteditable=true]'),function(x){return (x.innerText||'').replace(/\\s+/g,' ').slice(0,80)}).filter(function(t){return t}).join(' || ')"));
 // CTA text: second text input with value 'Get the free pack'
 console.log('CTA='+await ev("(function(){var i=[...document.querySelectorAll('input[type=text]')].find(function(x){return /free pack/i.test(x.value)});if(!i)return 'NO';var d=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value');d.set.call(i,'Shop the charger');i.dispatchEvent(new Event('input',{bubbles:true}));i.dispatchEvent(new Event('change',{bubbles:true}));return i.value})()"));
 await sleep(1500);
 // URL
 console.log('CLR='+await ev("(function(){var b=document.querySelector('.js-url-picker-clear-button');if(!b)return 'NO';b.click();return 'ok'})()"));
 await sleep(3500);
 console.log('PROD='+await ev("(function(){var ps=[...document.querySelectorAll('.js-url-picker-popover')].filter(function(x){return x.getBoundingClientRect().width>50});var p=ps[0];if(!p)return 'none';var c=[...p.querySelectorAll('*')].filter(function(e){return e.children.length===0&&/^Products$/.test((e.innerText||'').trim())});if(!c.length)return 'NOITEM';c[0].click();return 'ok'})()"));
 await sleep(4000);
 console.log('LIST='+await ev("(function(){var ps=[...document.querySelectorAll('.js-url-picker-popover')].filter(function(x){return x.getBoundingClientRect().width>50});var p=ps[0];if(!p)return 'none';return p.innerText.replace(/\\s+/g,' | ').slice(0,300)})()"));
 await fetch(BASE+'/json/close/'+nt.id);ws.close();process.exit(0)})();

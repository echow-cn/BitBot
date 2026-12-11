const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{
 const nt=await (await fetch(BASE+'/json/new?'+encodeURIComponent('https://payhip.com/builder/public'),{method:'PUT'})).json();
 await sleep(32000);
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{try{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});return r&&r.result&&r.result.result!==undefined?r.result.result.value:'UNDEF'}catch(e){return 'EX:'+e.message}};
 const clickAt=async(x,y)=>{await send('Input.dispatchMouseEvent',{type:'mouseMoved',x,y});await sleep(140);await send('Input.dispatchMouseEvent',{type:'mousePressed',x,y,button:'left',clickCount:1});await sleep(70);await send('Input.dispatchMouseEvent',{type:'mouseReleased',x,y,button:'left',clickCount:1});};
 await ev("(function(){var m=document.querySelector('.modal.fade');if(m&&m.getBoundingClientRect().width>0){var b=[...m.querySelectorAll('button,a')].find(function(x){return /Continue editing/i.test(x.innerText)});if(b)b.click()}return 1})()");
 await sleep(5000);
 const o=await ev("(function(){var s=document.querySelectorAll('.section.js-section')[1];var r=s.getBoundingClientRect();return JSON.stringify({x:Math.round(r.left+r.width/2),y:Math.round(r.top+Math.min(120,r.height/2))})})()");
 await clickAt(JSON.parse(o).x,JSON.parse(o).y);
 await sleep(9000);
 console.log('PALL::'+await ev("[].map.call(document.querySelectorAll('input,textarea,select'),function(i){var r=i.getBoundingClientRect();return i.tagName+'['+(i.type||'')+']n='+(i.name||'-')+'id='+(i.id||'-')+'v='+String(i.value||'').replace(/\\s+/g,' ').slice(0,40)+'@'+Math.round(r.left)+','+Math.round(r.top)+'w'+Math.round(r.width)}).join(' || ')"));
 console.log('QLE::'+await ev("[].map.call(document.querySelectorAll('div.ql-editor'),function(x){return String(x.innerText||'').replace(/\\s+/g,' ').slice(0,60)}).join(' ~ ')"));
 await fetch(BASE+'/json/close/'+nt.id);ws.close();process.exit(0)})();

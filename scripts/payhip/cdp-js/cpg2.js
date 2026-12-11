const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{
 const nt=await (await fetch(BASE+'/json/new?'+encodeURIComponent('https://payhip.com/builder/public'),{method:'PUT'})).json();
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{try{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});return r&&r.result&&r.result.result!==undefined?r.result.result.value:'UNDEF'}catch(e){return 'EX:'+e.message}};
 const clickAt=async(x,y)=>{await send('Input.dispatchMouseEvent',{type:'mouseMoved',x,y});await sleep(120);await send('Input.dispatchMouseEvent',{type:'mousePressed',x,y,button:'left',clickCount:1});await sleep(70);await send('Input.dispatchMouseEvent',{type:'mouseReleased',x,y,button:'left',clickCount:1});await sleep(800)};
 let cnt=0;for(let i=0;i<20;i++){await sleep(5000);cnt=await ev("document.querySelectorAll('.section.js-section').length");if(cnt>3)break}
 await ev("(function(){var m=document.querySelector('.modal.fade');if(m&&m.getBoundingClientRect().width>0){var b=[...m.querySelectorAll('button,a')].find(function(x){return /Continue editing/i.test(x.innerText)});if(b)b.click()}return 1})()");
 await sleep(6000);
 console.log('SECT='+cnt);
 console.log('ADDBTN='+await ev("[].map.call(document.querySelectorAll('button,a,div,span'),function(x){var t=((x.innerText||'')+'').replace(/\\s+/g,' ').trim();var r=x.getBoundingClientRect();if(t!=='Add'||r.width<10||r.height<10)return null;return x.tagName+'@'+Math.round(r.left+r.width/2)+','+Math.round(r.top+r.height/2)+' cls='+(x.className||'').toString().slice(0,30)}).filter(function(v){return v}).join(' | ')"));
 await clickAt(242,20);
 await sleep(1500);
 console.log('DROP='+await ev("[].map.call(document.querySelectorAll('.dropdown-menu li a,.dropdown-menu a,#\\u002a'),function(a){var r=a&&a.getBoundingClientRect? a.getBoundingClientRect():null;if(!r||r.width<5)return null;var t=((a.innerText||'')+'').replace(/\\s+/g,' ').trim().slice(0,24);if(!t)return null;return t+'@'+Math.round(r.left+r.width/2)+','+Math.round(r.top+r.height/2)}).filter(function(v){return v}).join(' || ')"));
 await fetch(BASE+'/json/close/'+nt.id);ws.close();process.exit(0)})();

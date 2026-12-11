const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{
 const nt=await (await fetch(BASE+'/json/new?'+encodeURIComponent('https://payhip.com/builder/public'),{method:'PUT'})).json();
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{try{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});if(r&&r.exceptionDetails)return 'EXC';return r&&r.result&&r.result.result!==undefined?r.result.result.value:'UNDEF'}catch(e){return 'EX2'}};
 const clickAt=async(x,y)=>{await send('Input.dispatchMouseEvent',{type:'mouseMoved',x,y});await sleep(120);await send('Input.dispatchMouseEvent',{type:'mousePressed',x,y,button:'left',clickCount:1});await sleep(70);await send('Input.dispatchMouseEvent',{type:'mouseReleased',x,y,button:'left',clickCount:1});await sleep(900)};
 let cnt=0;for(let i=0;i<20;i++){await sleep(5000);cnt=await ev("document.querySelectorAll('.section.js-section').length");if(cnt>3)break}
 console.log('HOME='+cnt+' page='+await ev("(document.querySelector('.select-page-button')||{}).innerText"));
 await ev("(function(){var m=document.querySelector('.modal.fade');if(m&&m.getBoundingClientRect().width>0){var b=[...m.querySelectorAll('button,a')].find(function(x){return /Continue editing/i.test(x.innerText)});if(b)b.click()}return 1})()");
 await sleep(6000);
 await clickAt(152,28);await sleep(2500);await clickAt(168,226);await sleep(9000);
 console.log('P1='+await ev("(document.querySelector('.select-page-button')||{}).innerText+' secs='+document.querySelectorAll('.section.js-section').length+' url='+location.href.slice(0,60)"));
 await clickAt(282,28);await sleep(1800);await clickAt(322,69);await sleep(6000);
 await clickAt(208,403);await sleep(5000);
 console.log('CLICKCARD='+await ev("(function(){var f=[...document.querySelectorAll('iframe')].find(function(x){return /builder_section_picker/.test(x.src)});if(!f)return 'NOF';var d=f.contentDocument;var c=d.querySelector('[data-section-key=text-simple]');if(!c)return 'NOC';c.click();return 'clicked-'+(c.className||'').toString().slice(0,40)})()"));
 await sleep(8000);
 console.log('P2='+await ev("(document.querySelector('.select-page-button')||{}).innerText+' secs='+document.querySelectorAll('.section.js-section').length+' url='+location.href.slice(0,60)"));
 console.log('SECT='+await ev("[].map.call(document.querySelectorAll('.section.js-section'),function(s){return (s.getAttribute('data-section-type')||'?')+':'+(s.innerText||'').replace(/\\s+/g,' ').slice(0,26)}).join(' // ')"));
 await fetch(BASE+'/json/close/'+nt.id);ws.close();process.exit(0)})();

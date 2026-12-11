const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{
 const nt=await (await fetch(BASE+'/json/new?'+encodeURIComponent('https://payhip.com/builder/public'),{method:'PUT'})).json();
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{try{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});if(r&&r.exceptionDetails)return 'EXC';return r&&r.result&&r.result.result!==undefined?r.result.result.value:'UNDEF'}catch(e){return 'EX2'}};
 const clickAt=async(x,y)=>{await send('Input.dispatchMouseEvent',{type:'mouseMoved',x,y});await sleep(120);await send('Input.dispatchMouseEvent',{type:'mousePressed',x,y,button:'left',clickCount:1});await sleep(70);await send('Input.dispatchMouseEvent',{type:'mouseReleased',x,y,button:'left',clickCount:1});await sleep(900)};
 let cnt=0;for(let i=0;i<20;i++){await sleep(5000);cnt=await ev("document.querySelectorAll('.section.js-section').length");if(cnt>3)break}
 await ev("(function(){var m=document.querySelector('.modal.fade');if(m&&m.getBoundingClientRect().width>0){var b=[...m.querySelectorAll('button,a')].find(function(x){return /Continue editing/i.test(x.innerText)});if(b)b.click()}return 1})()");
 await sleep(6000);
 await clickAt(152,28);await sleep(2200);await clickAt(168,226);await sleep(7000);
 await clickAt(282,28);await sleep(1500);await clickAt(322,69);await sleep(5000);
 console.log('VP='+await ev("window.innerWidth+'x'+window.innerHeight"));
 console.log('BOX='+await ev("[].map.call(document.querySelectorAll('div,aside,section'),function(d){var r=d.getBoundingClientRect();var t=(d.innerText||'').replace(/\\s+/g,' ');if(r.width<150||r.height<150)return null;if(!/Library|Free Images|Video|Choose this layout/i.test(t))return null;return (d.className||'').toString().slice(0,34)+'|r='+Math.round(r.left)+','+Math.round(r.top)+' '+Math.round(r.width)+'x'+Math.round(r.height)}).slice(0,8).join(' || ')"));
 console.log('CARDS='+await ev("[].map.call(document.querySelectorAll('[class*=section-card],[class*=library] li,[data-section-type],[class*=template] h5,[class*=template] h4'),function(a){var r=a.getBoundingClientRect();var t=((a.innerText||'')+'').replace(/\\s+/g,' ').trim().slice(0,24);if(!t)return null;return t+'@'+Math.round(r.left+r.width/2)+','+Math.round(r.top+r.height/2)+' '+Math.round(r.width)+'x'+Math.round(r.height)}).filter(function(v){return v}).slice(0,25).join(' || ')"));
 await fetch(BASE+'/json/close/'+nt.id);ws.close();process.exit(0)})();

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
 await clickAt(152,28);await sleep(2200);
 await clickAt(168,226);await sleep(8000);
 console.log('PAGE='+await ev("(document.querySelector('.select-page-button')||{}).innerText"));
 console.log('SECS='+await ev("[].map.call(document.querySelectorAll('.section.js-section'),function(s,i){return i+'|'+(s.getAttribute('data-section-type')||'')+'|'+(s.innerText||'').replace(/\\s+/g,' ').slice(0,50)}).join(' // ')"));
 console.log('MAIN='+await ev("(document.body.innerText||'').replace(/\\s+/g,' ').slice(0,180)"));
 await clickAt(282,28);await sleep(1500);
 await clickAt(322,69);await sleep(4000);
 console.log('PICKER='+await ev("(function(){var vis=[].filter.call(document.querySelectorAll('div,section,aside'),function(d){var r=d.getBoundingClientRect();return r.width>200&&r.left<700&&d.innerText&&/Library|Free Images|Video|Text/i.test(d.innerText)});if(!vis.length)return 'NONE';var d=vis[vis.length-1];return d.className.toString().slice(0,40)+'::'+(d.innerText||'').replace(/\\s+/g,' ').slice(0,300)})()"));
 console.log('CHIPS='+await ev("[].map.call(document.querySelectorAll('a,button,li,div[class*=tab]'),function(a){var r=a.getBoundingClientRect();if(r.width<25||r.height<12||r.height>60)return null;var t=((a.innerText||'')+'').replace(/\\s+/g,' ').trim();if(!t||t.length>22)return null;if(!/Library|Images|Video|Upload|Product|Text|Heading|Gallery|List|Button|Banner|FAQ|Features|Contact|Testimonial|Video|Image/i.test(t))return null;return t+'@'+Math.round(r.left+r.width/2)+','+Math.round(r.top+r.height/2)}).filter(function(v){return v}).slice(0,20).join(' || ')"));
 await fetch(BASE+'/json/close/'+nt.id);ws.close();process.exit(0)})();

const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{
 const nt=await (await fetch(BASE+'/json/new?'+encodeURIComponent('https://payhip.com/builder/public'),{method:'PUT'})).json();
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{try{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});if(r&&r.exceptionDetails)return 'EXC';return r&&r.result&&r.result.result!==undefined?r.result.result.value:'UNDEF'}catch(e){return 'EX2'}};
 const clickAt=async(x,y)=>{await send('Input.dispatchMouseEvent',{type:'mouseMoved',x,y});await sleep(120);await send('Input.dispatchMouseEvent',{type:'mousePressed',x,y,button:'left',clickCount:1});await sleep(70);await send('Input.dispatchMouseEvent',{type:'mouseReleased',x,y,button:'left',clickCount:1});await sleep(800)};
 for(let i=0;i<24;i++){await sleep(5000);if((await ev("(document.body.innerText||'').indexOf('Collection Page')>=0?'y':'n'"))==='y')break}
 await sleep(4000);
 await ev("(function(){var m=document.querySelector('.modal.fade');if(m&&m.getBoundingClientRect().width>0){var b=[...m.querySelectorAll('button,a')].find(function(x){return /Continue editing/i.test(x.innerText)});if(b)b.click()}return 1})()");
 await sleep(5000);
 console.log('CURPAGE='+await ev("(document.querySelector('.select-page-button')||{}).innerText"));
 console.log('SECS='+await ev("document.querySelectorAll('.section.js-section').length"));
 console.log('SECTXT='+await ev("[].map.call(document.querySelectorAll('.section.js-section'),function(s,i){return i+':'+(s.innerText||'').replace(/\\s+/g,' ').slice(0,40)}).join(' || ')"));
 // open dropdown
 console.log('SELBTN='+await ev("(function(){var b=document.querySelector('.select-page-button');if(!b)return 'NO';var r=b.getBoundingClientRect();return Math.round(r.left+r.width/2)+','+Math.round(r.top+r.height/2)})()"));
 const pos=await ev("(function(){var b=document.querySelector('.select-page-button');if(!b)return 'NO';var r=b.getBoundingClientRect();return Math.round(r.left+r.width/2)+','+Math.round(r.top+r.height/2)})()");
 if(pos!=='NO'){const xy=pos.split(',').map(Number);await clickAt(xy[0],xy[1]);await sleep(2500);
  console.log('MENU='+await ev("(function(){var m=[...document.querySelectorAll('.dropdown-menu,.modal')].filter(function(x){return x.getBoundingClientRect().width>100});if(!m.length)return 'NOMENU';var t=(m[m.length-1].innerText||'').replace(/\\s+/g,' ');return t.slice(0,300)})()"));
  console.log('LINKS='+await ev("(function(){var as=[...document.querySelectorAll('.dropdown-menu a,.js-page-list a,a')].map(function(a){return ((a.innerText||'')+'').replace(/\\s+/g,' ').trim()}).filter(function(t){return t&&t.length<45});return [...new Set(as)].slice(0,60).join(' | ')})()"));
 }
 console.log('URL='+await ev("location.href"));
 await fetch(BASE+'/json/close/'+nt.id);ws.close();process.exit(0)})();

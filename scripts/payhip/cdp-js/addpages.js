const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{
 const nt=await (await fetch(BASE+'/json/new?'+encodeURIComponent('https://payhip.com/builder/public'),{method:'PUT'})).json();
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{try{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});if(r&&r.exceptionDetails)return 'EXC';return r&&r.result&&r.result.result!==undefined?r.result.result.value:'UNDEF'}catch(e){return 'EX2'}};
 const clickAt=async(x,y)=>{await send('Input.dispatchMouseEvent',{type:'mouseMoved',x,y});await sleep(120);await send('Input.dispatchMouseEvent',{type:'mousePressed',x,y,button:'left',clickCount:1});await sleep(70);await send('Input.dispatchMouseEvent',{type:'mouseReleased',x,y,button:'left',clickCount:1});await sleep(700)};
 const typeChars=async(t)=>{for(const ch of t){await send('Input.dispatchKeyEvent',{type:'rawKeyDown',text:ch,unmodifiedText:ch,key:ch});await send('Input.dispatchKeyEvent',{type:'char',text:ch,unmodifiedText:ch,key:ch});await send('Input.dispatchKeyEvent',{type:'keyUp',text:ch,unmodifiedText:ch,key:ch});}await sleep(400)};
 let cnt=0;for(let i=0;i<20;i++){await sleep(5000);cnt=await ev("document.querySelectorAll('.section.js-section').length");if(cnt>3)break}
 await ev("(function(){var m=document.querySelector('.modal.fade');if(m&&m.getBoundingClientRect().width>0){var b=[...m.querySelectorAll('button,a')].find(function(x){return /Continue editing/i.test(x.innerText)});if(b)b.click()}return 1})()");
 await sleep(6000);
 const titles=['Refund & Return Policy','Terms of Service','Privacy Policy'];
 for(const t of titles){
  await clickAt(282,28);await sleep(1400);
  await clickAt(322,99);await sleep(3200);
  const pos=await ev("(function(){var i=document.querySelector('#add-new-custom-page-modal input[type=text]');if(!i)return 'NO';var r=i.getBoundingClientRect();return Math.round(r.left+r.width/2)+','+Math.round(r.top+r.height/2)})()");
  if(pos==='NO'){console.log('FAIL_OPEN::'+t);continue}
  const xy=pos.split(',').map(Number);
  await clickAt(xy[0],xy[1]);await sleep(400);await typeChars(t);
  const b=await ev("(function(){var m=document.querySelector('#add-new-custom-page-modal');var bt=[...m.querySelectorAll('button')].find(function(x){return (x.innerText||'').trim()==='Add'});if(!bt)return 'NOB';var r=bt.getBoundingClientRect();return Math.round(r.left+r.width/2)+','+Math.round(r.top+r.height/2)})()");
  if(b==='NOB'){console.log('FAILBTN::'+t);continue}
  const xy2=b.split(',').map(Number);
  await clickAt(xy2[0],xy2[1]);await sleep(6000);
  console.log('ADDED::'+t+' >> page='+await ev("(function(){var s=document.querySelector('.select-page-button-wrapper, .js-page-name, .select-page-button');return (document.body.getAttribute('data-page')||'')+'|'+(s?(s.innerText||'').replace(/\\s+/g,' ').slice(0,40):'NA')+'|secs='+document.querySelectorAll('.section.js-section').length})()"));
 }
 console.log('PAGESLIST='+await ev("[].map.call(document.querySelectorAll('.dropdown-menu a,.js-all-page-types-wrapper a'),function(a){var t=((a.innerText||'')+'').replace(/\\s+/g,' ').trim();return t}).filter(function(v){return v&&v.length<40}).slice(0,20).join(' | ')"));
 await fetch(BASE+'/json/close/'+nt.id);ws.close();process.exit(0)})();

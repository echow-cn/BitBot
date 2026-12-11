const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{
 const nt=await (await fetch(BASE+'/json/new?'+encodeURIComponent('https://payhip.com/builder/public'),{method:'PUT'})).json();
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{try{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});if(r&&r.exceptionDetails)return 'EXC';return r&&r.result&&r.result.result!==undefined?r.result.result.value:'UNDEF'}catch(e){return 'EX2'}};
 const clickAt=async(x,y)=>{await send('Input.dispatchMouseEvent',{type:'mouseMoved',x,y});await sleep(120);await send('Input.dispatchMouseEvent',{type:'mousePressed',x,y,button:'left',clickCount:1});await sleep(70);await send('Input.dispatchMouseEvent',{type:'mouseReleased',x,y,button:'left',clickCount:1});await sleep(900)};
 const Q="(function(){var f=[...document.querySelectorAll('iframe')].find(function(x){return /builder_section_picker/.test(x.src)});return f?f.contentDocument.body.innerText.replace(/\\s+/g,' ').slice(0,140):'NOFRAME'})()";
 let cnt=0;for(let i=0;i<20;i++){await sleep(5000);cnt=await ev("document.querySelectorAll('.section.js-section').length");if(cnt>3)break}
 await ev("(function(){var m=document.querySelector('.modal.fade');if(m&&m.getBoundingClientRect().width>0){var b=[...m.querySelectorAll('button,a')].find(function(x){return /Continue editing/i.test(x.innerText)});if(b)b.click()}return 1})()");
 await sleep(6000);
 await clickAt(152,28);await sleep(2500);await clickAt(168,226);await sleep(9000);
 for(let attempt=1;attempt<=3;attempt++){
  console.log('TRY'+attempt);
  await clickAt(282,28);await sleep(2000);await clickAt(322,69);await sleep(6000);
  console.log('FRAME='+await ev(Q));
  // wait for Text family link
  let ready='0';for(let i=0;i<10;i++){ready=await ev("(function(){var f=[...document.querySelectorAll('iframe')].find(function(x){return /builder_section_picker/.test(x.src)});if(!f)return '0';var d=f.contentDocument;var els=[...d.querySelectorAll('.js-content-section-family-link')];return String(els.length)})()");if(ready!=='0')break;await sleep(2500)}
  console.log('FAM='+ready);
  const tp=await ev("(function(){var f=[...document.querySelectorAll('iframe')].find(function(x){return /builder_section_picker/.test(x.src)});var d=f.contentDocument;var e=[...d.querySelectorAll('.js-content-section-family-link')].find(function(x){return (x.innerText||'').trim()==='Text'});if(!e)return 'NO';var r=e.getBoundingClientRect();return Math.round(r.left+r.width/2)+','+Math.round(r.top+r.height/2)})()");
  console.log('TPOS='+tp);
  if(tp!=='NO'){const xy=tp.split(',').map(Number);await clickAt(xy[0],xy[1]);await sleep(6000);
   let card='0';for(let i=0;i<10;i++){card=await ev("(function(){var f=[...document.querySelectorAll('iframe')].find(function(x){return /builder_section_picker/.test(x.src)});var d=f.contentDocument;var c=d.querySelector('[data-section-key=text-simple]');if(!c)return '0';var r=c.getBoundingClientRect();return Math.round(r.left+r.width/2)+','+Math.round(r.top+r.height/2)+'|'+Math.round(r.width)})()");if(card!=='0')break;await sleep(2500)}
   console.log('CARD='+card);
   if(card!=='0'){const c2=card.split('|')[0].split(',').map(Number);await clickAt(c2[0],c2[1]);await sleep(6000);
    for(let i=0;i<12;i++){const q=await ev("document.querySelectorAll('.ql-editor').length");if(q!=='0'){console.log('QLOK');break}await sleep(3000)}
   }
  }
  if((await ev("document.querySelectorAll('.ql-editor').length"))!=='0'){console.log('GOT_EDITOR');break}
  // close any open picker and retry
  await clickAt(950,650);await sleep(2500);
 }
 console.log('FINAL ql='+await ev("document.querySelectorAll('.ql-editor').length")+' secs='+await ev("document.querySelectorAll('.section.js-section').length"));
 await fetch(BASE+'/json/close/'+nt.id);ws.close();process.exit(0)})();

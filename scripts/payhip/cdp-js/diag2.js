const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{
 const nt=await (await fetch(BASE+'/json/new?'+encodeURIComponent('https://payhip.com/builder/public'),{method:'PUT'})).json();
 await sleep(24000);
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{try{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});return r&&r.result&&r.result.result?r.result.result.value:'UNDEF'}catch(e){return 'EX:'+e.message}};
 const DUMP="[].map.call(document.querySelectorAll('input[type=text],textarea,[contenteditable=true]'),function(i){var r=i.getBoundingClientRect();if(r.width<40)return null;return i.tagName+'#'+(i.className||'').slice(0,14)+'='+String(i.value!==undefined?i.value:i.innerText).replace(/\\s+/g,' ').slice(0,50)}).filter(function(t){return t}).join(' ~ ')";
 await ev("(function(){var m=document.querySelector('.modal.fade');if(m&&m.getBoundingClientRect().width>0){var b=[...m.querySelectorAll('button,a')].find(function(x){return /Continue editing/i.test(x.innerText)});if(b)b.click()}return 1})()");
 await sleep(4000);
 for(const idx of [1,3,5]){
  await ev(`(function(){var s=document.querySelectorAll('.section.js-section')[${idx}];if(!s)return 0;s.scrollIntoView({block:'center'});(s.querySelector('.inner-wrapper')||s).click();return 1})()`);
  await sleep(9000);
  console.log('S'+idx+'='+await ev(DUMP));
 }
 await fetch(BASE+'/json/close/'+nt.id);ws.close();process.exit(0)})();

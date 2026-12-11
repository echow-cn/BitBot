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
 console.log('N0='+await ev("document.querySelectorAll('.section.js-section').length"));
 await ev("(function(){var s=document.querySelectorAll('.section.js-section')[5];if(!s)return 0;(s.querySelector('.inner-wrapper')||s).click();return 1})()");
 await sleep(6000);
 console.log('SEC5='+await ev("(function(){var s=document.querySelectorAll('.section.js-section')[5];return s?(s.innerText||'').replace(/\\s+/g,' ').slice(0,40):'NO'})()"));
 console.log('DEL='+await ev("(function(){var e=[...document.querySelectorAll('button,a')].find(function(x){return /^\\s*Delete Section\\s*$/.test(x.innerText||'')&&x.getBoundingClientRect().width>0});if(!e)return 'NO';e.click();return 'clicked'})()"));
 await sleep(3500);
 console.log('YES='+await ev("(function(){var b=[...document.querySelectorAll('button,a,div,span')].find(function(x){return /Yes,?\\s*Delete/i.test((x.innerText||'').trim())&&x.getBoundingClientRect().width>20});if(!b)return 'NO';b.click();return 'ok'})()"));
 await sleep(6000);
 console.log('N1='+await ev("document.querySelectorAll('.section.js-section').length"));
 console.log('SECS='+await ev("[].map.call(document.querySelectorAll('.section.js-section'),function(s,i){return i+':'+(s.innerText||'').replace(/\\s+/g,' ').trim().slice(0,26)}).join(' | ')"));
 const n=await ev("document.querySelectorAll('.section.js-section').length");
 if(n===6){
  console.log('SAVE='+await ev("(function(){var b=document.querySelector('.js-save-button');if(!b)return 'NO';b.click();return 'ok'})()"));
  await sleep(12000);
  console.log('PUB='+await ev("(function(){var b=document.querySelector('.js-publish-button');if(!b)return 'NO';b.click();return 'ok'})()"));
  await sleep(12000);
  console.log('M='+await ev("(function(){var m=[...document.querySelectorAll('.modal')].filter(function(x){return x.getBoundingClientRect().width>200});return m.length?m[0].innerText.replace(/\\s+/g,' ').slice(0,70):'none'})()"));
 } else { console.log('SKIP=nosave n='+n) }
 await fetch(BASE+'/json/close/'+nt.id);ws.close();process.exit(0)})();

const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{
 const nt=await (await fetch(BASE+'/json/new?'+encodeURIComponent('https://payhip.com/builder/public'),{method:'PUT'})).json();
 await sleep(18000);
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};
 ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});return r&&r.result&&r.result.result?r.result.result.value:undefined};
 console.log('MODAL='+await ev("(function(){var m=document.querySelector('.modal.fade');return m&&m.getBoundingClientRect().width>0?m.innerText.replace(/\\s+/g,' ').slice(0,120):'none'})()"));
 await ev("(function(){var m=document.querySelector('.modal.fade');if(m&&m.getBoundingClientRect().width>0){var b=[...m.querySelectorAll('button,a')].find(function(x){return /Continue editing/i.test(x.innerText)});if(b)b.click()}return 1})()");
 await sleep(3000);
 console.log('N='+await ev("document.querySelectorAll('.section.js-section').length"));
 console.log('SECS='+await ev("[].map.call(document.querySelectorAll('.section.js-section'),function(s,i){return i+'#'+s.getAttribute('data-section-type')+'#'+(s.innerText||'').replace(/\\s+/g,' ').trim().slice(0,70)}).join(' || ')"));
 await fetch(BASE+'/json/close/'+nt.id);ws.close();process.exit(0)})();

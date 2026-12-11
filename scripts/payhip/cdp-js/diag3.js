const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{
 const nt=await (await fetch(BASE+'/json/new?'+encodeURIComponent('https://payhip.com/builder/public'),{method:'PUT'})).json();
 await sleep(25000);
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{try{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});return r&&r.result&&r.result.result!==undefined?r.result.result.value:'UNDEF'}catch(e){return 'EX'}};
 await ev("(function(){var m=document.querySelector('.modal.fade');if(m&&m.getBoundingClientRect().width>0){var b=[...m.querySelectorAll('button,a')].find(function(x){return /Continue editing/i.test(x.innerText)});if(b)b.click()}return 1})()");
 await sleep(4000);
 console.log('S_LIST::'+await ev("[].map.call(document.querySelectorAll('.section.js-section'),function(s,i){return i+'#'+(s.className||'').slice(0,60)+'#'+(s.id||'-')}).join(' || ')"));
 console.log('IFRAME::'+await ev("[].map.call(document.querySelectorAll('iframe'),function(f){return (f.src||'-').slice(0,50)+'|vis='+(f.getBoundingClientRect().width>10)}).join(' ; ')"));
 console.log('PANELN::'+await ev("document.querySelectorAll('.js-section-panel,.panel,.modal').length"));
 await fetch(BASE+'/json/close/'+nt.id);ws.close();process.exit(0)})();

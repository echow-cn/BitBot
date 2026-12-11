const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{
 const nt=await (await fetch(BASE+'/json/new?'+encodeURIComponent('https://payhip.com/builder/public'),{method:'PUT'})).json();
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{try{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});if(r&&r.exceptionDetails)return 'EXC';return r&&r.result&&r.result.result!==undefined?r.result.result.value:'UNDEF'}catch(e){return 'EX2'}};
 let cnt=0;for(let i=0;i<20;i++){await sleep(5000);cnt=await ev("document.querySelectorAll('.section.js-section').length");if(cnt>3)break}
 await ev("(function(){var m=document.querySelector('.modal.fade');if(m&&m.getBoundingClientRect().width>0){var b=[...m.querySelectorAll('button,a')].find(function(x){return /Continue editing/i.test(x.innerText)});if(b)b.click()}return 1})()");
 await sleep(6000);
 console.log('CURPAGE='+await ev("(document.querySelector('.select-page-button')||{}).innerText"));
 console.log('SECS='+await ev("[].map.call(document.querySelectorAll('.section.js-section'),function(s,i){return i+':'+(s.getAttribute('data-section-type')||s.className.toString().slice(0,50))+'|t='+(s.innerText||'').replace(/\\s+/g,' ').slice(0,60)}).join(' // ')"));
 console.log('CE='+await ev("[].map.call(document.querySelectorAll('[contenteditable]'),function(e,i){var r=e.getBoundingClientRect();return i+':'+e.tagName+'.'+(e.className||'').toString().slice(0,30)+'@'+Math.round(r.left)+','+Math.round(r.top)+'|'+(e.innerText||'').replace(/\\s+/g,' ').slice(0,40)}).slice(0,12).join(' || ')"));
 await fetch(BASE+'/json/close/'+nt.id);ws.close();process.exit(0)})();

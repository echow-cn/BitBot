const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{
 const nt=await (await fetch(BASE+'/json/new?'+encodeURIComponent('https://payhip.com/WeeStore'),{method:'PUT'})).json();
 await sleep(15000);
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};
 ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});return r&&r.result&&r.result.result?r.result.result.value:undefined};
 console.log('KEYS='+await ev("[].map.call(document.querySelectorAll('[data-section-key]'),function(e){return e.dataset.sectionKey}).join(',')"));
 console.log('FAQH='+await ev("(function(){var e=[...document.querySelectorAll('[data-section-key]')].find(function(x){return /faq/i.test(x.dataset.sectionKey)});if(!e)return 'NO';return e.innerHTML.replace(/\\s+/g,' ').slice(0,900)})()"));
 await fetch(BASE+'/json/close/'+nt.id);ws.close();process.exit(0)})();

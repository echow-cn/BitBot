const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{
 const nt=await (await fetch(BASE+'/json/new?'+encodeURIComponent('https://payhip.com/builder/public'),{method:'PUT'})).json();
 await sleep(30000);
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{try{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});return r&&r.result&&r.result.result!==undefined?r.result.result.value:'UNDEF'}catch(e){return 'EX:'+e.message}};
 await ev("(function(){var m=document.querySelector('.modal.fade');if(m&&m.getBoundingClientRect().width>0){var b=[...m.querySelectorAll('button,a')].find(function(x){return /Continue editing/i.test(x.innerText)});if(b)b.click()}return 1})()");
 await sleep(5000);
 console.log('URL::'+await ev('location.href'));
 console.log('SECS::'+await ev("document.querySelectorAll('.js-section').length"));
 console.log('IFSEC::'+await ev("(function(){try{var d=document.querySelector('iframe').contentDocument;return d.querySelectorAll('.js-section,.section').length}catch(e){return 'X'}})()"));
 console.log('IFDOM::'+await ev("(function(){try{var d=document.querySelector('iframe').contentDocument;return (d.body?d.body.innerText:'').replace(/\\s+/g,' ').slice(0,240)}catch(e){return 'X'}})()"));
 await fetch(BASE+'/json/close/'+nt.id);ws.close();process.exit(0)})();

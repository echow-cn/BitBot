const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{
 const nt=await (await fetch(BASE+'/json/new?'+encodeURIComponent('https://payhip.com/builder/public'),{method:'PUT'})).json();
 await sleep(16000);
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};
 ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});return r&&r.result&&r.result.result?r.result.result.value:undefined};
 console.log('T='+await ev('document.title'));
 console.log('SECTS='+await ev("[].map.call(document.querySelectorAll('[data-section-type],[data-section-id],.js-section,.section-item'),function(s,i){return i+':'+(s.getAttribute('data-section-type')||s.getAttribute('data-section-id')||s.className.slice(0,20))}).slice(0,30).join(' | ')"));
 console.log('TXT='+await ev("(function(){var f=document.querySelector('iframe');if(f)return 'IFRAME:'+f.src;return document.body.innerText.replace(/[\\r\\n\\t]+/g,' | ').slice(0,700)})()"));
 await fetch(BASE+'/json/close/'+nt.id);ws.close();process.exit(0)})();

const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{
 const nt=await (await fetch(BASE+'/json/new?'+encodeURIComponent('https://payhip.com/b/uT2rY'),{method:'PUT'})).json();
 await sleep(14000);
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};
 ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});return r&&r.result&&r.result.result?r.result.result.value:undefined};
 console.log('H1='+await ev("document.querySelector('h1')?document.querySelector('h1').innerText:'NO'"));
 console.log('PRICE='+await ev("document.body.innerText.match(/\\$[0-9.,]+/g)?document.body.innerText.match(/\\$[0-9.,]+/g).slice(0,4).join(','):'none'"));
 console.log('BTN='+await ev("[].map.call(document.querySelectorAll('button,a.btn,input[type=submit]'),function(b){return (b.value||b.innerText||'').replace(/\\s+/g,' ').trim().slice(0,24)}).filter(function(t){return t}).slice(0,8).join(' ~ ')"));
 console.log('SHIP='+await ev("(function(){var t=document.body.innerText;return /shipping/i.test(t)?'has-shipping-text':'no'})()"));
 await fetch(BASE+'/json/close/'+nt.id);ws.close();process.exit(0)})();

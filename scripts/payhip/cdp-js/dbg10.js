const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{
 const nt=await (await fetch(BASE+'/json/new?'+encodeURIComponent('https://payhip.com/builder/public'),{method:'PUT'})).json();
 await sleep(22000);
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};
 ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});return r&&r.result&&r.result.result?r.result.result.value:undefined};
 await ev("(function(){var m=document.querySelector('.modal.fade');if(m&&m.getBoundingClientRect().width>0){var b=[...m.querySelectorAll('button,a')].find(function(x){return /Continue editing/i.test(x.innerText)});if(b)b.click()}return 1})()");
 await sleep(4000);
 console.log('SECTS='+await ev("[].map.call(document.querySelectorAll('.section.js-section'),function(s,i){return i+'['+(s.getAttribute('data-section-key')||'')+']:'+(s.innerText||'').replace(/\\s+/g,' ').slice(0,32)}).join(' || ')"));
 console.log('H1S='+await ev("[].map.call(document.querySelectorAll('h1,h2'),function(h){var r=h.getBoundingClientRect();return h.tagName+'|'+(h.innerText||'').replace(/\\s+/g,' ').slice(0,34)+'|@'+Math.round(r.left)+','+Math.round(r.top)}).slice(0,6).join(' ~ ')"));
 console.log('IFR='+await ev("[].map.call(document.querySelectorAll('iframe'),function(f){var r=f.getBoundingClientRect();return Math.round(r.width)+'x'+Math.round(r.height)+'@'+Math.round(r.top)+' '+(f.src||'').slice(0,50)}).join(' ~ ')"));
 await fetch(BASE+'/json/close/'+nt.id);ws.close();process.exit(0)})();

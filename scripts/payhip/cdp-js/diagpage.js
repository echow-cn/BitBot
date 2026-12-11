const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{
 const nt=await (await fetch(BASE+'/json/new?'+encodeURIComponent('https://payhip.com/builder/public'),{method:'PUT'})).json();
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{try{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});return r&&r.result&&r.result.result!==undefined?r.result.result.value:'UNDEF'}catch(e){return 'EX:'+e.message}};
 let cnt=0;for(let i=0;i<20;i++){await sleep(5000);cnt=await ev("document.querySelectorAll('.section.js-section').length");if(cnt>3)break}
 console.log('READY='+cnt);
 await ev("(function(){var m=document.querySelector('.modal.fade');if(m&&m.getBoundingClientRect().width>0){var b=[...m.querySelectorAll('button,a')].find(function(x){return /Continue editing/i.test(x.innerText)});if(b)b.click()}return 1})()");
 await sleep(5000);
 console.log('TOPBAR::'+await ev("[].map.call(document.querySelectorAll('a,button'),function(x){var r=x.getBoundingClientRect();if(r.height<10||r.width<10)return null;var t=(x.innerText||'').replace(/\\s+/g,' ').trim().slice(0,20);var h=x.getAttribute('href')||'';if(!t&&!h)return null;return t+(h?('<'+h.replace('https://payhip.com','')+'>'):'')+'@'+Math.round(r.left)+','+Math.round(r.top)}).filter(function(v){return v}).slice(0,30).join(' || ')"));
 console.log('DEST='+await ev("JSON.stringify(Object.keys(window.payhipBuilder.destination||{}))"));
 await fetch(BASE+'/json/close/'+nt.id);ws.close();process.exit(0)})();

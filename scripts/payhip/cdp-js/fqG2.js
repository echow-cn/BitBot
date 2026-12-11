const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{
 const nt=await (await fetch(BASE+'/json/new?'+encodeURIComponent('https://payhip.com/WeeStore?v=11'),{method:'PUT'})).json();
 await sleep(16000);
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={},shot=null;
 ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.method==='Page.captureScreenshot')shot=d.result;if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});return r&&r.result&&r.result.result?r.result.result.value:undefined};
 console.log('FAQ='+await ev("(function(){var ul=document.querySelector('[data-section-key=\"faq-accordion\"] .accordion-items-container');if(!ul)return 'NO';return [...ul.querySelectorAll('.js-accordion-item')].map(function(li,i){var q=(li.querySelector('.js-accordion-item-click-target')||li).innerText.replace(/\\s+/g,' ').trim();var body=li.querySelector('[class*=content]');var a=body?(body.innerText||'').replace(/\\s+/g,' ').trim():'';return i+'|'+q.slice(0,44)+'|'+a.slice(0,34)+'|'+a.length}).join(' ## ')})()"));
 console.log('TOP='+await ev("(function(){var t=document.body.innerText.replace(/\\s+/g,' ');return t.slice(0,240)})()"));
 await send('Page.enable');await send('Emulation.setDeviceMetricsOverride',{width:1440,height:1000,deviceScaleFactor:1,mobile:false});
 await send('Runtime.evaluate',{expression:'window.scrollTo(0,0)'});await sleep(1500);
 const s=await send('Page.captureScreenshot',{format:'jpeg',quality:82});
 if(s&&s.result&&s.result.data){require('fs').writeFileSync('C:/Users/We/shop_tech.jpg',Buffer.from(s.result.data,'base64'));console.log('SHOT=ok')}
 await fetch(BASE+'/json/close/'+nt.id);ws.close();process.exit(0)})();

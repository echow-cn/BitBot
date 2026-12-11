const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';const fs=require('fs');
(async()=>{
 const nt=await (await fetch(BASE+'/json/new?'+encodeURIComponent('https://payhip.com/WeeStore?v=15'),{method:'PUT'})).json();
 await sleep(16000);
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};
 ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});return r&&r.result&&r.result.result?r.result.result.value:undefined};
 await send('Page.enable');await send('Emulation.setDeviceMetricsOverride',{width:1440,height:1000,deviceScaleFactor:1,mobile:false});
 await ev("(function(){var bs=[...document.querySelectorAll('[data-section-key=\"faq-accordion\"] .js-accordion-item-click-target')];bs.forEach(function(b){b.click()});return bs.length})()");
 await sleep(3000);
 console.log('ANS='+await ev("(function(){return [...document.querySelectorAll('[data-section-key=\"faq-accordion\"] .js-accordion-item')].map(function(li,i){var q=(li.querySelector('.js-accordion-item-click-target')||li).innerText.replace(/\\s+/g,' ').trim();var t=li.innerText.replace(/\\s+/g,' ').replace(q,'').trim();return i+'> '+t.slice(0,60)}).join(' ## ')})()"));
 console.log('ABOUT='+await ev("(function(){var s=document.querySelector('[data-section-key=\"about-me\"]');return s?s.innerText.replace(/\\s+/g,' ').slice(0,110):'NO'})()"));
 const m=await send('Page.getLayoutMetrics');
 const h=Math.min(6000,Math.ceil(m.result.cssContentSize.height));
 await send('Emulation.setDeviceMetricsOverride',{width:1440,height:h,deviceScaleFactor:1,mobile:false});
 await sleep(1200);
 const s=await send('Page.captureScreenshot',{format:'jpeg',quality:80});
 if(s.result&&s.result.data){fs.writeFileSync('C:/Users/We/shop_tech_full.jpg',Buffer.from(s.result.data,'base64'));console.log('SHOT='+h)}
 await fetch(BASE+'/json/close/'+nt.id);ws.close();process.exit(0)})();

const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{
 const nt=await (await fetch(BASE+'/json/new?'+encodeURIComponent('https://payhip.com/WeeStore'),{method:'PUT'})).json();
 await sleep(15000);
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};
 ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});return r&&r.result&&r.result.result?r.result.result.value:undefined};
 console.log('FAQ6='+await ev("(function(){var ul=document.querySelector('[data-section-key=\"faq-accordion\"] .accordion-items-container');if(!ul)return 'NO';return [...ul.querySelectorAll('.js-accordion-item')].map(function(li,i){var q=(li.querySelector('.js-accordion-item-click-target')||li).innerText.replace(/\\s+/g,' ').trim().slice(0,46);var a=(li.innerText||'').replace(/\\s+/g,' ').trim();return i+'|'+q+'|len'+a.length}).join(' ## ')})()"));
 console.log('HEAD='+await ev("(function(){var t=document.body.innerText;return /Prompt packs that ship|160 tested prompts/.test(t)?'OLD-COPY':'CLEAN'})()"));
 await fetch(BASE+'/json/close/'+nt.id);ws.close();process.exit(0)})();

const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{
 const nt=await (await fetch(BASE+'/json/new?'+encodeURIComponent('https://payhip.com/WeeStore'),{method:'PUT'})).json();
 await sleep(15000);
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};
 ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});return r&&r.result&&r.result.result?r.result.result.value:undefined};
 console.log('ONE='+await ev("(function(){var b=document.querySelector('[data-section-key=\"faq-accordion\"] .js-accordion-block');if(!b)return 'NO';var c=b.children;return c.length+' || '+c[0].outerHTML.replace(/\\s+/g,' ').slice(0,600)})()"));
 console.log('LIST='+await ev("(function(){var b=document.querySelector('[data-section-key=\"faq-accordion\"] .js-accordion-block');if(!b)return 'NO';return [...b.children].map(function(c,i){var t=(c.innerText||'').replace(/\\s+/g,' ').slice(0,120);return i+':'+t}).join(' ### ')})()"));
 await fetch(BASE+'/json/close/'+nt.id);ws.close();process.exit(0)})();

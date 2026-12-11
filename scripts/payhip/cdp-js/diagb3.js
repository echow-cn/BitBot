const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{
 const nt=await (await fetch(BASE+'/json/new?'+encodeURIComponent('https://payhip.com/builder/public'),{method:'PUT'})).json();
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{try{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});return r&&r.result&&r.result.result!==undefined?r.result.result.value:'UNDEF'}catch(e){return 'EX:'+e.message}};
 let cnt=0;for(let i=0;i<20;i++){await sleep(5000);cnt=await ev("document.querySelectorAll('.section.js-section').length");if(cnt>3)break}
 console.log('SECTIONS='+cnt);
 console.log('PAGEEL='+await ev("[].map.call(document.querySelectorAll('[class*=page],[data-page],[id*=page]'),function(x){var t=((x.innerText||'')+'').replace(/\\s+/g,' ').trim().slice(0,24);return x.tagName+'#'+(x.id||'')+'.'+(x.className||'').toString().slice(0,30)+' :: '+t}).slice(0,18).join(' || ')"));
 console.log('MENU='+await ev("[].map.call(document.querySelectorAll('.dropdown-menu a,.dropdown-item,li a'),function(a){var t=((a.innerText||'')+'').replace(/\\s+/g,' ').trim().slice(0,24);var h=a.getAttribute('href')||'';if(!t&&!h)return null;return t+'<'+(h||'#')+'>'}).filter(function(v){return v}).slice(0,25).join(' || ')"));
 console.log('TOPALL='+await ev("[].map.call(document.querySelectorAll('a[href]'),function(a){var h=a.getAttribute('href')||'';var t=(a.innerText||'').replace(/\\s+/g,' ').trim().slice(0,20);return h.replace('https://payhip.com','')+'::'+t}).filter(function(v){return /builder|preview|page/i.test(v)}).slice(0,15).join(' || ')"));
 await fetch(BASE+'/json/close/'+nt.id);ws.close();process.exit(0)})();

const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{
 const nt=await (await fetch(BASE+'/json/new?'+encodeURIComponent('https://payhip.com/builder/public'),{method:'PUT'})).json();
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{try{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});return r&&r.result&&r.result.result!==undefined?r.result.result.value:'UNDEF'}catch(e){return 'EX:'+e.message}};
 let cnt=0;for(let i=0;i<20;i++){await sleep(5000);cnt=await ev("document.querySelectorAll('.section.js-section').length");if(cnt>3)break}
 console.log('READY='+cnt);
 console.log('GLOB='+await ev("Object.keys(window).filter(function(k){return /section|store|builder|shop|page|content/i.test(k)}).slice(0,40).join(',')"));
 console.log('H1HTML::'+await ev("(function(){try{var d=document.querySelector('iframe').contentDocument;var h=d.querySelector('h1');return h?h.outerHTML.slice(0,300):'NOH1'}catch(e){return 'X'}})()"));
 console.log('SECHTML::'+await ev("(function(){try{var d=document.querySelector('iframe').contentDocument;var s=d.querySelector('section');return s?s.outerHTML.slice(0,220):'NO'}catch(e){return 'X'}})()"));
 console.log('IFCE::'+await ev("(function(){try{var d=document.querySelector('iframe').contentDocument;return [].map.call(d.querySelectorAll('[contenteditable]'),function(x){return x.tagName+'.'+String(x.className).slice(0,20)+':'+(x.innerText||'').replace(/\\s+/g,' ').slice(0,25)}).join(' | ')}catch(e){return 'X'}})()"));
 await fetch(BASE+'/json/close/'+nt.id);ws.close();process.exit(0)})();

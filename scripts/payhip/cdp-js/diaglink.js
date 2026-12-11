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
 await sleep(4000);
 await ev("(function(){var s=document.querySelectorAll('.section.js-section')[1];s.scrollIntoView({block:'center'});(s.querySelector('.inner-wrapper')||s).click();return 1})()");
 await sleep(11000);
 console.log('BTNS::'+await ev("[].map.call(document.querySelectorAll('button,a,i,span,div'),function(x){var r=x.getBoundingClientRect();if(r.width<8||r.width>400||r.height<8)return null;var t=(x.getAttribute('title')||x.getAttribute('data-original-title')||'').trim();var c=String(x.className||'').slice(0,26);var tx=(x.innerText||'').replace(/\\s+/g,'').slice(0,12);if(!/link|url|href/i.test(t+c+tx))return null;return x.tagName+'|'+c+'|'+t+'|'+tx+'@'+Math.round(r.left)+','+Math.round(r.top)}).filter(function(v){return v}).slice(0,14).join(' || ')"));
 console.log('IFCTA::'+await ev("(function(){try{var d=document.querySelector('iframe').contentDocument;return [].map.call(d.querySelectorAll('a'),function(a){return (a.innerText||'').trim().slice(0,22)+'=>'+(a.getAttribute('href')||'').slice(-8)+'|c='+String(a.className).slice(0,24)}).slice(0,6).join(' || ')}catch(e){return 'X'}})()"));
 await fetch(BASE+'/json/close/'+nt.id);ws.close();process.exit(0)})();

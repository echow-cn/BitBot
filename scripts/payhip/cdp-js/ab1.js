const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{
 const nt=await (await fetch(BASE+'/json/new?'+encodeURIComponent('https://payhip.com/builder/public'),{method:'PUT'})).json();
 await sleep(18000);
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};
 ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});return r&&r.result&&r.result.result?r.result.result.value:undefined};
 await ev("(function(){var m=document.querySelector('.modal.fade');if(m&&m.getBoundingClientRect().width>0){var b=[...m.querySelectorAll('button,a')].find(function(x){return /Continue editing/i.test(x.innerText)});if(b)b.click()}return 1})()");
 await sleep(2500);
 await ev("(function(){var s=document.querySelectorAll('.section.js-section')[3];(s.querySelector('.inner-wrapper')||s).click();return 1})()");
 await sleep(6000);
 console.log('IN='+await ev("[].map.call(document.querySelectorAll('input[type=text],textarea'),function(x){var r=x.getBoundingClientRect();if(r.width<20)return null;return x.tagName+'='+String(x.value).replace(/\\s+/g,' ').slice(0,60)}).filter(function(t){return t}).join(' ~ ')"));
 console.log('CE='+await ev("[].map.call(document.querySelectorAll('[contenteditable=true]'),function(x){return (x.innerText||'').replace(/\\s+/g,' ').slice(0,150)}).filter(function(t){return t}).join(' ### ')"));
 console.log('SEL='+await ev("[].map.call(document.querySelectorAll('select'),function(s){return s.value+'|'+[].map.call(s.options,function(o){return o.text}).slice(0,4).join('/')}).filter(function(t){return t}).slice(0,6).join(' ~ ')"));
 await fetch(BASE+'/json/close/'+nt.id);ws.close();process.exit(0)})();

const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{
 const nt=await (await fetch(BASE+'/json/new?'+encodeURIComponent('https://payhip.com/builder/public'),{method:'PUT'})).json();
 await sleep(22000);
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};
 ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});return r&&r.result&&r.result.result?r.result.result.value:undefined};
 const clickAt=async(x,y)=>{await send('Input.dispatchMouseEvent',{type:'mouseMoved',x,y});await sleep(120);await send('Input.dispatchMouseEvent',{type:'mousePressed',x,y,button:'left',clickCount:1});await sleep(50);await send('Input.dispatchMouseEvent',{type:'mouseReleased',x,y,button:'left',clickCount:1});};
 await ev("(function(){var m=document.querySelector('.modal.fade');if(m&&m.getBoundingClientRect().width>0){var b=[...m.querySelectorAll('button,a')].find(function(x){return /Continue editing/i.test(x.innerText)});if(b)b.click()}return 1})()");
 await sleep(3500);
 console.log('CL3='+await ev("(function(){var s=document.querySelectorAll('.section.js-section')[3];if(!s)return 'NO';s.scrollIntoView({block:'center'});return 'ok'})()"));
 await sleep(1500);
 console.log('CL3b='+await ev("(function(){var s=document.querySelectorAll('.section.js-section')[3];var t=[...s.querySelectorAll('h1,h2,h3,p,div')].find(function(e){return /Digital Assets/.test(e.textContent||'')&&e.children.length===0});if(t){t.click();return 'clickedtext'}var w=s.querySelector('.inner-wrapper')||s;w.click();return 'clickedwrap'})()"));
 await sleep(9000);
 console.log('ALLIN='+await ev("[].map.call(document.querySelectorAll('input[type=text],textarea'),function(i){var r=i.getBoundingClientRect();if(r.width<40)return null;return i.tagName+'='+String(i.value).slice(0,40)}).filter(function(t){return t}).join(' ~ ')"));
 console.log('CEs='+await ev("[].map.call(document.querySelectorAll('[contenteditable]'),function(x){var r=x.getBoundingClientRect();if(r.width<40)return null;return (x.innerText||'').replace(/\\s+/g,' ').slice(0,40)}).filter(function(t){return t}).join(' ~ ')"));
 await fetch(BASE+'/json/close/'+nt.id);ws.close();process.exit(0)})();

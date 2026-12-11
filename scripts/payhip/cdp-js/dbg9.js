const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{
 const nt=await (await fetch(BASE+'/json/new?'+encodeURIComponent('https://payhip.com/builder/public'),{method:'PUT'})).json();
 await sleep(20000);
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};
 ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});return r&&r.result&&r.result.result?r.result.result.value:undefined};
 await ev("(function(){var m=document.querySelector('.modal.fade');if(m&&m.getBoundingClientRect().width>0){var b=[...m.querySelectorAll('button,a')].find(function(x){return /Continue editing/i.test(x.innerText)});if(b)b.click()}return 1})()");
 await sleep(3000);
 console.log('CL='+await ev("(function(){var s=[...document.querySelectorAll('.section.js-section')].find(function(e){return /ship real commercial work/.test(e.innerText)});if(!s)return 'NO';s.scrollIntoView({block:'center'});(s.querySelector('.inner-wrapper')||s).click();return 'ok'})()"));
 await sleep(7000);
 console.log('INPUTS='+await ev("[].map.call(document.querySelectorAll('input,textarea'),function(x){var r=x.getBoundingClientRect();if(r.width<30||r.height<10)return null;return x.tagName+'|ph='+(x.placeholder||'')+'|v='+String(x.value).slice(0,32)+'|cls='+String(x.className).slice(0,30)+'|@'+Math.round(r.left)+','+Math.round(r.top)+' '+Math.round(r.width)}).filter(function(t){return t}).join(' ~ ')"));
 console.log('CE='+await ev("[].map.call(document.querySelectorAll('[contenteditable]'),function(x){var r=x.getBoundingClientRect();if(r.width<30)return null;return (x.innerText||'').replace(/\\s+/g,' ').slice(0,50)+'|cls='+String(x.className).slice(0,26)+'|@'+Math.round(r.left)+','+Math.round(r.top)}).filter(function(t){return t}).join(' ~ ')"));
 console.log('SAME='+await ev("[].map.call(document.querySelectorAll('*'),function(e){if(e.children.length>0)return null;var t=(e.textContent||'').trim();if(!/ship real commercial work/.test(t))return null;return e.tagName+'.'+String(e.className).slice(0,26)}).filter(function(x){return x}).slice(0,5).join(' ~ ')"));
 await fetch(BASE+'/json/close/'+nt.id);ws.close();process.exit(0)})();

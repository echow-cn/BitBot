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
 await ev("(function(){var s=document.querySelectorAll('.section.js-section')[1];(s.querySelector('.inner-wrapper')||s).click();return 1})()");
 await sleep(6000);
 console.log('CLR='+await ev("(function(){var b=document.querySelector('.js-url-picker-clear-button');if(!b)return 'NO';b.click();return 'ok'})()"));
 await sleep(3500);
 console.log('POP='+await ev("(function(){var ps=[...document.querySelectorAll('.js-url-picker-popover')].filter(function(x){return x.getBoundingClientRect().width>50});return ps.length?ps.map(function(p){return p.innerText.replace(/\\s+/g,' ').slice(0,220)}).join(' ### '):'none'})()"));
 console.log('ITEMS='+await ev("(function(){var p=[...document.querySelectorAll('.js-url-picker-popover')].filter(function(x){return x.getBoundingClientRect().width>50})[0];if(!p)return 'NO';return [].map.call(p.querySelectorAll('a,li,div[class*=item],button'),function(x){var r=x.getBoundingClientRect();if(r.width<30)return null;return (x.innerText||'').replace(/\\s+/g,' ').trim().slice(0,30)+'@'+Math.round(r.left)+','+Math.round(r.top)}).filter(function(t){return t}).slice(0,15).join(' ~ ')})()"));
 await fetch(BASE+'/json/close/'+nt.id);ws.close();process.exit(0)})();

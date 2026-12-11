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
 console.log('CLICK='+await ev("(function(){var s=document.querySelectorAll('.section.js-section')[1];var t=s.querySelector('.inner-wrapper')||s;t.click();return 'ok'})()"));
 await sleep(6000);
 console.log('PANEL='+await ev("[].map.call(document.querySelectorAll('input,textarea'),function(x){var r=x.getBoundingClientRect();if(r.width<20||r.top<0||r.top>2000)return null;return x.tagName+'/'+(x.type||'')+'/name='+x.name+'/val='+String(x.value).slice(0,45)}).filter(function(x){return x}).slice(0,25).join(' ~ ')"));
 console.log('TABS='+await ev("[].map.call(document.querySelectorAll('.nav-link,button'),function(b){var t=(b.innerText||'').trim();if(!t||t.length>28)return null;var r=b.getBoundingClientRect();if(r.width<10)return null;return t}).filter(function(x){return x}).slice(0,30).join(' | ')"));
 await fetch(BASE+'/json/close/'+nt.id);ws.close();process.exit(0)})();

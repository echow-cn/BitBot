const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{
 const nt=await (await fetch(BASE+'/json/new?'+encodeURIComponent('https://payhip.com/builder/public'),{method:'PUT'})).json();
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{try{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});return r&&r.result&&r.result.result!==undefined?r.result.result.value:'UNDEF'}catch(e){return 'EX:'+e.message}};
 let cnt=0;for(let i=0;i<20;i++){await sleep(5000);cnt=await ev("document.querySelectorAll('.section.js-section').length");if(cnt>3)break}
 await ev("(function(){var m=document.querySelector('.modal.fade');if(m&&m.getBoundingClientRect().width>0){var b=[...m.querySelectorAll('button,a')].find(function(x){return /Continue editing/i.test(x.innerText)});if(b)b.click()}return 1})()");
 await sleep(6000);
 console.log('OPEN='+await ev("(function(){var a=document.querySelector('.js-trigger-showing-add-new-custom-page');if(!a)return 'NOEL';a.click();return 'clicked'})()"));
 await sleep(4000);
 console.log('MODAL='+await ev("[].map.call(document.querySelectorAll('.modal'),function(m){var r=m.getBoundingClientRect();if(r.width<50)return null;return (m.id||m.className).slice(0,40)+' >> '+((m.innerText||'').replace(/\\s+/g,' ').slice(0,160))}).filter(function(v){return v}).join(' || ')"));
 console.log('FIELDS='+await ev("[].map.call(document.querySelectorAll('.modal input,.modal textarea,.modal select'),function(i){var r=i.getBoundingClientRect();if(r.width<10)return null;return i.name+'/'+i.id+'('+i.type+')@'+Math.round(r.left)+','+Math.round(r.top)}).filter(function(v){return v}).join(' || ')"));
 console.log('BTN='+await ev("[].map.call(document.querySelectorAll('.modal button,.modal input[type=submit]'),function(b){var r=b.getBoundingClientRect();if(r.width<10)return null;return ((b.innerText||b.value||'')+'').replace(/\\s+/g,' ').trim().slice(0,20)+'@'+Math.round(r.left)+','+Math.round(r.top)}).filter(function(v){return v}).join(' || ')"));
 await fetch(BASE+'/json/close/'+nt.id);ws.close();process.exit(0)})();

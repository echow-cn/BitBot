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
 console.log('STRUCT::'+await ev("(function(){var ps=[...document.querySelectorAll('input[type=text]')].filter(function(i){return i.getBoundingClientRect().width>100});var el=ps[2];if(!el)return 'NO';var g=el.closest('.form-group')||el.parentElement.parentElement;return g.innerHTML.replace(/\\s+/g,' ').slice(0,600)})()"));
 console.log('SEL::'+await ev("(function(){var ps=[...document.querySelectorAll('input[type=text]')].filter(function(i){return i.getBoundingClientRect().width>100});var el=ps[2];var g=el.closest('.form-group')||el.parentElement;var s=g.querySelector('select');return s?('SELECT opt='+[].map.call(s.options,function(o){return o.value+':'+o.text.slice(0,30)}).join(' / ')):'NOSELECT'})()"));
 await fetch(BASE+'/json/close/'+nt.id);ws.close();process.exit(0)})();

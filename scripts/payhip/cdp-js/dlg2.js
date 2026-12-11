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
 console.log('SECPANEL::'+await ev("(function(){var ps=[...document.querySelectorAll('input[type=text]')].filter(function(i){return i.getBoundingClientRect().width>100});return ps.map(function(i,ix){var f=i.closest('.form-group')||i.parentElement;return ix+'|name='+(i.name||'-')+'|ph='+(i.placeholder||'-')+'|lbl='+((f&&f.innerText)||'').replace(/\\s+/g,' ').slice(0,26)}).join(' || ')})()"));
 console.log('QLINKCLK='+await ev("(function(){var b=document.querySelector('button.ql-link');if(!b)return 'NO';b.click();return 'ok'})()"));
 await sleep(2500);
 console.log('MODAL::'+await ev("(function(){var m=[...document.querySelectorAll('.modal')].filter(function(x){return x.getBoundingClientRect().width>200});if(!m.length)return 'NONE';var t=m[0];return (t.innerText||'').replace(/\\s+/g,' ').slice(0,160)+' ||INP:'+[].map.call(t.querySelectorAll('input'),function(i){return (i.type||'')+'='+(i.value||'').slice(0,40)}).join(' / ')+' ||BTN:'+[].map.call(t.querySelectorAll('button'),function(b){return (b.innerText||'').replace(/\\s+/g,'')}).join(',')})()"));
 await fetch(BASE+'/json/close/'+nt.id);ws.close();process.exit(0)})();

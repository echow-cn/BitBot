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
 console.log('STACK='+await ev("JSON.stringify({jq:typeof window.jQuery,vue:typeof window.Vue,react:typeof window.React,ng:typeof window.angular})"));
 console.log('CLK='+await ev("(function(){var s=document.querySelectorAll('.section.js-section')[1];s.scrollIntoView({block:'center'});(s.querySelector('.inner-wrapper')||s).click();return 'ok'})()"));
 await sleep(11000);
 console.log('BIND='+await ev("(function(){var a=[...document.querySelectorAll('input[type=text]')].filter(function(i){return i.getBoundingClientRect().width>100})[0];if(!a)return 'NONE';var o={vue:!!a.__vue__,react:!!a._valueTracker,ih:typeof a.oninput,cls:(a.parentElement.className||'').slice(0,40),form:!!a.form,nm:a.name,id:a.id};return JSON.stringify(o)})()"));
 console.log('IFH1A='+await ev("(function(){try{var d=document.querySelector('iframe').contentDocument;var h=d.querySelector('h1');return (h?h.innerText:'NOH1').slice(0,60)}catch(e){return 'X'}})()"));
 console.log('JT='+await ev("(function(){var a=[...document.querySelectorAll('input[type=text]')].filter(function(i){return i.getBoundingClientRect().width>100})[0];if(!a)return 'NONE';if(window.jQuery){window.jQuery(a).val('TESTHEAD').trigger('input').trigger('change');return 'jq-set'}a.value='TESTHEAD';a.dispatchEvent(new Event('input',{bubbles:true}));return 'plain'})()"));
 await sleep(2500);
 console.log('IFH1B='+await ev("(function(){try{var d=document.querySelector('iframe').contentDocument;var h=d.querySelector('h1');return (h?h.innerText:'NOH1').slice(0,60)}catch(e){return 'X'}})()"));
 console.log('INPVAL='+await ev("String([...document.querySelectorAll('input[type=text]')].filter(function(i){return i.getBoundingClientRect().width>100})[0].value)"));
 await fetch(BASE+'/json/close/'+nt.id);ws.close();process.exit(0)})();

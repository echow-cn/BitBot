const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
const IDX=1;
const VALS=[{"idx": 0, "text": "Prompt packs that ship real commercial work"}, {"idx": 1, "text": "Get the free pack"}, {"idx": 2, "text": "https://payhip.com/b/JzTcD"}];
(async()=>{
 const nt=await (await fetch(BASE+'/json/new?'+encodeURIComponent('https://payhip.com/builder/public'),{method:'PUT'})).json();
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};
 ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{try{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});return r&&r.result&&r.result.result!==undefined?r.result.result.value:'UNDEF'}catch(e){return 'EX:'+e.message}};
 let cnt=0;
 for(let i=0;i<20;i++){await sleep(5000);cnt=await ev("document.querySelectorAll('.section.js-section').length");if(i%2===0)console.log('WAIT'+i+'='+cnt);if(cnt>3)break;}
 console.log('READY='+cnt);
 if(cnt<4){console.log('ABORT');await fetch(BASE+'/json/close/'+nt.id);process.exit(0)}
 await ev("(function(){var m=document.querySelector('.modal.fade');if(m&&m.getBoundingClientRect().width>0){var b=[...m.querySelectorAll('button,a')].find(function(x){return /Continue editing/i.test(x.innerText)});if(b)b.click()}return 1})()");
 await sleep(4000);
 console.log('SECS='+await ev("[].map.call(document.querySelectorAll('.section.js-section'),function(s,i){return i+':'+(s.innerText||'').replace(/\\s+/g,' ').slice(0,26)}).join(' || ')"));
 console.log('CLK='+await ev(`(function(){var s=document.querySelectorAll('.section.js-section')[${IDX}];if(!s)return 'NOSEC';s.scrollIntoView({block:'center'});(s.querySelector('.inner-wrapper')||s).click();return 'ok'})()`));
 await sleep(11000);
 const panel=async()=>await ev("[].map.call(document.querySelectorAll('input[type=text]'),function(i){var r=i.getBoundingClientRect();if(r.width<100)return null;return String(i.value).replace(/\\s+/g,' ').slice(0,40)}).filter(function(v){return v!==null}).join(' ~ ')");
 console.log('P0='+await panel());
 const res=await ev(`(function(){var out=[];var a=[...document.querySelectorAll('input[type=text]')].filter(function(i){return i.getBoundingClientRect().width>100});var vals=${JSON.stringify(VALS)};var setter=Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype,'value').set;
 vals.forEach(function(v){if(v.idx>=a.length){out.push('MISS'+v.idx);return}var el=a[v.idx];el.focus();setter.call(el,v.text);el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));out.push(v.idx+':'+String(el.value).slice(0,24))});document.activeElement&&document.activeElement.blur();return out.join(' | ')})()`);
 await sleep(2500);
 console.log('SET='+res);
 console.log('P1='+await panel());
 console.log('AP='+await ev("(function(){var e=[...document.querySelectorAll('button,a,div')].find(function(x){return /^\\s*Apply Changes\\s*$/.test(x.innerText||'')&&x.getBoundingClientRect().width>0});if(!e)return 'NO';e.click();return 'ok'})()"));
 await sleep(12000);
 console.log('SAVE='+await ev("(function(){var b=document.querySelector('.js-save-button');if(!b)return 'NO';b.click();return 'ok'})()"));
 await sleep(14000);
 console.log('PUB='+await ev("(function(){var b=document.querySelector('.js-publish-button');if(!b)return 'NO';b.click();return 'ok'})()"));
 await sleep(15000);
 console.log('M='+await ev("(function(){var m=[...document.querySelectorAll('.modal')].filter(function(x){return x.getBoundingClientRect().width>200});return m.length?m[0].innerText.replace(/\\s+/g,' ').slice(0,40):'none'})()"));
 await fetch(BASE+'/json/close/'+nt.id);ws.close();process.exit(0)})();

const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{
 const nt=await (await fetch(BASE+'/json/new?'+encodeURIComponent('https://payhip.com/builder/public'),{method:'PUT'})).json();
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{try{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});return r&&r.result&&r.result.result!==undefined?r.result.result.value:'UNDEF'}catch(e){return 'EX:'+e.message}};
 let cnt=0;for(let i=0;i<20;i++){await sleep(5000);cnt=await ev("document.querySelectorAll('.section.js-section').length");if(cnt>3)break}
 console.log('READY='+cnt);
 console.log('KEYS='+await ev("Object.keys(window.payhipBuilder||{}).join(',')"));
 console.log('PROTO='+await ev("(function(){var b=window.payhipBuilder;if(!b)return 'NO';var o=[];for(var k in b){o.push(k+':'+typeof b[k])}return o.slice(0,60).join(',')})()"));
 console.log('SUBKEYS='+await ev("(function(){var b=window.payhipBuilder;var r=[];for(var k in b){try{var v=b[k];if(v&&typeof v==='object')r.push(k+'='+Object.keys(v).slice(0,12).join('/'))}catch(e){}}return r.join(' || ').slice(0,600)})()"));
 await fetch(BASE+'/json/close/'+nt.id);ws.close();process.exit(0)})();

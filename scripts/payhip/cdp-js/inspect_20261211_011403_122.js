const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{
 const nt=await (await fetch(BASE+'/json/new?'+encodeURIComponent('https://payhip.com/builder/public'),{method:'PUT'})).json();
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{try{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});if(r&&r.exceptionDetails)return 'EXC:'+(r.exceptionDetails.text||'');return r&&r.result&&r.result.result?String(r.result.result.value):'UNDEF'}catch(e){return 'EX2:'+e.message}};
 for(let i=0;i<12;i++){await sleep(5000);if((await ev("(document.body.innerText||'').length>200)?'y':'n'"))==='y')break}
 await sleep(3000);
 console.log('URL='+await ev("location.href"));
 console.log('TXT='+await ev("(document.body.innerText||'').replace(/\\s+/g,' ').slice(0,700)"));
 console.log('BTNS='+await ev("(function(){var o=[];document.querySelectorAll('button,a').forEach(function(e){var t=(e.innerText||'').replace(/\\s+/g,' ').trim();if(!t||t.length>30)return;var r=e.getBoundingClientRect();if(r.height<4)return;o.push(t) });return Array.from(new Set(o)).slice(0,25).join(' | ')})()"));
 await fetch(BASE+'/json/close/'+nt.id);ws.close();process.exit(0)})();

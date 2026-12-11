const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{
 const nt=await (await fetch(BASE+'/json/new?'+encodeURIComponent('https://payhip.com/builder/public'),{method:'PUT'})).json();
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{try{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});if(r&&r.exceptionDetails)return 'EXC:'+(r.exceptionDetails.text||'');return r&&r.result&&r.result.result?String(r.result.result.value):'UNDEF'}catch(e){return 'EX2:'+e.message}};
 for(let i=0;i<12;i++){await sleep(5000);if((await ev("(document.body.innerText||'').indexOf('Collection Page')>=0)?'y':'n'"))==='y')break}
 await sleep(2500);
 console.log('BTN='+await ev("(function(){var b=document.querySelector('.select-page-button');if(!b)return 'NOBTN';var t=(b.innerText||'').replace(/\\s+/g,' ').slice(0,60);var r=b.getBoundingClientRect();return t+'@'+Math.round(r.left+r.width/2)+','+Math.round(r.top+r.height/2)})()"));
 await ev("(function(){var b=document.querySelector('.select-page-button');if(b)b.click();})()");
 await sleep(3000);
 console.log('LINKS='+await ev("(function(){var o=[];document.querySelectorAll('a,li,div[role=menuitem],button').forEach(function(e){var t=(e.innerText||'').replace(/\\s+/g,' ').trim();if(!t||t.length>40)return;if(!/polic|terms|refund|home|page|collection/i.test(t))return;var r=e.getBoundingClientRect();if(r.height<4)return;o.push(t+'@'+Math.round(r.left+r.width/2)+','+Math.round(r.top+r.height/2))});return o.slice(0,14).join(' | ')||'NONE'})()"));
 await fetch(BASE+'/json/close/'+nt.id);ws.close();process.exit(0)})();

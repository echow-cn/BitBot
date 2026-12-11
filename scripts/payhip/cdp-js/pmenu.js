const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{
 const nt=await (await fetch(BASE+'/json/new?'+encodeURIComponent('https://payhip.com/builder/public'),{method:'PUT'})).json();
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{try{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});if(r&&r.exceptionDetails)return 'EXC';return r&&r.result&&r.result.result!==undefined?r.result.result.value:'UNDEF'}catch(e){return 'EX2'}};
 for(let i=0;i<12;i++){await sleep(5000);if((await ev("(document.body.innerText||'').indexOf('Collection Page')>=0?'y':'n'"))==='y')break}
 await sleep(2500);
 await ev("(function(){var b=document.querySelector('.select-page-button');if(b)b.click();return 1})()");
 await sleep(2500);
 const items=await ev("(function(){var out=[];var sels=['.select-page-menu a','.select-page-menu li','.dropdown-menu a','[class*=select-page] a','[class*=select-page] li','.page-select a'];var seen={};(document.querySelectorAll(sels.join(',')).forEach(function(e){var r=e.getBoundingClientRect();if(r.width<5||r.height<5)return;var t=(e.innerText||'').trim();if(!t||seen[t+r.top])return;seen[t+r.top]=1;out.push(t+'@'+Math.round(r.left+r.width/2)+','+Math.round(r.top+r.height/2))});return out.join(' ; ')||'NONE'})()");
 console.log('MENU='+items);
 console.log('WIN='+await ev("window.innerWidth+'x'+window.innerHeight"));
 await fetch(BASE+'/json/close/'+nt.id);ws.close();process.exit(0)})();

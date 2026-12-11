const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{
 const nt=await (await fetch(BASE+'/json/new?'+encodeURIComponent('https://payhip.com/WeeStore'),{method:'PUT'})).json();
 await sleep(15000);
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};
 ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});return r&&r.result&&r.result.result?r.result.result.value:undefined};
 const cnt=await ev("(function(){var hs=[...document.querySelectorAll('h3,h4,h5,button,summary,div')].filter(function(x){return /\\?$/.test((x.innerText||'').trim())&&x.innerText.length<70});return hs.length})()");
 console.log('HSN='+cnt);
 for(let i=0;i<6;i++){
  const t=await ev("(function(){var hs=[...document.querySelectorAll('h3,h4,h5,button,summary,div')].filter(function(x){return /\\?$/.test((x.innerText||'').trim())&&x.innerText.length<70});var x=hs["+i+"];if(!x)return 'NO';x.click();return x.innerText.trim().slice(0,50)})()");
  await sleep(1200);
  const a=await ev("(function(){var hs=[...document.querySelectorAll('h3,h4,h5,button,summary,div')].filter(function(x){return /\\?$/.test((x.innerText||'').trim())&&x.innerText.length<70});var x=hs["+i+"];if(!x)return 'NO';var par=x.closest('[class*=faq],[class*=accordion],li,div');var t=par?par.innerText:'';return t.replace(/\\s+/g,' ').slice(0,150)})()");
  console.log('Q'+i+'='+t+' >> '+a);
 }
 await fetch(BASE+'/json/close/'+nt.id);ws.close();process.exit(0)})();

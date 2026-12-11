const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const nt=await (await fetch('http://127.0.0.1:9222/json/new?'+encodeURIComponent('https://payhip.com/builder/public'),{method:'PUT'})).json();
 await sleep(13000);
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};
 ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async x=>{const r=await send('Runtime.evaluate',{expression:x,returnByValue:true,awaitPromise:true});return r.result&&r.result.result&&r.result.result.value};
 console.log('A '+await ev(`JSON.stringify([...document.querySelectorAll('a,button')].map(a=>({t:a.innerText.replace(/\\s+/g,' ').trim().slice(0,32),h:a.getAttribute('href')||''})).filter(x=>/style|design|theme|color|colour/i.test(x.t+x.h)).slice(0,15))`));
 await ev(`(()=>{const a=[...document.querySelectorAll('a,button')].find(e=>/Change store style/i.test(e.innerText));if(a)a.click();return 1})()`);
 await sleep(12000);
 console.log('URL '+await ev('location.href'));
 console.log('B '+await ev(`document.body.innerText.replace(/\\s+/g,' ').slice(0,600)`));
 console.log('TABS '+await ev(`JSON.stringify([...document.querySelectorAll('a,button,li,div')].filter(e=>/^(Colors|Fonts|Buttons|Themes|Advanced|Favicon|Cookie Banner)$/i.test(e.innerText.trim())&&e.getBoundingClientRect().width>0).map(e=>e.tagName+':'+e.innerText.trim()).slice(0,12))`));
 await fetch('http://127.0.0.1:9222/json/close/'+nt.id);ws.close();})();

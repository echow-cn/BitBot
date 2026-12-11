const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{const nt=await (await fetch(BASE+'/json/new?'+encodeURIComponent('https://payhip.com/WeeStore?z=1'),{method:'PUT'})).json();
 await sleep(9000);const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d.result);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});return r&&r.result?r.result.value:null};
 console.log('NAV '+await ev(`JSON.stringify([...document.querySelectorAll('a')].filter(a=>a.closest('header')).map(a=>a.innerText.trim()+'->'+(a.getAttribute('href')||'').replace('https://payhip.com','')).slice(0,8))`));
 console.log('CTA '+await ev(`(()=>{const a=[...document.querySelectorAll('a')].find(x=>/Browse the packs|free pack/i.test(x.innerText));return a?a.innerText.trim()+'->'+(a.getAttribute('href')||'').replace('https://payhip.com',''):'NO'})()`));
 await fetch(BASE+'/json/close/'+nt.id);ws.close();process.exit(0)})();

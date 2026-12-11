const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const BASE=process.env.CDPBASE||'http://127.0.0.1:9222';
(async()=>{
 const nt=await (await fetch(BASE+'/json/new?'+encodeURIComponent(process.argv[2]),{method:'PUT'})).json();
 await sleep(14000);
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};
 ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async x=>{const r=await send('Runtime.evaluate',{expression:x,returnByValue:true,awaitPromise:true});return r.result&&r.result.result&&r.result.result.value};
 console.log('TITLE '+await ev('document.title'));
 console.log('SECS '+await ev(`JSON.stringify([...document.querySelectorAll('.js-section-wrapper')].map(s=>s.id+':'+(s.innerText||'').replace(/\\s+/g,' ').slice(0,40)))`));
 console.log('LEFTNAV '+await ev(`JSON.stringify([...document.querySelectorAll('.js-sidebar-item, [class*=sidebar] li, [class*=nav-item]')].map(e=>(e.innerText||'').replace(/\\s+/g,' ').slice(0,30)).filter(Boolean).slice(0,30))`));
 console.log('TOPBAR '+await ev(`JSON.stringify([...document.querySelectorAll('button,a')].filter(e=>{const r=e.getBoundingClientRect();return r.top<120&&r.width>10}).map(e=>((e.innerText||e.getAttribute('aria-label')||'')+'').replace(/\\s+/g,' ').slice(0,24)).filter(Boolean).slice(0,25))`));
 await fetch(BASE+'/json/close/'+nt.id);ws.close();process.exit(0);
})();

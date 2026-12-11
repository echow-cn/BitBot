const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{const t=(await (await fetch(BASE+'/json/list')).json()).find(z=>z.type==='page'&&/builder\/public/.test(z.url));
 const ws=new WebSocket(t.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d.result);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});return r&&r.result?r.result.value:null};
 console.log('PB '+await ev(`JSON.stringify({pt:payhipBuilder.pageType,ps:payhipBuilder.pageSpecificId,master:payhipBuilder.pageEditIsMasterMode,url:location.href})`));
 console.log('KEYS '+await ev(`JSON.stringify(Object.keys(payhipBuilder).filter(k=>/page|nav|sidebar|menu/i.test(k)))`));
 console.log('SIDEBARS '+await ev(`JSON.stringify([...document.querySelectorAll('.js-sidebar-menu')].map(e=>[e.dataset.type,e.dataset.formattedPageTypeLowercase,getComputedStyle(e).display]))`));
 ws.close();process.exit(0)})();

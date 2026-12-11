const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{const t=(await (await fetch(BASE+'/json/list')).json()).find(z=>z.type==='page'&&/builder\/public/.test(z.url));
 const ws=new WebSocket(t.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d.result);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});return r&&r.result?r.result.value:'ERR'};
 console.log('FW '+await ev(`(()=>{const e=document.querySelector('.js-navigation-menu-item');return JSON.stringify({vue:!!window.Vue,vueInst:!!e.__vue__,keys:Object.keys(e).filter(k=>/vue|react|angular|jq|\\$/.test(k)).slice(0,10),jq:!!window.jQuery})})()`));
 console.log('VIS '+await ev(`JSON.stringify([...document.querySelectorAll('div,ul')].filter(d=>{const s=getComputedStyle(d);const r=d.getBoundingClientRect();return r.width>80&&r.height>40&&s.display!=='none'&&s.visibility!=='hidden'&&parseFloat(s.opacity)>0.1&&r.left<420&&/picker|dropdown|menu|result|search/i.test(d.className)}).slice(0,10).map(d=>[d.className.slice(0,50),Math.round(d.getBoundingClientRect().left),Math.round(d.getBoundingClientRect().top),Math.round(d.getBoundingClientRect().width),Math.round(d.getBoundingClientRect().height)]))`));
 ws.close();process.exit(0)})();

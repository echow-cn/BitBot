const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{const t=(await (await fetch(BASE+'/json/list')).json()).find(z=>z.type==='page'&&/builder\/public/.test(z.url));
 const ws=new WebSocket(t.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d.result);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});return r&&r.result?r.result.value:null};
 console.log('ITEMS '+await ev(`JSON.stringify([...document.querySelectorAll('.js-navigation-menu-item')].map((e,i)=>{const n=e.querySelector('.navigation-menu-item-name');const ed=e.querySelector('.js-navigation-menu-item-edit-button');const r=ed.getBoundingClientRect();return {i,name:n?n.innerText.trim():'',x:Math.round(r.left+r.width/2),y:Math.round(r.top+r.height/2)}}))`));
 console.log('DATA '+await ev(`(()=>{try{const v=document.querySelector('.navigation-menu');const ng=window.angular;return v?v.getAttribute('ng-repeat')||'':'NO'}catch(e){return 'E'}})()`));
 ws.close();process.exit(0)})();

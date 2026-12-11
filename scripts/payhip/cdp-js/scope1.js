const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{const t=(await (await fetch(BASE+'/json/list')).json()).find(z=>z.type==='page'&&/builder\/public/.test(z.url));
 const ws=new WebSocket(t.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d.result);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});return r&&r.result?r.result.value:'ERR:'+(r&&r.exceptionDetails&&r.exceptionDetails.text)};
 console.log('S1 '+await ev(`(()=>{if(!window.angular)return 'noAngular';const e=document.querySelector('.js-navigation-menu-item');let s=angular.element(e).scope();let out=[];for(let i=0;i<6&&s;i++){out.push(Object.keys(s).filter(k=>!/^\\$/.test(k)).slice(0,25).join(','));s=s.$parent}return out.join(' || ')})()`));
 console.log('S2 '+await ev(`(()=>{const e=document.querySelector('.js-navigation-menu-item');let s=angular.element(e).scope();for(let i=0;i<8&&s;i++){for(const k of Object.keys(s)){if(/nav/i.test(k)){try{return i+':'+k+'='+JSON.stringify(s[k]).slice(0,400)}catch(x){}}}s=s.$parent}return 'none'})()`));
 ws.close();process.exit(0)})();

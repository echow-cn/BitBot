const BASE='http://127.0.0.1:9222';
(async()=>{const list=await (await fetch(BASE+'/json/list')).json();const t=list.find(x=>x.type==='page'&&/builder\/public/.test(x.url));
 const ws=new WebSocket(t.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const EXPR=`(()=>{const out=[];document.querySelectorAll('div,li,a').forEach(e=>{const r=e.getBoundingClientRect();const tx=(e.innerText||'').trim();
 if(r.left>=10&&r.left<40&&r.width>250&&r.width<320&&r.height>30&&r.height<70&&tx.length<60&&tx.length>3)out.push([Math.round(r.top),Math.round(r.height),tx.replace(/\\s+/g,' '),e.className.slice(0,40)].join(' | '))});return out.join('\\n')})()`;
 const r=await send('Runtime.evaluate',{expression:EXPR,returnByValue:true});
 console.log('ROWS\n'+(r.result&&r.result.result?r.result.result.value:'ERR'));
 ws.close();process.exit(0)})();

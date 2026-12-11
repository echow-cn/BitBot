const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{const t=(await (await fetch(BASE+'/json/list')).json()).find(z=>z.type==='page'&&/builder\/public/.test(z.url));
 const ws=new WebSocket(t.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d.result);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});return r&&r.result?r.result.value:null};
 console.log('HIT '+await ev(`(()=>{const e=document.elementFromPoint(505,175);return e?e.tagName+'.'+e.className.slice(0,50)+'|'+e.innerText.slice(0,40).replace(/\\s+/g,' '):'NONE'})()`));
 console.log('BTNHTML '+await ev(`(()=>{const b=[...document.querySelectorAll('button')].find(x=>/Edit Navigation Links/i.test(x.innerText)&&x.getBoundingClientRect().width>0);return b?JSON.stringify({cls:b.className,dis:b.disabled,html:b.outerHTML.slice(0,300),r:b.getBoundingClientRect().toJSON()}):'NO'})()`));
 console.log('OVL '+await ev(`JSON.stringify([...document.querySelectorAll('div')].filter(d=>{const s=getComputedStyle(d);const r=d.getBoundingClientRect();return (s.position==='fixed'||s.position==='absolute')&&r.width>300&&r.height>200&&r.top<200&&r.top>-50&&r.left>200&&s.display!=='none'}).slice(0,8).map(d=>[d.className.slice(0,50),Math.round(d.getBoundingClientRect().left),Math.round(d.getBoundingClientRect().top),Math.round(d.getBoundingClientRect().width),getComputedStyle(d).zIndex]))`));
 ws.close();process.exit(0)})();

const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const BASE=process.env.CDPBASE||'http://127.0.0.1:9222';
(async()=>{
 const url=process.argv[2]||'https://payhip.com/WeeStore';
 const nt=await (await fetch(BASE+'/json/new?'+encodeURIComponent(url),{method:'PUT'})).json();
 await sleep(13000);
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};
 ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async x=>{const r=await send('Runtime.evaluate',{expression:x,returnByValue:true,awaitPromise:true});return r.result&&r.result.result&&r.result.result.value};
 console.log('NAVLINKS '+await ev(`JSON.stringify([...document.querySelectorAll('a')].filter(a=>{const r=a.getBoundingClientRect();return r.top<300&&r.width>0}).map(a=>({t:(a.innerText||'').trim().slice(0,30),h:a.getAttribute('href')})).slice(0,15))`));
 console.log('SECIDS '+await ev(`JSON.stringify([...document.querySelectorAll('[id]')].filter(e=>/section|product|gallery|hero/i.test(e.id)).slice(0,20).map(e=>e.id+'|'+e.tagName+'|'+(e.className||'').toString().slice(0,40)))`));
 console.log('HEROBTN '+await ev(`JSON.stringify([...document.querySelectorAll('a,button')].filter(e=>/Browse the packs/i.test(e.innerText||'')).map(e=>({tag:e.tagName,href:e.getAttribute('href'),cls:e.className,onclick:!!e.onclick})))`));
 console.log('GALLERY '+await ev(`JSON.stringify([...document.images].filter(i=>/o_1k8r4/.test(i.src)).map(i=>({src:i.src.slice(-20),nw:i.naturalWidth,nh:i.naturalHeight,cw:i.clientWidth,ch:i.clientHeight,fit:getComputedStyle(i).objectFit,par:getComputedStyle(i.parentElement).paddingTop})))`));
 console.log('COVERS '+await ev(`JSON.stringify([...document.images].filter(i=>/o_1/.test(i.src)&&i.naturalWidth>500).slice(0,12).map(i=>({nw:i.naturalWidth,nh:i.naturalHeight,cw:i.clientWidth,ch:i.clientHeight,src:i.src.slice(-14)})))`));
 await fetch(BASE+'/json/close/'+nt.id);ws.close();process.exit(0);
})();

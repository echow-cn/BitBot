const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
async function probe(url){const nt=await (await fetch(BASE+'/json/new?'+encodeURIComponent(url),{method:'PUT'})).json();await sleep(20000);
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d.result);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});return r&&r.result?r.result.value:null};
 console.log('P '+url+' => '+await ev(`JSON.stringify({t:document.title,pt:window.payhipBuilder?payhipBuilder.pageType:'-',m:window.payhipBuilder?payhipBuilder.pageEditIsMasterMode:'-'})`));
 await fetch(BASE+'/json/close/'+nt.id);ws.close();}
(async()=>{for(const u of ['https://payhip.com/builder/public?page_type=home','https://payhip.com/builder/public?pageType=home']) await probe(u);process.exit(0)})();

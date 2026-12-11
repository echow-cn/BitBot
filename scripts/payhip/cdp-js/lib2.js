const fs=require('fs');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function connect(){
 const list=await (await fetch('http://127.0.0.1:9222/json/list')).json();
 const ps=list.filter(x=>/payhip\.com/.test(x.url));const t=ps[ps.length-1]||list.find(x=>x.type==="page");
 const ws=new WebSocket(t.webSocketDebuggerUrl);await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j});
 let id=0;const pend=new Map();ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id&&pend.has(m.id)){pend.get(m.id)(m.result);pend.delete(m.id)}};
 const send=(method,params={})=>new Promise(r=>{const i=++id;pend.set(i,r);ws.send(JSON.stringify({id:i,method,params}))});
 const ev=async e=>{const r=await send('Runtime.evaluate',{returnByValue:true,awaitPromise:true,expression:e});return r&&r.result?r.result.value:null};
 await send('Page.enable');await send('Runtime.enable');
 return {send,ev,shot:async(name)=>{const s=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync('C:\\Users\\We\\'+name+'.png',Buffer.from(s.data,'base64'));},save:(name,txt)=>fs.writeFileSync('C:\\Users\\We\\'+name+'.json',txt,'utf8')};
}
async function openBuilder(p){
 await p.send('Page.navigate',{url:'https://payhip.com/builder/public'});
 await sleep(10000);
 await p.ev(`(()=>{const b=[...document.querySelectorAll('.swal2-confirm,.swal2-cancel,button,a')].find(e=>/Continue editing/i.test(e.innerText||''));if(b)b.click();return 1})()`);
 await sleep(1500);
}
const clickByText=(p,txt)=>{return p.ev(`(()=>{const el=[...document.querySelectorAll('a,button,div,span,li')].filter(e=>(e.innerText||'').trim()===${JSON.stringify(txt)}).pop();if(!el)return 'notfound';el.click();return 'clicked'})()`);};
module.exports={connect,openBuilder,clickByText,sleep};

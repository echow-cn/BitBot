const {get}=require('./cdp.js');const fs=require('fs');
function conn(u){return new Promise(async res=>{const ws=new WebSocket(u);let id=0;const pend={};
 ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&pend[d.id]){pend[d.id](d.result||d.error);delete pend[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,p={})=>new Promise(r=>{const i=++id;pend[i]=r;ws.send(JSON.stringify({id:i,method:m,params:p}))});
 const ev=async x=>{const r=await send('Runtime.evaluate',{expression:x,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)return 'EXC '+JSON.stringify(r.exceptionDetails).slice(0,180);return r.result&&r.result.value};
 res({ws,send,ev});});}
(async()=>{const l=JSON.parse(await get('http://127.0.0.1:9222/json/list'));
 const tabs=l.filter(x=>x.type==='page'&&/builder\/public/.test(x.url));
 const w=await conn(tabs[tabs.length-1].webSocketDebuggerUrl);
 await w.send('Page.navigate',{url:'https://payhip.com/builder/public'});
 await new Promise(r=>setTimeout(r,9000));
 console.log('BTN',await w.ev(`(()=>{const s=[...document.querySelectorAll('select')].filter(e=>e.offsetParent&&[...e.options].some(o=>o.value==='secondary'));if(!s.length)return 'nf';s[0].value='secondary';s[0].dispatchEvent(new Event('change',{bubbles:true}));return 'set '+s[0].value})()`));
 await new Promise(r=>setTimeout(r,2000));
 console.log('APPLY',await w.ev(`(()=>{const b=[...document.querySelectorAll('button')].filter(e=>e.offsetParent&&/^Apply Changes$/i.test(e.innerText.trim()));if(!b.length)return 'noapply';b[b.length-1].click();return 'ok'})()`));
 await new Promise(r=>setTimeout(r,2000));
 console.log('SAVE',await w.ev(`(()=>{const b=[...document.querySelectorAll('button')].filter(e=>e.offsetParent&&/^Save Changes$/i.test(e.innerText.trim()));if(!b.length)return 'nosave';b[0].click();return 'ok'})()`));
 await new Promise(r=>setTimeout(r,2500));
 console.log('PUB',await w.ev(`(()=>{const b=[...document.querySelectorAll('button')].filter(e=>e.offsetParent&&/^Publish$/i.test(e.innerText.trim()));if(!b.length)return 'nopub';b[0].click();return 'ok'})()`));
 await new Promise(r=>setTimeout(r,6000));
 console.log('END',await w.ev(`document.body.innerText.replace(/\\s+/g,' ').slice(0,120)`));
 // screenshot live store
 await w.send('Page.navigate',{url:'https://payhip.com/WeeStore?x='+Date.now()});
 await new Promise(r=>setTimeout(r,9000));
 const sh=await w.send('Page.captureScreenshot',{format:'jpeg',quality:80});
 if(sh&&sh.data)fs.writeFileSync('btn_secondary.jpg',Buffer.from(sh.data,'base64'));
 console.log('shot',sh&&sh.data?'ok':'fail');
 w.ws.close();})();

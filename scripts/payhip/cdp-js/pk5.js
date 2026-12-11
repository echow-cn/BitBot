const fs=require('fs');const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{
 const nt=await (await fetch(BASE+'/json/new?'+encodeURIComponent('https://payhip.com/builder/public'),{method:'PUT'})).json();
 const ws=new WebSocket(nt.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);
 const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{try{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});if(r&&r.exceptionDetails)return 'EXC';return r&&r.result&&r.result.result!==undefined?r.result.result.value:'UNDEF'}catch(e){return 'EX2'}};
 const clickAt=async(x,y)=>{await send('Input.dispatchMouseEvent',{type:'mouseMoved',x,y});await sleep(120);await send('Input.dispatchMouseEvent',{type:'mousePressed',x,y,button:'left',clickCount:1});await sleep(70);await send('Input.dispatchMouseEvent',{type:'mouseReleased',x,y,button:'left',clickCount:1});await sleep(900)};
 const shot=async n=>{const r=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync('C:/Users/We/'+n,Buffer.from(r.result.data,'base64'));};
 let cnt=0;for(let i=0;i<20;i++){await sleep(5000);cnt=await ev("document.querySelectorAll('.section.js-section').length");if(cnt>3)break}
 await ev("(function(){var m=document.querySelector('.modal.fade');if(m&&m.getBoundingClientRect().width>0){var b=[...m.querySelectorAll('button,a')].find(function(x){return /Continue editing/i.test(x.innerText)});if(b)b.click()}return 1})()");
 await sleep(6000);
 await clickAt(152,28);await sleep(2200);await clickAt(168,226);await sleep(7000);
 await clickAt(282,28);await sleep(1500);await clickAt(322,69);await sleep(5000);
 await clickAt(208,403);await sleep(3500);
 console.log('HITS='+await ev("(function(){var f=[...document.querySelectorAll('iframe')].find(function(x){return /builder_section_picker/.test(x.src)});var d=f.contentDocument;var out=[];d.querySelectorAll('*').forEach(function(e){var t=(e.innerText||'').replace(/\\s+/g,' ').trim();if(!/^(Choose|Apply|Use|Select|Add this|+)/.test(t))return;if(t.length>26)return;var r=e.getBoundingClientRect();if(r.width<20)return;out.push(t+'@'+Math.round(r.left+r.width/2)+','+Math.round(r.top+r.height/2))});return out.slice(-14).join(' | ')})()"));
 console.log('RIGHTTXT='+await ev("(function(){var f=[...document.querySelectorAll('iframe')].find(function(x){return /builder_section_picker/.test(x.src)});var d=f.contentDocument;var out=[];d.querySelectorAll('body *').forEach(function(e){var r=e.getBoundingClientRect();if(r.left<420||r.width<30||r.height<10)return;if(e.children.length>2)return;var t=(e.innerText||'').replace(/\\s+/g,' ').trim();if(!t||t.length>30)return;out.push(t+'@'+Math.round(r.left+r.width/2)+','+Math.round(r.top+r.height/2))});return out.slice(0,30).join(' | ')})()"));
 await shot('b3.png');
 await fetch(BASE+'/json/close/'+nt.id);ws.close();process.exit(0)})();

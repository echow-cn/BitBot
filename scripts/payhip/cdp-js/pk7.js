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
 await clickAt(208,403);await sleep(4000);
 console.log('CHOOSE='+await ev("(function(){var f=[...document.querySelectorAll('iframe')].find(function(x){return /builder_section_picker/.test(x.src)});var d=f.contentDocument;var out=[];d.querySelectorAll('*').forEach(function(e){var t=((e.innerText||'')+'').replace(/\\s+/g,' ').trim();if(t.indexOf('Choose')<0&&t.indexOf('Use this')<0&&t.indexOf('Add')<0)return;if(t.length>30)return;if(e.children.length>1)return;var r=e.getBoundingClientRect();out.push(t+'@'+Math.round(r.left+r.width/2)+','+Math.round(r.top+r.height/2)+' '+Math.round(r.width)+'x'+Math.round(r.height))});return out.slice(0,12).join(' | ')})()"));
 console.log('SCROLLH='+await ev("(function(){var f=[...document.querySelectorAll('iframe')].find(function(x){return /builder_section_picker/.test(x.src)});var d=f.contentDocument;return 'bodyH='+d.body.scrollHeight+' docElH='+d.documentElement.scrollHeight+' winH='+f.contentWindow.innerHeight})()"));
 await shot('b4.png');
 await fetch(BASE+'/json/close/'+nt.id);ws.close();process.exit(0)})();

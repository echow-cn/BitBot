const sleep=ms=>new Promise(r=>setTimeout(r,ms));const BASE='http://127.0.0.1:9222';
(async()=>{const t=(await (await fetch(BASE+'/json/list')).json()).find(z=>z.type==='page'&&/builder\/public/.test(z.url));
 const ws=new WebSocket(t.webSocketDebuggerUrl);let id=0,p={};ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d.result);delete p[d.id]}};
 await new Promise(r=>ws.onopen=r);const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
 const ev=async z=>{const r=await send('Runtime.evaluate',{expression:z,returnByValue:true});return r&&r.result?r.result.value:null};
 const clk=async(x,y,c=1)=>{await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:Math.round(x),y:Math.round(y)});await sleep(120);await send('Input.dispatchMouseEvent',{type:'mousePressed',x:Math.round(x),y:Math.round(y),button:'left',clickCount:c});await sleep(60);await send('Input.dispatchMouseEvent',{type:'mouseReleased',x:Math.round(x),y:Math.round(y),button:'left',clickCount:c})};
 const rect=async sel=>JSON.parse(await ev(`(()=>{const e=${sel};if(!e)return 'null';e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect();return JSON.stringify({x:r.left+r.width/2,y:r.top+r.height/2,w:r.width,h:r.height})})()`)||'null');
 // 1 nav tab
 const tab=await rect(`[...document.querySelectorAll('.js-horizontal-tab-link')].find(x=>/Navigation Links/.test(x.innerText))`);
 console.log('TAB '+JSON.stringify(tab)); if(!tab){process.exit(1)}
 await clk(tab.x,tab.y);await sleep(2500);
 // 2 edit navigation link
 const ed=await rect(`[...document.querySelectorAll('button,a')].find(x=>/Edit Navigation Link/i.test(x.innerText)&&x.getBoundingClientRect().width>0)`);
 console.log('ED '+JSON.stringify(ed)); if(!ed){process.exit(1)}
 await clk(ed.x,ed.y);await sleep(2500);
 console.log('ITEMS0 '+await ev(`JSON.stringify([...document.querySelectorAll('[class*=navigation-menu-item]')].filter(e=>/Shop|Contact|All Packs/.test(e.innerText)&&e.innerText.length<40).map(e=>e.innerText.trim().slice(0,20)))`));
 // 3 add link
 const add=await rect(`[...document.querySelectorAll('button,a')].find(x=>/^\\s*Add Link\\s*$/i.test(x.innerText)&&x.getBoundingClientRect().width>0)`);
 console.log('ADD '+JSON.stringify(add)); if(!add){process.exit(1)}
 await clk(add.x,add.y);await sleep(2000);
 console.log('FIELDS '+await ev(`JSON.stringify([...document.querySelectorAll('input')].filter(i=>i.getBoundingClientRect().width>0).map(i=>i.placeholder+'|'+i.value).slice(0,5))`));
 // 4 type name
 const nm=await rect(`document.querySelector('.js-navigation-menu-item-name-input')`);
 if(nm){await clk(nm.x,nm.y);await send('Input.insertText',{text:'All Packs'});await sleep(800)}
 // 5 open url picker and choose collection
 const up=await rect(`document.querySelector('#navigation-menu-item-url-picker-component .url-picker-input-wrapper')`);
 if(up){await clk(up.x,up.y);await sleep(2000)}
 const col=await rect(`[...document.querySelectorAll('a,div,li')].find(x=>/^Collections?$/.test(x.innerText.trim())&&x.getBoundingClientRect().width>0&&x.getBoundingClientRect().width<200)`);
 console.log('COL '+JSON.stringify(col)); if(col){await clk(col.x,col.y);await sleep(2000)}
 const allp=await rect(`[...document.querySelectorAll('a,div,li')].find(x=>/All Products/.test(x.innerText.trim())&&x.getBoundingClientRect().width>0&&x.getBoundingClientRect().width<260&&x.children.length<3)`);
 console.log('ALLP '+JSON.stringify(allp)); if(allp){await clk(allp.x,allp.y);await sleep(2000)}
 console.log('VALS '+await ev(`JSON.stringify({n:(document.querySelector('.js-navigation-menu-item-name-input')||{}).value,u:(document.querySelector('#navigation-menu-item-url-picker-component')||{}).innerText})`));
 // 6 add navigation link button
 const submit=await rect(`[...document.querySelectorAll('button')].find(x=>/Add Navigation Link/i.test(x.innerText)&&x.getBoundingClientRect().width>0)`);
 console.log('SUB '+JSON.stringify(submit)); if(!submit){process.exit(1)}
 await clk(submit.x,submit.y);await sleep(3000);
 console.log('ITEMS1 '+await ev(`JSON.stringify([...document.querySelectorAll('[class*=navigation-menu-item]')].filter(e=>/Shop|Contact|All Packs/.test(e.innerText)&&e.innerText.length<40).map(e=>e.innerText.trim().slice(0,20)))`));
 ws.close();process.exit(0)})();

const {tab,evalJs}=require('./cdp.js');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const c=await tab(/builder\/public/);
 const file=process.argv[2], x=Number(process.argv[3]), y=Number(process.argv[4]);
 let chooser=null;
 c.ws.addEventListener('message',e=>{const d=JSON.parse(e.data);if(d.method==='Page.fileChooserOpened')chooser=d.params;});
 await c.send('Page.enable');
 await c.send('Page.setInterceptFileChooserDialog',{enabled:true});
 for(const type of ['mouseMoved','mousePressed','mouseReleased'])
  await c.send('Input.dispatchMouseEvent',{type,x,y,button:type==='mouseMoved'?'none':'left',clickCount:1});
 for(let i=0;i<20&&!chooser;i++)await sleep(500);
 console.log('CHOOSER',chooser?JSON.stringify({bn:chooser.backendNodeId,mode:chooser.mode}):'NONE');
 if(!chooser){c.close();return;}
 await c.send('DOM.setFileInputFiles',{files:[file],backendNodeId:chooser.backendNodeId});
 console.log('SET_FILE');
 await sleep(8000);
 console.log(await evalJs(c,`(()=>{
  const vis=e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0};
  const t=e=>((e.innerText||'')+'').trim().replace(/\\s+/g,' ');
  const prog=[...document.querySelectorAll('*')].filter(e=>vis(e)&&/%|uploading|failed/i.test(t(e))&&t(e).length<60).map(t).slice(0,10);
  const btn=[...document.querySelectorAll('button')].filter(e=>vis(e)&&/Choose this image/i.test(t(e))).length;
  return JSON.stringify({prog:[...new Set(prog)],chooseBtn:btn});
 })()`));
 c.close();
})();

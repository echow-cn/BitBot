const fs=require('fs');
const path=require('path');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const BASE='http://127.0.0.1:9222';
const posts=JSON.parse(fs.readFileSync(path.join(__dirname,'posts.json'),'utf8'));

async function evalIn(ws,expr){
  let id=0,p={};
  const send=(m,ar={})=>new Promise(r=>{const i=++id;p[i]=r;ws.send(JSON.stringify({id:i,method:m,params:ar}))});
  ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id&&p[d.id]){p[d.id](d);delete p[d.id]}};
  const r=await send('Runtime.evaluate',{expression:expr,awaitPromise:true,returnByValue:true});
  if(r&&r.result&&r.result.exceptionDetails) return 'ERR '+JSON.stringify(r.result.exceptionDetails).slice(0,300);
  return (r&&r.result&&r.result.result)?r.result.result.value:undefined;
}

(async()=>{
 const LIM=parseInt(process.env.LIMIT||'9',10);
 for(let i=0;i<Math.min(posts.length,LIM);i++){
  const post=posts[i];
  const nt=await (await fetch(BASE+'/json/new?'+encodeURIComponent('https://payhip.com/blog-post/add'),{method:'PUT'})).json();
  await sleep(4000);
  const ws=new WebSocket(nt.webSocketDebuggerUrl);
  await new Promise(r=>ws.onopen=r);
  {
    let cur=await evalIn(ws,'location.href');
    if(!/blog-post/.test(String(cur))){
      ws.send(JSON.stringify({id:99991,method:'Page.navigate',params:{url:'https://payhip.com/blog-post/add'}}));
      await sleep(6000);
    }
    for(let k=0;k<20;k++){
      const st=await evalIn(ws,'JSON.stringify({u:location.href,r:!!document.querySelector("input[name=blog_post_name]")})');
      try{const o=JSON.parse(st); if(o.r) break;}catch(e){}
      await sleep(1500);
    }
  }
  const fill=`(async()=>{
    const title=${JSON.stringify(post.title)};
    const html=${JSON.stringify(post.html)};
    const ti=document.querySelector('input[name=blog_post_name]');
    if(!ti) return JSON.stringify({ok:false,why:'no title input'});
    ti.focus(); ti.value=title; ti.dispatchEvent(new Event('input',{bubbles:true})); ti.dispatchEvent(new Event('change',{bubbles:true}));
    const c=document.querySelector('.ql-container');
    let q=c&&(c.__quill||(c.ql&&c.ql.__quill));
    let used='none';
    if(q&&q.clipboard&&q.clipboard.dangerouslyPasteHTML){ q.clipboard.dangerouslyPasteHTML(html); used='clipboard'; }
    else { const ed=document.querySelector('.ql-editor'); if(ed){ ed.innerHTML=html; ed.dispatchEvent(new Event('input',{bubbles:true})); used='innerhtml'; } }
    await new Promise(r=>setTimeout(r,1200));
    const hid=document.querySelector('input[name=blog_post_content]');
    if(hid && (!hid.value || hid.value.length<50)) hid.value=html;
    const vis=document.querySelector('input[name=blog_post_visible][value="1"]'); if(vis&&!vis.checked) vis.click();
    return JSON.stringify({ok:true,used,len:hid?hid.value.length:0,title:ti.value.slice(0,40)});
  })()`;
  const r1=await evalIn(ws,fill);
  await sleep(1500);
  const click=`(async()=>{
    let b=document.querySelector('input[type=submit][value*="Add Blog Post"]');
    if(!b){ b=[...document.querySelectorAll('input[type=submit],button[type=submit]')].find(x=>x.offsetParent!==null && /Add Blog Post|Submit|Publish/i.test(x.value||x.innerText||'')); }
    if(!b) return 'NOBTN';
    b.click(); return 'clicked:'+(b.value||b.innerText||'');
  })()`;
  const r2=await evalIn(ws,click);
  await sleep(9000);
  const r3=await evalIn(ws,`JSON.stringify({url:location.href,txt:document.body.innerText.replace(/\\s+/g,' ').slice(0,400)})`);
  console.log(i+' | '+r1+' | '+r2+' | '+r3);
  try{await fetch(BASE+'/json/close/'+nt.id)}catch(e){}
  ws.close();
  await sleep(1500);
 }
 process.exit(0);
})();

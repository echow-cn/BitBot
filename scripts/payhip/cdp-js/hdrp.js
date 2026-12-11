(async()=>{
 const sleep=ms=>new Promise(r=>setTimeout(r,ms));
 const items=[...document.querySelectorAll('*')].filter(e=>{const t=(e.innerText||'').trim();if(!t||t.length>40||t.includes('\n'))return false;const r=e.getBoundingClientRect();return r.left>=0&&r.left<360&&r.width>60&&r.height>=14&&r.height<60&&e.children.length<=3});
 const hdr=items.find(e=>(e.innerText||'').trim()==='Header');
 let hit=false; if(hdr){hdr.click();hit=true;await sleep(4000);}
 const panel=[...document.querySelectorAll('input,select,textarea,button')].filter(e=>{const r=e.getBoundingClientRect();return r.left>=0&&r.left<400&&r.width>20&&r.height>10&&e.offsetParent!==null}).map(e=>{const r=e.getBoundingClientRect();return {tag:e.tagName,v:(e.value||'').slice(0,40),ph:(e.placeholder||'').slice(0,25),txt:(e.innerText||'').trim().slice(0,25),x:r.left|0,y:r.top|0,w:r.width|0}});
 const rows=[...document.querySelectorAll('*')].filter(e=>{const t=(e.innerText||'').trim();const r=e.getBoundingClientRect();return t&&t.length<70&&r.left>=0&&r.left<360&&r.width>100&&r.height>18&&r.height<70&&e.children.length<=4}).map(e=>(e.innerText||'').trim().replace(/\n/g,' / ').slice(0,60));
 return JSON.stringify({hit,panel:panel.slice(0,30),rows:[...new Set(rows)].slice(0,40)});
})()

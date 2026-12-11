(async()=>{const s=ms=>new Promise(r=>setTimeout(r,ms));
 const cand=[...document.querySelectorAll('*')].find(e=>(e.innerText||'').trim()==='Header'&&e.children.length===0&&e.getBoundingClientRect().left>=0);
 if(!cand)return 'NOHDR';
 const r=cand.getBoundingClientRect();const x=Math.round(r.left+r.width/2),y=Math.round(r.top+r.height/2);
 cand.click();await s(4500);
 return JSON.stringify({clicked:[x,y],items:[...document.querySelectorAll('input,select,textarea,button')].filter(e=>{const q=e.getBoundingClientRect();return e.offsetParent!==null&&q.left>=0&&q.left<400&&q.top>40&&q.width>15}).slice(0,15).map(e=>[''+e.tagName,(e.value||'').slice(0,26),(e.innerText||'').trim().slice(0,24),(e.placeholder||'').slice(0,20),(e.getBoundingClientRect().top|0)]),txt:document.body.innerText.replace(/\n+/g,' | ').slice(0,260)})
})()

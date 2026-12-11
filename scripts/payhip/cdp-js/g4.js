(()=>{const cand=[...document.querySelectorAll('div,li,a,span')].filter(e=>{const r=e.getBoundingClientRect();return r.left>=0&&r.left<330&&r.width>60&&r.height>18&&r.height<60&&/Inside the pack/i.test(e.innerText||'')&&(e.innerText||'').length<60});
 if(!cand.length)return 'NO';
 const e=cand.sort((a,b)=>a.getBoundingClientRect().height-b.getBoundingClientRect().height)[0];
 const r=e.getBoundingClientRect();e.click();return JSON.stringify({x:Math.round(r.left),y:Math.round(r.top),t:e.innerText.slice(0,40)})})()

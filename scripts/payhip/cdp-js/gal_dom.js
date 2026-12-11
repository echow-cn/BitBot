const {connect,sleep}=require('./lib.js');
(async()=>{
 const p=await connect();await sleep(500);
 const info=await p.ev(`(()=>{const h=[...document.querySelectorAll('*')].find(e=>/What the prompts actually produce/.test(e.innerText||'')&&e.children.length<4);let sec=h;for(let i=0;i<6;i++){if(!sec.parentElement)break;sec=sec.parentElement}
 const imgs=[...sec.querySelectorAll('img')].map(i=>({src:i.getAttribute('src'),ds:i.getAttribute('data-src'),ss:i.getAttribute('srcset'),cls:i.className.slice(0,25)}));
 const bgs=[...sec.querySelectorAll('div,a')].map(d=>getComputedStyle(d).backgroundImage).filter(b=>b&&b!=='none').slice(0,5);
 return JSON.stringify({imgs,bgs,html:sec.innerHTML.slice(0,600)})})()`);
 console.log(info.slice(0,2200));process.exit(0);
})();
